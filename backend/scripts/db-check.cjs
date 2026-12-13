const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();

async function check() {
  const [info] = await db.$queryRaw`
    SELECT current_setting('server_version') AS version,
           (rolsuper OR rolbypassrls) AS bypass,
           EXISTS (SELECT FROM pg_stat_ssl WHERE pid=pg_backend_pid() AND ssl) AS tls
    FROM pg_roles WHERE rolname=current_user`;
  console.log(info);
  if (!process.argv.includes('--runtime')) return;
  if (info.bypass || !info.tls) throw new Error('runtime');
  await db.$transaction(async tx => {
    const [login] = await tx.$queryRaw`
      SELECT rolcreaterole OR rolcreatedb OR rolreplication
        OR has_schema_privilege('public','CREATE')
        OR pg_has_role(current_user,'vku_runtime','USAGE')
        OR has_table_privilege('public."Account"','SELECT') AS elevated
      FROM pg_roles WHERE rolname=current_user`;
    if (login.elevated) throw new Error('login privileges');
    const [services] = await tx.$queryRaw`
      SELECT count(*)::int AS n FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.roleid
      WHERE m.member=current_user::regrole AND m.set_option AND NOT m.inherit_option
        AND NOT m.admin_option AND NOT r.rolcanlogin AND NOT r.rolsuper AND NOT r.rolbypassrls
        AND NOT r.rolcreaterole AND NOT r.rolcreatedb
        AND r.rolname IN ('vku_auth','vku_catalog','vku_media','vku_expiry','vku_runtime','vku_report','vku_moderation','vku_communication','vku_devices')`;
    if (services.n !== 9) throw new Error("service roles");
    await tx.$executeRaw`SET LOCAL ROLE vku_runtime`;
    const [role] = await tx.$queryRaw`
      SELECT current_user = 'vku_runtime' AND NOT rolcanlogin
        AND NOT rolbypassrls AND NOT rolsuper
        AND row_security_active('public."Account"')
        AND row_security_active('public."Notification"') AS ok
      FROM pg_roles WHERE rolname=current_user`;
    if (!role.ok) throw new Error('RLS');
    await tx.$queryRaw`SELECT id FROM public."Notification" LIMIT 0`;
  });
  console.log('PASS runtime role and RLS');
}

check().catch(() => {
  console.error('Check DATABASE_URL, TLS and role privileges.');
  process.exitCode = 1;
}).finally(() => db.$disconnect());
