// A practice copy of the online database for tests: a real Postgres and PostgREST on this computer, with the live
// game's tables (supabase/schema.sql), the shared forest (supabase/shared-forest.sql) and three players.
// Needs Postgres 16+ and PostgREST (one file from github.com/PostgREST/postgrest/releases): POSTGREST=/path/to/postgrest
import { spawn, execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PG = process.env.PG_BIN || '/usr/lib/postgresql/16/bin', SECRET = 'only-for-tests-only-for-tests-only-for-tests';
export const LIVE = 'https://utjgzmxnyxiqgmtzaeta.supabase.co';
export const PLAYERS = { ana: '00000000-0000-4000-8000-00000000000a', bia: '00000000-0000-4000-8000-00000000000b', eve: '00000000-0000-4000-8000-00000000000e' };

export async function startDb() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hv-db-')), port = 20000 + Math.floor(Math.random() * 9000), api = port + 1;
  const root = process.getuid?.() === 0, as = (cmd, args, opt) => (root ? execFileSync('runuser', ['-u', 'postgres', '--', cmd, ...args], opt) : execFileSync(cmd, args, opt));
  if (root) execFileSync('chown', ['postgres', dir]);
  const quiet = { stdio: ['pipe', 'pipe', 'pipe'], cwd: dir };
  as(`${PG}/initdb`, ['-D', dir + '/d', '-U', 'postgres', '-A', 'trust', '--no-sync'], quiet);
  as(`${PG}/pg_ctl`, ['-D', dir + '/d', '-w', '-l', dir + '/log', '-o', `-p ${port} -k ${dir} -c listen_addresses=127.0.0.1 -c fsync=off`, 'start'], { stdio: 'ignore', cwd: dir });
  const uri = `postgres://postgres@127.0.0.1:${port}/postgres`;
  const sql = (text, one = false) => execFileSync('psql', [uri, '-qAt', '-v', 'ON_ERROR_STOP=1', ...(one ? ['-1'] : [])], { input: text, stdio: ['pipe', 'pipe', 'pipe'] }).toString().trim();
  // what Supabase brings along: roles, auth, and its habit of opening every new table to everyone
  sql(`create role anon; create role authenticated; create role service_role;
    create schema auth; grant usage on schema auth, public to anon, authenticated;
    create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
    create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant all on functions to anon, authenticated, service_role;`);
  sql(fs.readFileSync('supabase/schema.sql', 'utf8'), true);
  sql(fs.readFileSync('supabase/shared-forest.sql', 'utf8'), true);
  // the pair functions, copied from the online database (migration init_schema)
  sql(`create function public.accept_invite(p_pair uuid) returns uuid language plpgsql security definer set search_path to 'public' as $$ declare r pairs; begin
      select * into r from pairs where id = p_pair and status='pending'; if r.id is null then raise exception 'invite not found'; end if;
      if r.invite_email <> lower(auth.jwt()->>'email') then raise exception 'invite is for another email'; end if;
      update pairs set status='ended' where a = auth.uid() and status='pending'; update pairs set b = auth.uid(), status='active' where id = p_pair;
      update finds set pair_id = p_pair where pair_id is null and user_id in (r.a, auth.uid()); return p_pair; end $$;
    create function public.invite_partner(p_email text) returns uuid language plpgsql security definer set search_path to 'public' as $$ declare pid uuid; e text := lower(trim(p_email)); begin
      if auth.uid() is null then raise exception 'not signed in'; end if; if e = lower(auth.jwt()->>'email') then raise exception 'cannot invite yourself'; end if;
      if exists (select 1 from pairs where status='active' and (a=auth.uid() or b=auth.uid())) then raise exception 'already paired'; end if;
      update pairs set status='ended' where a = auth.uid() and status='pending'; insert into pairs(a, invite_email) values (auth.uid(), e) returning id into pid; return pid; end $$;
    create function public.leave_pair() returns void language plpgsql security definer set search_path to 'public' as $$ begin
      update pairs set status='ended' where (a=auth.uid() or b=auth.uid()) and status <> 'ended'; end $$;`, true);
  sql(Object.entries(PLAYERS).map(([n, id]) => `insert into auth.users values ('${id}', '${n}@example.com', '{"name":"${n[0].toUpperCase() + n.slice(1)}"}');`).join('') +
    `insert into pairs(a, b, invite_email, status) values ('${PLAYERS.ana}', '${PLAYERS.bia}', 'bia@example.com', 'active');`);
  const rest = spawn(process.env.POSTGREST || 'postgrest', [], { stdio: 'ignore', env: { ...process.env, PGRST_DB_URI: uri, PGRST_DB_SCHEMAS: 'public', PGRST_DB_ANON_ROLE: 'anon', PGRST_JWT_SECRET: SECRET, PGRST_SERVER_PORT: String(api), PGRST_SERVER_HOST: '127.0.0.1' } });
  const url = `http://127.0.0.1:${api}`;
  for (let i = 0; ; i++) { try { if ((await fetch(url)).status < 500) break; } catch { /* starting */ } if (i > 60) throw new Error('PostgREST did not start'); await new Promise(r => setTimeout(r, 250)); }
  const stop = () => { rest.kill(); try { as(`${PG}/pg_ctl`, ['-D', dir + '/d', '-m', 'immediate', 'stop'], { stdio: 'ignore', cwd: dir }); } catch { /* gone */ } fs.rmSync(dir, { recursive: true, force: true }); };
  return { sql, url, stop };
}

