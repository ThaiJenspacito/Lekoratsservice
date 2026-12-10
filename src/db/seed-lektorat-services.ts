import 'dotenv/config';
import { ensureLektoratServicesSeeded, listAllAdminServices } from './services.ts';

async function main() {
  await ensureLektoratServicesSeeded();
  const rows = await listAllAdminServices();
  console.log(`Seeded and verified ${rows.length} lektorat_services records.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
