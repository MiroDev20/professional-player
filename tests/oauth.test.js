import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

import authHandler from '../api/auth.js';
import callbackHandler from '../api/callback.js';
import { createCallbackHtml } from '../lib/decap-oauth.js';

const OAUTH_ENV = {
    CMS_ORIGIN: 'https://professional-player-flame.vercel.app',
    GITHUB_CLIENT_ID: 'test-client-id',
    GITHUB_CLIENT_SECRET: 'test-client-secret'
};

function useOAuthEnvironment(t, values = OAUTH_ENV) {
    const previous = {};

    for (const key of Object.keys(OAUTH_ENV)) {
        previous[key] = process.env[key];
        if (values[key] === undefined) {
            delete process.env[key];
        } else {
            process.env[key] = values[key];
        }
    }

    t.after(() => {
        for (const [key, value] of Object.entries(previous)) {
            if (value === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = value;
            }
        }
    });
}

function createResponse() {
    return {
        headers: {},
        statusCode: 200,
        body: '',
        setHeader(name, value) {
            this.headers[name.toLowerCase()] = value;
        },
        end(body = '') {
            this.body = body;
        }
    };
}

test('callback completes Decap handshake before sending the token', () => {
    const cmsOrigin = 'https://professional-player-flame.vercel.app';
    const html = createCallbackHtml('test-token', cmsOrigin, 'test-nonce');
    const script = html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/)[1];
    const messages = [];
    const listeners = new Set();
    const parentWindow = {
        postMessage(message, targetOrigin) {
            messages.push({ message, targetOrigin });
        }
    };
    const popupWindow = {
        opener: parentWindow,
        addEventListener(type, listener) {
            if (type === 'message') {
                listeners.add(listener);
            }
        },
        removeEventListener(type, listener) {
            if (type === 'message') {
                listeners.delete(listener);
            }
        },
        close() {
            this.closed = true;
        }
    };
    const dispatchMessage = (event) => {
        for (const listener of listeners) {
            listener(event);
        }
    };

    runInNewContext(script, { window: popupWindow });

    assert.deepEqual(messages, [{
        message: 'authorizing:github',
        targetOrigin: cmsOrigin
    }]);

    dispatchMessage({
        source: parentWindow,
        origin: 'https://untrusted.example',
        data: 'authorizing:github'
    });
    dispatchMessage({
        source: {},
        origin: cmsOrigin,
        data: 'authorizing:github'
    });
    assert.equal(messages.length, 1);

    dispatchMessage({
        source: parentWindow,
        origin: cmsOrigin,
        data: 'authorizing:github'
    });

    assert.equal(messages.length, 2);
    assert.equal(
        messages[1].message,
        `authorization:github:success:${JSON.stringify({
            token: 'test-token',
            provider: 'github'
        })}`
    );
    assert.equal(messages[1].targetOrigin, cmsOrigin);
    assert.equal(popupWindow.closed, true);
    assert.equal(listeners.size, 0);
});

test('auth endpoint redirects to GitHub with a one-time state cookie', (t) => {
    useOAuthEnvironment(t);
    const response = createResponse();

    authHandler({ method: 'GET' }, response);

    const authorizationUrl = new URL(response.headers.location);
    const state = authorizationUrl.searchParams.get('state');

    assert.equal(response.statusCode, 302);
    assert.equal(authorizationUrl.origin + authorizationUrl.pathname, 'https://github.com/login/oauth/authorize');
    assert.equal(authorizationUrl.searchParams.get('client_id'), OAUTH_ENV.GITHUB_CLIENT_ID);
    assert.equal(
        authorizationUrl.searchParams.get('redirect_uri'),
        `${OAUTH_ENV.CMS_ORIGIN}/api/callback`
    );
    assert.equal(authorizationUrl.searchParams.get('scope'), 'repo');
    assert.match(state, /^[a-f0-9]{64}$/);
    assert.match(response.headers['set-cookie'], new RegExp(`decap_oauth_state=${state}`));
    assert.match(response.headers['set-cookie'], /HttpOnly/i);
    assert.match(response.headers['set-cookie'], /Secure/i);
    assert.match(response.headers['set-cookie'], /SameSite=Lax/i);
});

