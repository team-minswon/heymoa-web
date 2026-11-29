import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";

import { LandingCta } from "@/components/heymoa/landing-cta";
import { AppDownloadLink } from "@/components/heymoa/landing/app-download-link";
import { messagesFor } from "@/i18n/messages";

vi.mock("@/lib/maintenance", () => ({ maintenanceOn: true }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/auth/auth-provider", () => ({
  useAuth: () => ({ status: "anonymous" }),
}));

describe("점검 중 마케팅 면", () => {
  it("시작 버튼과 앱 다운로드를 그리지 않는다", () => {
    const { container } = render(
      <NextIntlClientProvider locale="ko" messages={messagesFor("ko")}>
        <LandingCta label="무료로 시작하기" />
        <AppDownloadLink />
        <AppDownloadLink variant="nav" />
      </NextIntlClientProvider>
    );

    expect(container).toBeEmptyDOMElement();
  });
});
