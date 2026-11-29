// `NEXT_PUBLIC_` 값은 빌드 때 번들에 박힌다. Vercel 에서 바꾼 뒤 다시 배포해야 켜지고 꺼진다.
export const maintenanceOn = process.env.NEXT_PUBLIC_MAINTENANCE_NOTICE === "1";
