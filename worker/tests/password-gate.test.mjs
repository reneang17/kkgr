/**
 * worker/tests/password-gate.test.mjs
 * Checks the shared-password gate (worker/index.js) without Cloudflare.
 *
 * Run with: node worker/tests/password-gate.test.mjs
 */
import gate from '../index.js';

let passed = 0;
let total = 0;
function check(name, ok) {
  total += 1;
  if (ok) passed += 1;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}`);
}

const SITE = 'https://example.test';
const ASSETS = { fetch: async (req) => new Response(`asset:${new URL(req.url).pathname}`) };
const env = { SITE_PASSWORD: 'test-password', ASSETS };
const get = (path, cookie, e = env) =>
  gate.fetch(new Request(SITE + path, { headers: cookie ? { Cookie: cookie } : {} }), e);
const post = (path, password, e = env) =>
  gate.fetch(new Request(SITE + path, { method: 'POST', body: new URLSearchParams({ password }) }), e);

for (const path of ['/', '/jewel/', '/jewel/watch?lesson=jewel-ornament-03', '/images/logo.png', '/jewel/handouts/a.pdf']) {
  const res = await get(path);
  const body = await res.text();
  check(`locked without a cookie: ${path}`, res.status === 401 && !body.includes('asset:') && body.includes('<form'));
}

const wrong = await post('/', 'nope');
check('wrong password is refused and sets no cookie', wrong.status === 401 && !wrong.headers.get('Set-Cookie'));
check('empty password is refused', (await post('/', '')).status === 401);

const target = '/jewel/watch?lesson=jewel-ornament-03';
const right = await post(target, 'test-password');
const setCookie = right.headers.get('Set-Cookie') || '';
const cookie = setCookie.split(';')[0];
check('right password returns to the same address', right.status === 303 && right.headers.get('Location') === SITE + target);
check('cookie is HttpOnly and Secure', /HttpOnly/.test(setCookie) && /Secure/.test(setCookie));
check('cookie does not contain the password', !setCookie.includes('test-password'));
check('a //other-site path cannot redirect away', (await post('//evil.test/', 'test-password')).headers.get('Location').startsWith(`${SITE}/`));

check('signed-in visitor gets the file', (await (await get('/jewel/', cookie)).text()) === 'asset:/jewel/');
check('works alongside other cookies', (await get('/', `a=1; ${cookie}; b=2`)).status === 200);
const [expires, signature] = cookie.split('=')[1].split('.');
check('cookie with a later expiry is refused', (await get('/', `kkgr_access=${Number(expires) + 1}.${signature}`)).status === 401);
check('garbage cookie is refused', (await get('/', 'kkgr_access=abc')).status === 401);
check('changing the password signs everyone out', (await get('/', cookie, { ...env, SITE_PASSWORD: 'new' })).status === 401);

const realNow = Date.now;
Date.now = () => realNow() + 31 * 24 * 60 * 60 * 1000;
check('cookie expires', (await get('/', cookie)).status === 401);
Date.now = realNow;

const insecure = await gate.fetch(new Request(`http://example.test${target}`), env);
check('http:// is sent to the same https:// address', insecure.status === 308 && insecure.headers.get('Location') === SITE + target);
const local = await gate.fetch(new Request('http://localhost:8787/'), env);
check('http:// still works on localhost', local.status === 401);

const unset = await get('/', cookie, { ASSETS });
check('stays locked when no password is set', unset.status === 503 && !(await unset.text()).includes('asset:'));
check('blank submission cannot unlock an unset password', (await post('/', '', { ASSETS })).status === 503);

console.log(`\n${passed}/${total} checks passed`);
process.exitCode = passed === total ? 0 : 1;
