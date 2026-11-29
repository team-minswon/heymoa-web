import { Wrench } from "lucide-react";

import { messagesFor } from "@/i18n/messages";
import type { Locale } from "@/lib/i18n/locales";

export function MaintenanceBanner({ locale }: { locale: Locale }) {
  return (
    <div
      role="status"
      className="bg-[var(--el-ink)] px-4 py-2.5 text-center text-sm text-[var(--el-on-dark)]"
    >
      {messagesFor(locale).common.maintenance.banner}
    </div>
  );
}

export function MaintenanceView({ locale }: { locale: Locale }) {
  const text = messagesFor(locale).common.maintenance;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--el-canvas)] p-4 text-center">
      <Wrench className="mb-5 size-10 text-[var(--el-muted)]" />
      <h1 className="text-3xl font-light tracking-[-0.025em] text-balance text-[var(--el-ink)]">
        {text.title}
      </h1>
      <p className="mt-3 max-w-md text-sm text-[var(--el-muted)]">
        {text.description}
      </p>
    </div>
  );
}