test('auth endpoint rejects non-GET requests', (t) => {
    useOAuthEnvironment(t);
    const methodResponse = createResponse();

    authHandler({ method: 'POST' }, methodResponse);

    assert.equal(methodResponse.statusCode, 405);
    assert.equal(methodResponse.headers.allow, 'GET');
});

test('auth endpoint reports missing configuration without exposing values', (t) => {
    useOAuthEnvironment(t, { ...OAUTH_ENV, GITHUB_CLIENT_SECRET: undefined });
    const configResponse = createResponse();

    authHandler({ method: 'GET' }, configResponse);

    assert.equal(configResponse.statusCode, 500);
    assert.match(configResponse.body, /not configured/i);
    assert.doesNotMatch(configResponse.body, /test-client-id|test-client-secret/);
});

test('callback rejects a mismatched OAuth state without exchanging the code', async (t) => {
    useOAuthEnvironment(t);
    const originalFetch = globalThis.fetch;
    let fetchCalled = false;
    globalThis.fetch = async () => {
        fetchCalled = true;
        throw new Error('Unexpected token exchange');
    };
    t.after(() => {
        globalThis.fetch = originalFetch;
    });

    const response = createResponse();
    await callbackHandler({
        method: 'GET',
        url: '/api/callback?code=authorization-code&state=wrong-state',
        headers: { cookie: 'decap_oauth_state=expected-state' }
    }, response);

    assert.equal(response.statusCode, 400);
    assert.equal(fetchCalled, false);
    assert.match(response.headers['set-cookie'], /Max-Age=0/);
});

test('callback exchanges the code and posts the token only to the CMS origin', async (t) => {
    useOAuthEnvironment(t);
    const originalFetch = globalThis.fetch;
    let fetchRequest;
    globalThis.fetch = async (url, options) => {
        fetchRequest = { url, options };
        return {
            ok: true,
            json: async () => ({ access_token: 'gho-test-access-token' })
        };
    };
    t.after(() => {
        globalThis.fetch = originalFetch;
    });

    const state = 'a'.repeat(64);
    const response = createResponse();
    await callbackHandler({
        method: 'GET',
        url: `/api/callback?code=authorization-code&state=${state}`,
        headers: { cookie: `decap_oauth_state=${state}` }
    }, response);

    assert.equal(response.statusCode, 200);
    assert.equal(fetchRequest.url, 'https://github.com/login/oauth/access_token');
    assert.equal(fetchRequest.options.method, 'POST');
    assert.deepEqual(JSON.parse(fetchRequest.options.body), {
        client_id: OAUTH_ENV.GITHUB_CLIENT_ID,
        client_secret: OAUTH_ENV.GITHUB_CLIENT_SECRET,
        code: 'authorization-code',
        redirect_uri: `${OAUTH_ENV.CMS_ORIGIN}/api/callback`
    });
    assert.match(response.headers['content-security-policy'], /script-src 'nonce-/);
    assert.match(response.body, /authorization:github:success:/);
    assert.match(
        response.body,
        /postMessage\(.+,\s*"https:\/\/professional-player-flame\.vercel\.app"\)/
    );
    assert.match(response.body, /professional-player-flame\.vercel\.app/);
    assert.match(response.body, /gho-test-access-token/);
    assert.match(response.headers['set-cookie'], /Max-Age=0/);
    assert.equal(response.headers['cache-control'], 'no-store');
});

test('callback returns a generic error when GitHub rejects the token exchange', async (t) => {
    useOAuthEnvironment(t);
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => ({
        ok: false,
        json: async () => ({ error: 'bad_verification_code' })
    });
    t.after(() => {
        globalThis.fetch = originalFetch;
    });

    const state = 'b'.repeat(64);
    const response = createResponse();
    await callbackHandler({
        method: 'GET',
        url: `/api/callback?code=authorization-code&state=${state}`,
        headers: { cookie: `decap_oauth_state=${state}` }
    }, response);

    assert.equal(response.statusCode, 502);
    assert.match(response.body, /could not be completed/i);
    assert.doesNotMatch(response.body, /bad_verification_code|test-client-secret/);
});
