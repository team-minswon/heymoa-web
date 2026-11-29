import { notifyAuthStateChanged } from "@/lib/auth/events";
import { buildApiUrl } from "@/lib/auth/paths";
import type { AppResponse, AuthUser } from "@/lib/auth/types";
import { AuthRefreshError, refreshAuthOnce } from "@/lib/api/fetcher";
import { parseAuthSession } from "@/lib/auth/session-probe";
import {
  isSessionExpired,
  openSessionGateQuietly,
  SessionExpiredError,
} from "@/lib/auth/session-gate";
import { acceptLanguageHeader } from "@/lib/i18n/document-locale";
import { maintenanceOn } from "@/lib/maintenance";

class AuthApiError extends Error {
  code?: string;
  status: number;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
    this.code = code;
  }
}

async function parseAppResponse<T>(
  response: Response,
  allowEmptyData = false
): Promise<T> {
  if (response.status === 204 && allowEmptyData) {
    return undefined as T;
  }

  const body = (await response.json()) as AppResponse<T>;

  if (!response.ok || !body.success || body.data === null) {
    if (response.ok && body.success && allowEmptyData) {
      return undefined as T;
    }

    throw new AuthApiError(
      body.error?.message ?? "Authentication request failed.",
      response.status,
      body.error?.code
    );
  }

  return body.data;
}

async function postAuth<T>(
  path: string,
  allowEmptyData = false,
  signal?: AbortSignal
) {
  if (maintenanceOn) throw new Error("SERVICE_MAINTENANCE");
  const response = await fetch(buildApiUrl(path), {
    method: "POST",
    credentials: "include",
    headers: acceptLanguageHeader(),
    signal,
  });

  return parseAppResponse<T>(response, allowEmptyData);
}

async function fetchMe(hasRetried = false): Promise<AuthUser | null> {
  if (maintenanceOn) return null;
  if (isSessionExpired()) {
    throw new SessionExpiredError();
  }

  const url = buildApiUrl("/v1/auth/session");
  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    headers: acceptLanguageHeader(),
    cache: "no-store",
  });

  const session = parseAuthSession(await parseAppResponse<unknown>(response));
  if (session.state === "authenticated") return session.user;
  if (session.state === "anonymous") return null;
  if (hasRetried) {
    throw new AuthApiError(
      "Session recovery did not authenticate the user.",
      401
    );
  }

  try {
    await refreshAuthOnce();
    return fetchMe(true);
  } catch (error) {
    if (error instanceof AuthRefreshError && error.expired) return null;
    throw error;
  }
}

export async function getMe(): Promise<AuthUser | null> {
  return fetchMe();
}

export const LOGOUT_TIMEOUT_MS = 15_000;

export async function logout() {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new DOMException("Logout timed out", "TimeoutError"));
  }, LOGOUT_TIMEOUT_MS);
  try {
    await postAuth<void>("/v1/auth/logout", true, controller.signal);
  } finally {
    clearTimeout(timer);
  }

  openSessionGateQuietly();
  notifyAuthStateChanged({ reason: "logout" });
}

