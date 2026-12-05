process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://cubilingo:cubilingo_dev_pass@localhost:5433/cubilingo_test?schema=public';
process.env.FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
process.env.JWT_ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET || 'e2e-access-secret-minimum-32-characters-long';
process.env.JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || 'e2e-refresh-secret-minimum-32-characters-long';
if (process.env.RUN_DB_E2E !== 'true') {
  process.env.SKIP_DB_CONNECT = 'true';
}
