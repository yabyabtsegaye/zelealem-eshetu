import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import {
  AccountRole,
  OAuthProvider,
  OAuthSessionUser,
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  consumeOAuthState,
  createOAuthState,
  decodeJwtPayload,
  deleteSession,
  getRedirectUri,
  getSessionUser,
  isAllowedRequestOrigin,
  renderOAuthCallbackHtml,
  saveSessionUser,
} from './server/oauthHelpers.ts';

const GOOGLE_AUTHORIZE_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';

const APPLE_AUTHORIZE_URL = 'https://appleid.apple.com/auth/authorize';
const APPLE_TOKEN_URL = 'https://appleid.apple.com/auth/token';

const app = express();
// Nginx terminates TLS and forwards X-Forwarded-Proto: https
app.set('trust proxy', 1);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
};

const STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth',
};

// 1. Return provider authorization URL & set browser-bound CSRF state nonce cookie
app.get('/api/auth/url', (req, res) => {
  const providerRaw = req.query['provider'];
  const roleRaw = req.query['role'];

  const provider: OAuthProvider = providerRaw === 'apple' ? 'apple' : 'google';
  const role: AccountRole = roleRaw === 'supplier' ? 'supplier' : 'buyer';

  if (provider === 'google') {
    const clientId = process.env['GOOGLE_CLIENT_ID'];
    if (!clientId) {
      res.status(503).json({
        error: 'Google Sign-In is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Settings > Secrets.',
        missingSecret: 'GOOGLE_CLIENT_ID',
        callbackUrl: getRedirectUri('/auth/google/callback'),
      });
      return;
    }

    const { state, nonce } = createOAuthState('google', role);
    res.cookie(STATE_COOKIE_NAME, nonce, {
      ...STATE_COOKIE_BASE,
      maxAge: 10 * 60 * 1000,
    });

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: getRedirectUri('/auth/google/callback'),
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'online',
      prompt: 'select_account',
      state,
    });

    res.json({ url: `${GOOGLE_AUTHORIZE_URL}?${params.toString()}` });
    return;
  }

  // Apple Sign-In
  const appleClientId = process.env['APPLE_CLIENT_ID'];
  if (!appleClientId) {
    res.status(503).json({
      error: 'Apple Sign-In is not configured yet. Add APPLE_CLIENT_ID and APPLE_CLIENT_SECRET in Settings > Secrets.',
      missingSecret: 'APPLE_CLIENT_ID',
      callbackUrl: getRedirectUri('/auth/apple/callback'),
    });
    return;
  }

  const { state, nonce } = createOAuthState('apple', role);
  res.cookie(STATE_COOKIE_NAME, nonce, {
    ...STATE_COOKIE_BASE,
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: appleClientId,
    redirect_uri: getRedirectUri('/auth/apple/callback'),
    response_type: 'code',
    response_mode: 'form_post',
    scope: 'name email',
    state,
  });

  res.json({ url: `${APPLE_AUTHORIZE_URL}?${params.toString()}` });
});

// 2A. Google OAuth Callback (with and without trailing slash)
app.get(['/auth/google/callback', '/auth/google/callback/'], async (req, res) => {
  const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
  const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
  const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
  const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

  res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

  const check = consumeOAuthState(state, stateNonce, 'google');
  if (error || !code || !check.valid) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, error || 'Invalid Google OAuth state'));
    return;
  }

  try {
    const tokenResp = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: process.env['GOOGLE_CLIENT_ID'] || '',
        client_secret: process.env['GOOGLE_CLIENT_SECRET'] || '',
        code,
        redirect_uri: getRedirectUri('/auth/google/callback'),
      }),
    });

    const tokenData = (await tokenResp.json()) as {
      access_token?: string;
      id_token?: string;
      error_description?: string;
      error?: string;
    };

    if (!tokenResp.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || tokenData.error || 'Google token exchange failed');
    }

    const userResp = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = (await userResp.json()) as {
      sub?: string;
      email?: string;
      name?: string;
    };

    const user: OAuthSessionUser = {
      id: `google-${profile.sub || crypto.randomUUID()}`,
      provider: 'google',
      role: check.role,
      fullName: profile.name || profile.email?.split('@')[0] || 'Google Partner',
      email: profile.email || '',
      organization: check.role === 'buyer' ? 'Verified Google Buyer' : 'Verified Google Supplier',
      location: check.role === 'buyer' ? 'International Port' : 'Ethiopia',
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    const sessionId = crypto.randomBytes(32).toString('hex');
    saveSessionUser(sessionId, user);
    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.type('html').send(renderOAuthCallbackHtml(true));
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, 'Google sign-in token exchange failed'));
  }
});

