// SQL against the LOCAL test database (copied from SpendFolio's tests/db/pg.ts). QA_DB_URL defaults to the
// database of `npx supabase start`: postgresql://postgres:postgres@127.0.0.1:54322/postgres.
// It refuses any host that isn't this machine, so a test can never touch a hosted project.
import { execFileSync, spawn } from 'node:child_process';

export const DB_URL = process.env.QA_DB_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

const host = new URL(DB_URL.replace(/^postgres(ql)?:/, 'http:')).hostname;
if (!['localhost', '127.0.0.1', '::1', '[::1]', 'host.docker.internal'].includes(host)) {
  throw new Error(`The database tests only use a local database, not ${host}.`);
}

function hasPsql(): boolean {
  try {
    execFileSync('psql', ['--version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}
const usePsql = hasPsql();

/** The local database container (used when psql isn't installed on this machine). */
export function dbContainer(): string {
  if (process.env.QA_DB_CONTAINER) return process.env.QA_DB_CONTAINER;
  const port = new URL(DB_URL.replace(/^postgres(ql)?:/, 'http:')).port || '5432';
  return execFileSync('docker', ['ps', '--filter', `publish=${port}`, '--format', '{{.Names}}'], { encoding: 'utf8' }).trim().split('\n')[0];
}
export function inContainer(args: string[], input?: string): string {
  return execFileSync('docker', ['exec', ...(input ? ['-i'] : []), dbContainer(), ...args], { encoding: 'utf8', input, timeout: 300_000, stdio: ['pipe', 'pipe', 'pipe'] });
}

/** Rows as arrays of strings (psql unaligned, tab-separated). */
export function sql(query: string): string[][] {
  const args = ['-AtX', '-F', '\t', '-v', 'ON_ERROR_STOP=1', '-c', query];
  const out = usePsql
    ? execFileSync('psql', [DB_URL, ...args], { encoding: 'utf8', timeout: 60_000, stdio: ['ignore', 'pipe', 'pipe'] })
    : inContainer(['psql', '-U', 'postgres', '-d', 'postgres', ...args]);
  return out.split('\n').filter((l) => l.length > 0).map((l) => l.split('\t'));
}
export const col = (query: string) => sql(query).map((r) => r[0]);

/** True when the local database answers. */
export function dbReachable(): boolean {
  try {
    return col('select 1')[0] === '1';
  } catch {
    return false;
  }
}

/**
 * Runs a SQL script in its own database session and resolves with its output (stdout and stderr), so two
 * sessions can hold transactions open at the same time. `appName` labels the session in pg_stat_activity.
 */
export function sqlSession(script: string, appName: string): Promise<string> {
  return new Promise((resolve) => {
    const args = ['-AtX', '-v', 'ON_ERROR_STOP=1'];
    const p = usePsql
      ? spawn('psql', [DB_URL, ...args], { env: { ...process.env, PGAPPNAME: appName } })
      : spawn('docker', ['exec', '-i', '-e', `PGAPPNAME=${appName}`, dbContainer(), 'psql', '-U', 'postgres', '-d', 'postgres', ...args]);
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('close', () => resolve(out.trim()));
    p.stdin.end(script);
  });
}