const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
export function token(name) {
  const body = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: PLAYERS[name], email: `${name}@example.com`, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 });
  return body + '.' + crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
}
// Calls a database function as a player (or as nobody).
export async function rpc(db, who, fn, args = {}) {
  const r = await fetch(`${db.url}/rpc/${fn}`, { method: 'POST', headers: { 'content-type': 'application/json', ...(who ? { authorization: 'Bearer ' + token(who) } : {}) }, body: JSON.stringify(args) });
  const text = await r.text(); return { status: r.status, data: text ? JSON.parse(text) : null };
}
// Stands in for the live address in a browser page, so a test can never reach the real one.
export async function routeTo(db, ctx, net, seen) {
  await ctx.route(LIVE + '/**', async route => {
    const q = route.request(), u = new URL(q.url()), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (q.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cors });
    if (!net.on) return route.abort('internetdisconnected');
    seen.push(q.method() + ' ' + u.pathname);
    if (u.pathname === '/auth/v1/settings') return route.fulfill({ headers: cors, json: { external: { email: true, google: !!net.google } } });
    // stands in for Google's own pages: net.google = who signs in there, or 'error' / 'cancel'
    if (u.pathname === '/auth/v1/authorize') {
      net.asked = Object.fromEntries(u.searchParams);
      const back = u.searchParams.get('redirect_to') + (net.google === 'cancel' ? '?error=access_denied&error_description=x' : net.google === 'error' ? '?error=server_error&error_description=x' : '?code=code-of-' + net.google);
      return route.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(back)})</script>` });
    }
    if (u.pathname === '/auth/v1/token') {
      const body = q.postDataJSON(), name = body.email?.split('@')[0] || (body.code_verifier && body.auth_code?.replace('code-of-', ''));
      if (!PLAYERS[name] || body.password === 'wrong-one') return route.fulfill({ status: 400, headers: cors, json: { error_code: 'invalid_credentials', msg: 'Invalid login credentials' } });
      return route.fulfill({ headers: cors, json: { access_token: token(name), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: 'x', user: { id: PLAYERS[name], email: `${name}@example.com`, aud: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-12-01T00:00:00Z' } } });
    }
    if (u.pathname === '/functions/v1/signup') { net.signups = (net.signups || 0) + 1; return route.fulfill({ status: 409, headers: cors, json: { error: 'exists' } }); }   // everybody here has an account
    if (u.pathname === '/auth/v1/user') { const who = JSON.parse(Buffer.from((q.headers().authorization || '..').split('.')[1], 'base64')); if (q.method() === 'PUT') net.password = q.postDataJSON().password; return route.fulfill({ headers: cors, json: { id: who.sub, email: who.email, aud: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-12-01T00:00:00Z' } }); }
    if (!u.pathname.startsWith('/rest/v1')) return route.fulfill({ status: 204, headers: cors });
    const h = q.headers(), keep = Object.fromEntries(['authorization', 'content-type', 'accept', 'prefer'].filter(k => h[k] && !h[k].includes('sb_publishable')).map(k => [k, h[k]]));
    const r = await fetch(db.url + u.pathname.slice(8) + u.search, { method: q.method(), headers: keep, body: q.postData() ?? undefined });
    return route.fulfill({ status: r.status, headers: { ...cors, 'content-type': r.headers.get('content-type') || 'application/json' }, body: await r.text() });
  });
}
