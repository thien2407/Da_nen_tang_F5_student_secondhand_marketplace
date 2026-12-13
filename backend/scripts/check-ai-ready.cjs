// Readiness only. Never contact a provider, load Prisma or print credentials.
const {aiSettings,settings}=require("../dist/modules/ai/config");
const input=process.env;
const parsed=settings.safeParse(input);
const invalid=parsed.success?[]:parsed.error.issues.map(i=>i.path[0]);
const checks={
  staging:input.APP_ENV==="staging",
  settings:parsed.success,
  keyRotated:input.AI_KEY_ROTATED==="true",
  freeQuotaConfirmed:input.AI_FREE_QUOTA_CONFIRMED==="true",
  enabled:!!aiSettings(input)
};
console.log({checks,invalid});
if(!Object.values(checks).every(Boolean))process.exitCode=1;
