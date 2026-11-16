import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert';
import { createClient } from '@supabase/supabase-js';

// ── 0. Environment Setup & Target Project Verification ──
const ENV_PATH = path.resolve('platform/.env.local');
if (!fs.existsSync(ENV_PATH)) {
  console.error('❌ FATAL: platform/.env.local not found.');
  process.exit(1);
}

const envContent = fs.readFileSync(ENV_PATH, 'utf8');
for (const line of envContent.split('\n')) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const idx = trimmed.indexOf('=');
  if (idx > 0) {
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const targetUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const EXPECTED_PROJECT_REF = 'xhhamnvfajvzcuzhqjho';
const EXPECTED_URL = `https://${EXPECTED_PROJECT_REF}.supabase.co`;

const BLOCKED_REFS = new Set([
  'vkixehivjytpuhrjlaud', // Production KaziBox
  'lvfoklqxqwgpktylphbu', // Production Moteur
  'wmxthwekomdjkqmlroqt', // Disposable / Legacy test project
]);

console.log('═══════════════════════════════════════════════════════════════');
console.log('   KaziBox Flex — Staging Authorization Ticket Integration Test ');
console.log('═══════════════════════════════════════════════════════════════\n');

console.log('[1/4] Target Database Verification:');
console.log(`  Configured URL : ${targetUrl}`);

let parsedUrl;
try {
  parsedUrl = new URL(targetUrl);
} catch {
  console.error('❌ FATAL: NEXT_PUBLIC_SUPABASE_URL is malformed or invalid.');
  process.exit(1);
}

const hostParts = parsedUrl.hostname.split('.');
const activeProjectRef = hostParts[0];
console.log(`  Extracted Ref  : ${activeProjectRef}`);

if (BLOCKED_REFS.has(activeProjectRef)) {
  console.error(`❌ FATAL ABORT: Active project ref "${activeProjectRef}" is on the BLOCKED list!`);
  process.exit(1);
}

if (targetUrl !== EXPECTED_URL || activeProjectRef !== EXPECTED_PROJECT_REF) {
  console.error(`❌ FATAL ABORT: Active target (${targetUrl}) does not match expected staging project (${EXPECTED_URL})!`);
  process.exit(1);
}

if (!serviceRoleKey || !serviceRoleKey.startsWith('sb_secret_')) {
  console.error('❌ FATAL: SUPABASE_SERVICE_ROLE_KEY is missing or invalid.');
  process.exit(1);
}

console.log(`  Status         : ✅ Confirmed isolated staging target (${EXPECTED_PROJECT_REF})\n`);

// Initialize Supabase Admin Client
const supabase = createClient(targetUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Import Next.js route handler and SDK after env is loaded
const { POST: exchangeHandler } = await import('../app/api/v1/auth/exchange/route.ts');
const { NextRequest } = await import('next/server');
const { verifyAsymmetricUserToken } = await import('../lib/jwt.ts');
const { computeSha256Hash, encodeStoredKeyHash } = await import('../lib/registry.ts');

const pass = (msg) => console.log(`  ✅ PASS  ${msg}`);
let totalTests = 0;
let passedTests = 0;

async function runTest(name, fn) {
  totalTests++;
  try {
    await fn();
    pass(name);
    passedTests++;
  } catch (err) {
    console.error(`  ❌ FAIL  ${name}:`, err.message);
    throw err;
  }
}

// ── Fixture Identifiers for Isolated Staging ──
const RUN_ID = `t${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
const testUserEmail = `staging-ticket-test-${RUN_ID}@kazibox.internal`;
const testCompanyId = crypto.randomUUID();
const testModuleId = `test_mod_${RUN_ID}`;
const testRedirectUri = `https://${testModuleId}.kazibox.internal/auth/callback`;

let createdUserId = null;
const createdTicketHashes = [];
let testApiKey = '';

try {
  console.log('[2/4] Setting Up Temporary Test Fixtures:');

  // 1. Create temporary test user in auth.users
  const { data: userData, error: userErr } = await supabase.auth.admin.createUser({
    email: testUserEmail,
    password: `TempPass_${crypto.randomBytes(8).toString('hex')}!`,
    email_confirm: true,
  });
  if (userErr || !userData?.user?.id) {
    throw new Error(`Failed to create temporary test user: ${userErr?.message}`);
  }
  createdUserId = userData.user.id;
  console.log(`  Created temporary user: ${createdUserId}`);

  // 2. Create temporary test company in public.companies
  const { error: compErr } = await supabase.from('companies').insert({
    id: testCompanyId,
    name: `Staging Ticket Concurrency Co ${RUN_ID}`,
    country: 'CI',
    currency: 'XOF',
    plan: 'pro',
    status: 'active',
  });
  if (compErr) {
    throw new Error(`Failed to create temporary test company: ${compErr.message}`);
  }
  console.log(`  Created temporary company: ${testCompanyId}`);

  // 3. Register temporary test module in public.modules with auth:exchange scope
  const { error: modErr } = await supabase.from('modules').insert({
    id: testModuleId,
    slug: testModuleId,
    name: { en: `Ticket Test Module ${RUN_ID}`, fr: `Module Test ${RUN_ID}` },
    description: { en: 'Staging ticket integration test module', fr: 'Module de test staging' },
    category: 'Testing',
    icon: 'TestTube',
    developer: 'KaziBox QA',
    version: '1.0.0',
    kind: 'internal',
    status: 'active',
    manifest: {
      id: testModuleId,
      canonical_id: testModuleId,
      scopes: ['auth:exchange', 'read:context'],
      redirectUris: [testRedirectUri],
    },
  });
  if (modErr) {
    throw new Error(`Failed to create temporary test module: ${modErr.message}`);
  }
  console.log(`  Created temporary module: ${testModuleId}`);

  // 4. Provision temporary module API key in public.module_api_keys
  const keySecretHex = crypto.randomBytes(24).toString('hex');
  const keyPrefix = `kz_test_mod_${keySecretHex.substring(0, 8)}`;
  testApiKey = `${keyPrefix}_${keySecretHex.substring(8)}`;
  const keySha256 = computeSha256Hash(testApiKey);
  const keyHash = encodeStoredKeyHash({
    type: 'api_key',
    scope: 'workspace',
    sha256Hash: keySha256,
  });

  const { error: keyErr } = await supabase.from('module_api_keys').insert({
    company_id: testCompanyId,
    module_id: testModuleId,
    key_prefix: `${keyPrefix}...`,
    key_hash: keyHash,
  });
  if (keyErr) {
    throw new Error(`Failed to insert test module API key: ${keyErr.message}`);
  }
  console.log(`  Provisioned test API key for module: ${testModuleId}\n`);

  console.log('[3/4] Running Real PostgreSQL Integration Tests:\n');

  // Helper to insert a temporary auth ticket into real PostgreSQL
  async function insertTicket({ code, verifier, expiresAt = new Date(Date.now() + 60000).toISOString() }) {
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');

    const { error } = await supabase.from('auth_tickets').insert({
      code_hash: codeHash,
      user_id: createdUserId,
      company_id: testCompanyId,
      module_id: testModuleId,
      redirect_uri: testRedirectUri,
      code_challenge: challenge,
      code_challenge_method: 'S256',
      consumed: false,
      expires_at: expiresAt,
    });
    if (error) {
      throw new Error(`Failed to insert auth_ticket into staging DB: ${error.message}`);
    }
    createdTicketHashes.push(codeHash);
    return { code, codeHash, verifier, challenge, expiresAt };
  }

  // ── TEST 1: Concurrent Ticket Consumption via consume_auth_ticket RPC ──
  await runTest(
    '1. Real PostgreSQL Concurrency: Two simultaneous consume_auth_ticket RPC calls result in exactly one winner',
    async () => {
      const code = `kzac_conc_${crypto.randomBytes(16).toString('hex')}`;
      const verifier = crypto.randomBytes(32).toString('base64url');
      const ticket = await insertTicket({ code, verifier });

      // Execute two concurrent RPC calls against real PostgreSQL using Promise.all
      const [resA, resB] = await Promise.all([
        supabase.rpc('consume_auth_ticket', { p_code_hash: ticket.codeHash }),
        supabase.rpc('consume_auth_ticket', { p_code_hash: ticket.codeHash }),
      ]);

      assert.strictEqual(resA.error, null, `RPC A failed: ${resA.error?.message}`);
      assert.strictEqual(resB.error, null, `RPC B failed: ${resB.error?.message}`);

      const rowsA = Array.isArray(resA.data) ? resA.data : [];
      const rowsB = Array.isArray(resB.data) ? resB.data : [];

      // Concurrency Assertion: Exactly one call consumes, exactly one call returns 0 rows
      const winnerCount = (rowsA.length === 1 ? 1 : 0) + (rowsB.length === 1 ? 1 : 0);
      assert.strictEqual(winnerCount, 1, `Expected exactly 1 winner, got A=${rowsA.length}, B=${rowsB.length}`);

      const winningRow = rowsA.length === 1 ? rowsA[0] : rowsB[0];
      assert.strictEqual(winningRow.user_id, createdUserId);
      assert.strictEqual(winningRow.company_id, testCompanyId);
      assert.strictEqual(winningRow.module_id, testModuleId);
      assert.strictEqual(winningRow.consumed, true);

      // Verify in database: ticket must now be marked consumed with consumed_at timestamp
      const { data: dbTicket, error: checkErr } = await supabase
        .from('auth_tickets')
        .select('*')
        .eq('code_hash', ticket.codeHash)
        .single();

      assert.strictEqual(checkErr, null);
      assert.strictEqual(dbTicket.consumed, true);
      assert.ok(dbTicket.consumed_at, 'Expected non-null consumed_at timestamp');
    }
  );

  // ── TEST 2: Ticket Replay Prevention ──
  await runTest(
    '2. Ticket Replay Prevention: Subsequent call to consume_auth_ticket on consumed ticket returns 0 rows',
    async () => {
      const code = `kzac_replay_${crypto.randomBytes(16).toString('hex')}`;
      const verifier = crypto.randomBytes(32).toString('base64url');
      const ticket = await insertTicket({ code, verifier });

      // First call consumes ticket
      const firstRes = await supabase.rpc('consume_auth_ticket', { p_code_hash: ticket.codeHash });
      assert.strictEqual(firstRes.data?.length, 1, 'First consume call should return 1 row');

      // Second call (replay attempt)
      const replayRes = await supabase.rpc('consume_auth_ticket', { p_code_hash: ticket.codeHash });
      assert.strictEqual(replayRes.error, null);
      assert.strictEqual(
        replayRes.data?.length || 0,
        0,
        'Replay call must return empty result (0 rows consumed)'
      );

      // Verify database state remained unchanged
      const { data: dbTicket } = await supabase
        .from('auth_tickets')
        .select('consumed')
        .eq('code_hash', ticket.codeHash)
        .single();
      assert.strictEqual(dbTicket.consumed, true);
    }
  );

  // ── TEST 3: Expired Ticket Rejection ──
  await runTest(
    '3. Expired Ticket Rejection: consume_auth_ticket rejects ticket whose expires_at is in the past',
    async () => {
      const code = `kzac_expired_${crypto.randomBytes(16).toString('hex')}`;
      const verifier = crypto.randomBytes(32).toString('base64url');
      const pastExpiresAt = new Date(Date.now() - 30000).toISOString(); // 30s ago
      const ticket = await insertTicket({ code, verifier, expiresAt: pastExpiresAt });

      // Attempt consumption of expired ticket
      const expiredRes = await supabase.rpc('consume_auth_ticket', { p_code_hash: ticket.codeHash });
      assert.strictEqual(expiredRes.error, null);
      assert.strictEqual(
        expiredRes.data?.length || 0,
        0,
        'Expired ticket must not be consumed (0 rows returned)'
      );

      // Verify database state: ticket was NOT consumed
      const { data: dbTicket } = await supabase
        .from('auth_tickets')
        .select('consumed, consumed_at')
        .eq('code_hash', ticket.codeHash)
        .single();
      assert.strictEqual(dbTicket.consumed, false, 'Expired ticket must remain unconsumed');
      assert.strictEqual(dbTicket.consumed_at, null);
    }
  );

  // ── TEST 4: Application Exchange Endpoint with Invalid Verifier (PKCE Mismatch) ──
  await runTest(
    '4. Application Exchange Endpoint: Rejects tampered PKCE code_verifier with HTTP 400 invalid_grant',
    async () => {
      const code = `kzac_tamper_${crypto.randomBytes(16).toString('hex')}`;
      const realVerifier = crypto.randomBytes(32).toString('base64url');
      const ticket = await insertTicket({ code, verifier: realVerifier });

      const tamperedVerifier = 'tampered_invalid_verifier_0123456789abcdef';

      const req = new NextRequest('http://localhost:3000/api/v1/auth/exchange', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${testApiKey}`,
          'X-Workspace-Id': testCompanyId,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: ticket.code,
          code_verifier: tamperedVerifier,
          redirect_uri: testRedirectUri,
        }),
      });

      const res = await exchangeHandler(req);
      assert.strictEqual(res.status, 400);
      const data = await res.json();
      assert.strictEqual(data.error, 'invalid_grant');
      assert.match(data.error_description, /PKCE code_verifier verification failed/);

      // Verify the ticket was atomically burned by the attempt (preventing brute-force)
      const { data: dbTicket } = await supabase
        .from('auth_tickets')
        .select('consumed')
        .eq('code_hash', ticket.codeHash)
        .single();
      assert.strictEqual(dbTicket.consumed, true, 'Ticket must be burned on failed exchange attempt');
    }
  );

  // ── TEST 5: Application Exchange Endpoint with Valid Verifier (RS256 Issuance) ──
  await runTest(
    '5. Application Exchange Endpoint: Consumes valid ticket and issues RS256 token with valid claims',
    async () => {
      const code = `kzac_valid_${crypto.randomBytes(16).toString('hex')}`;
      const validVerifier = crypto.randomBytes(32).toString('base64url');
      const ticket = await insertTicket({ code, verifier: validVerifier });

      const req = new NextRequest('http://localhost:3000/api/v1/auth/exchange', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${testApiKey}`,
          'X-Workspace-Id': testCompanyId,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: ticket.code,
          code_verifier: validVerifier,
          redirect_uri: testRedirectUri,
        }),
      });

      const res = await exchangeHandler(req);
      assert.strictEqual(res.status, 200);
      const data = await res.json();
      assert.strictEqual(data.success, true);
      assert.strictEqual(data.token_type, 'Bearer');
      assert.ok(data.access_token, 'Expected access_token in response');
      assert.strictEqual(data.expires_in, 3600);
      assert.strictEqual(data.user.id, createdUserId);
      assert.strictEqual(data.workspace.id, testCompanyId);

      // Verify issued RS256 token cryptographically
      const verifyResult = verifyAsymmetricUserToken(data.access_token);
      assert.strictEqual(verifyResult.valid, true, `Token verification failed: ${verifyResult.error}`);
      const claims = verifyResult.claims;
      assert.strictEqual(claims.sub, createdUserId);
      assert.strictEqual(claims.company_id, testCompanyId);
      assert.strictEqual(claims.aud, testModuleId);
      assert.strictEqual(claims.token_use, 'user_api');
      assert.strictEqual(claims.iss, 'https://platform.kazibox.com');

      // Verify replay rejection on the endpoint
      const replayReq = new NextRequest('http://localhost:3000/api/v1/auth/exchange', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${testApiKey}`,
          'X-Workspace-Id': testCompanyId,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: ticket.code,
          code_verifier: validVerifier,
          redirect_uri: testRedirectUri,
        }),
      });

      const replayRes = await exchangeHandler(replayReq);
      assert.strictEqual(replayRes.status, 400);
      const replayData = await replayRes.json();
      assert.strictEqual(replayData.error, 'invalid_grant');
    }
  );

} finally {
  console.log('\n[4/4] Cleaning Up Temporary Staging Records:');

  // 1. Delete all created auth_tickets
  if (createdTicketHashes.length > 0) {
    const { error: delTicketsErr } = await supabase
      .from('auth_tickets')
      .delete()
      .in('code_hash', createdTicketHashes);
    console.log(`  Deleted ${createdTicketHashes.length} temporary auth_tickets: ${delTicketsErr ? '❌ ' + delTicketsErr.message : '✅ Cleaned'}`);
  }

  // 2. Delete temporary module API keys
  if (testCompanyId) {
    const { error: delKeyErr } = await supabase
      .from('module_api_keys')
      .delete()
      .eq('company_id', testCompanyId);
    console.log(`  Deleted temporary module_api_keys: ${delKeyErr ? '❌ ' + delKeyErr.message : '✅ Cleaned'}`);
  }

  // 3. Delete temporary module
  if (testModuleId) {
    const { error: delModErr } = await supabase
      .from('modules')
      .delete()
      .eq('id', testModuleId);
    console.log(`  Deleted temporary module: ${delModErr ? '❌ ' + delModErr.message : '✅ Cleaned'}`);
  }

  // 4. Delete temporary company
  if (testCompanyId) {
    const { error: delCompErr } = await supabase
      .from('companies')
      .delete()
      .eq('id', testCompanyId);
    console.log(`  Deleted temporary company: ${delCompErr ? '❌ ' + delCompErr.message : '✅ Cleaned'}`);
  }

  // 5. Delete temporary auth user
  if (createdUserId) {
    const { error: delUserErr } = await supabase.auth.admin.deleteUser(createdUserId);
    console.log(`  Deleted temporary auth user: ${delUserErr ? '❌ ' + delUserErr.message : '✅ Cleaned'}`);
  }

  // Verify zero residue
  const { data: residueTickets } = await supabase
    .from('auth_tickets')
    .select('code_hash')
    .in('code_hash', createdTicketHashes);
  const { data: residueCompanies } = await supabase
    .from('companies')
    .select('id')
    .eq('id', testCompanyId);

  const residueCount = (residueTickets?.length || 0) + (residueCompanies?.length || 0);
  if (residueCount === 0) {
    console.log('  Database Residue Verification: ✅ ZERO residual test records in staging database.\n');
  } else {
    console.warn(`  ⚠️ Residue warning: ${residueCount} uncleaned records detected.`);
  }
}

console.log('───────────────────────────────────────────────────────────────');
console.log(`Results: ${passedTests} passed, ${totalTests - passedTests} failed (${totalTests} total)`);
if (passedTests === totalTests) {
  console.log('All KaziBox Flex Staging Database Integration tests PASSED ✅\n');
} else {
  process.exit(1);
}
