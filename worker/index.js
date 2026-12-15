/**
 * worker/index.js
 * Shared-password gate for the Cloudflare site while it is in development.
 *
 * Every request passes through here before any file is served. Visitors without
 * a valid cookie get the password page at whatever address they asked for;
 * after signing in they land on that same address.
 *
 * The password is the Cloudflare secret SITE_PASSWORD. It is never stored in
 * this repository. Changing it signs everyone out.
 */

const COOKIE_NAME = 'kkgr_access';
const SESSION_SECONDS = 60 * 60 * 24 * 30; // 30 days
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

const encoder = new TextEncoder();

function toHex(buffer) {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Compares two equal-purpose hex digests without leaking where they differ. */
function sameDigest(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sha256(text) {
  return toHex(await crypto.subtle.digest('SHA-256', encoder.encode(text)));
}

/** Signs a cookie's expiry time with the password, so it cannot be forged or extended. */
async function signExpiry(expires, password) {
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  return toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(`${COOKIE_NAME}:${expires}`)));
}

function readCookie(request) {
  const match = (request.headers.get('Cookie') || '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));
  return match ? match.slice(COOKIE_NAME.length + 1) : '';
}

async function isSignedIn(request, password) {
  const [expires, signature] = readCookie(request).split('.');
  if (!/^\d+$/.test(expires) || !signature) return false;
  if (Number(expires) * 1000 <= Date.now()) return false;
  return sameDigest(signature, await signExpiry(expires, password));
}

async function readSubmittedPassword(request) {
  try {
    const value = (await request.formData()).get('password');
    return typeof value === 'string' ? value.trim() : '';
  } catch {
    return '';
  }
}

function passwordPage({ status, message = '', showForm = true }) {
  const form = `
      <form method="post">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required autofocus
          ${message ? 'aria-invalid="true" aria-describedby="message"' : ''} />
        <button type="submit">Enter</button>
      </form>`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex" />
  <title>Khenchen Rinpoche Archive</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500&amp;family=Inter:wght@400;500&amp;display=swap" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
      background: #043380; color: #fff; font-family: 'EB Garamond', Georgia, serif; }
    main { width: 100%; max-width: 420px; }
    h1 { margin: 0 0 12px; font-size: 40px; line-height: 1.1; font-weight: 400; }
    p { margin: 0 0 28px; font-size: 20px; line-height: 1.45; }
    label { display: block; margin-bottom: 8px; font: 500 14px Inter, sans-serif; }
    input { width: 100%; padding: 13px 14px; border: 1px solid #f7c343; border-radius: 10px;
      background: #fff; color: #1b1c19; font: 400 17px Inter, sans-serif; }
    button { width: 100%; margin-top: 14px; padding: 13px; border: 0; border-radius: 10px;
      background: #f7c343; color: #032a6e; font: 500 20px 'EB Garamond', Georgia, serif; cursor: pointer; }
    input:focus-visible, button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
    .message { margin: 0 0 18px; font-size: 18px; color: #ffdf8e; }
  </style>
</head>
<body>
  <main>
    <h1>Khenchen Rinpoche Archive</h1>
    <p>This website is still being prepared. ${showForm ? 'Please enter the password to continue.' : ''}</p>
    ${message ? `<p class="message" id="message" role="alert">${message}</p>` : ''}${showForm ? form : ''}
  </main>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export default {
  async fetch(request, env) {
    // Never show the form, or take a password, over an unencrypted connection.
    const url = new URL(request.url);
    if (url.protocol === 'http:' && !LOCAL_HOSTS.has(url.hostname)) {
      url.protocol = 'https:';
      return Response.redirect(url.href, 308);
    }

    const password = (env.SITE_PASSWORD || '').trim();

    // Stay locked, rather than open, if the password has not been set.
    if (!password) {
      return passwordPage({
        status: 503,
        showForm: false,
        message: 'The site password has not been set up yet.',
      });
    }

    // The site itself never uses POST, so a POST is always the password form.
    if (request.method === 'POST') {
      const submitted = await readSubmittedPassword(request);
      if (!sameDigest(await sha256(submitted), await sha256(password))) {
        return passwordPage({ status: 401, message: 'That password is not right. Please try again.' });
      }
      const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
      const secure = url.protocol === 'https:' ? '; Secure' : '';
      return new Response(null, {
        status: 303,
        headers: {
          Location: request.url,
          'Cache-Control': 'no-store',
          'Set-Cookie': `${COOKIE_NAME}=${expires}.${await signExpiry(expires, password)}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; SameSite=Lax${secure}`,
        },
      });
    }

    if (await isSignedIn(request, password)) return env.ASSETS.fetch(request);

    return passwordPage({ status: 401 });
  },
};
