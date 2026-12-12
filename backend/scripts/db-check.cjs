const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();

async function check() {
  const [info] = await db.$queryRaw`
    SELECT current_setting('server_version') AS version,
           (rolsuper OR rolbypassrls) AS bypass,
           EXISTS (SELECT FROM pg_stat_ssl WHERE pid=pg_backend_pid() AND ssl) AS tls
    FROM pg_roles WHERE rolname=current_user`;
  console.log(info);
  if (process.argv.includes('--runtime') && (info.bypass || !info.tls)) {
    throw new Error('runtime');
  }
}

check().catch(() => {
  console.error('Check DATABASE_URL, TLS and role privileges.');
  process.exitCode = 1;
}).finally(() => db.$disconnect());