// 2B. Apple OAuth Callback (POST form_post and GET, with and without trailing slash)
async function handleAppleCallback(req: express.Request, res: express.Response) {
  const src = req.method === 'POST' ? (req.body as Record<string, unknown>) : req.query;
  const error = typeof src['error'] === 'string' ? src['error'] : undefined;
  const code = typeof src['code'] === 'string' ? src['code'] : undefined;
  const state = typeof src['state'] === 'string' ? src['state'] : undefined;
  const rawUserJson = typeof src['user'] === 'string' ? src['user'] : undefined;
  const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

  res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

  const check = consumeOAuthState(state, stateNonce, 'apple');
  if (error || !code || !check.valid) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, error || 'Invalid Apple Sign-In state'));
    return;
  }

  try {
    const tokenResp = await fetch(APPLE_TOKEN_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: process.env['APPLE_CLIENT_ID'] || '',
        client_secret: process.env['APPLE_CLIENT_SECRET'] || '',
        code,
        redirect_uri: getRedirectUri('/auth/apple/callback'),
      }),
    });

    const tokenData = (await tokenResp.json()) as {
      id_token?: string;
      error?: string;
    };

    if (!tokenResp.ok || !tokenData.id_token) {
      throw new Error(tokenData.error || 'Apple token exchange failed');
    }

    const claims = decodeJwtPayload(tokenData.id_token);
    let parsedAppleName = '';
    if (rawUserJson) {
      try {
        const u = JSON.parse(rawUserJson) as {
          name?: { firstName?: string; lastName?: string };
        };
        parsedAppleName = [u.name?.firstName, u.name?.lastName].filter(Boolean).join(' ').trim();
      } catch {
        // Ignore malformed optional user payload
      }
    }

    const appleEmail = typeof claims?.['email'] === 'string' ? claims['email'] : '';
    const appleSub = typeof claims?.['sub'] === 'string' ? claims['sub'] : crypto.randomUUID();

    const user: OAuthSessionUser = {
      id: `apple-${appleSub}`,
      provider: 'apple',
      role: check.role,
      fullName: parsedAppleName || appleEmail.split('@')[0] || 'Apple Partner',
      email: appleEmail,
      organization: check.role === 'buyer' ? 'Verified Apple Buyer' : 'Verified Apple Supplier',
      location: check.role === 'buyer' ? 'International Port' : 'Ethiopia',
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    const sessionId = crypto.randomBytes(32).toString('hex');
    saveSessionUser(sessionId, user);
    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.type('html').send(renderOAuthCallbackHtml(true));
  } catch (err) {
    console.error('Apple Sign-In callback error:', err);
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, 'Apple sign-in token exchange failed'));
  }
}

app.get(['/auth/apple/callback', '/auth/apple/callback/'], handleAppleCallback);
app.post(['/auth/apple/callback', '/auth/apple/callback/'], handleAppleCallback);

// 3. Session Status & Profile Update
app.get('/api/auth/status', (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const user = getSessionUser(sid);
  res.json({
    connected: Boolean(user),
    user,
    providers: {
      googleConfigured: Boolean(process.env['GOOGLE_CLIENT_ID'] && process.env['GOOGLE_CLIENT_SECRET']),
      appleConfigured: Boolean(process.env['APPLE_CLIENT_ID'] && process.env['APPLE_CLIENT_SECRET']),
    },
    callbacks: {
      google: getRedirectUri('/auth/google/callback'),
      apple: getRedirectUri('/auth/apple/callback'),
    },
  });
});

app.post('/api/auth/profile', (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const existing = getSessionUser(sid);
  if (!sid || !existing) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const body = req.body as { organization?: string; location?: string; role?: AccountRole };
  const updated: OAuthSessionUser = {
    ...existing,
    organization:
      typeof body.organization === 'string' && body.organization.trim().length > 0
        ? body.organization.trim()
        : existing.organization,
    location:
      typeof body.location === 'string' && body.location.trim().length > 0
        ? body.location.trim()
        : existing.location,
    role: body.role === 'supplier' || body.role === 'buyer' ? body.role : existing.role,
  };
  saveSessionUser(sid, updated);
  res.json({ user: updated });
});

// 4. Logout with strict Origin CSRF check
app.post('/api/auth/logout', (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  deleteSession(sid);
  res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
  res.json({ ok: true });
});

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
