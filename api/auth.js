import { randomBytes } from 'node:crypto';

import {
    getOAuthConfiguration,
    setNoStoreHeaders,
    sendText,
    STATE_COOKIE_NAME
} from '../lib/decap-oauth.js';

export default function authHandler(request, response) {
    setNoStoreHeaders(response);

    if (request.method !== 'GET') {
        response.setHeader('Allow', 'GET');
        sendText(response, 405, 'Method not allowed.');
        return;
    }

    let configuration;
    try {
        configuration = getOAuthConfiguration();
    } catch {
        sendText(response, 500, 'GitHub OAuth is not configured.');
        return;
    }

    const state = randomBytes(32).toString('hex');
    const authorizationUrl = new URL('https://github.com/login/oauth/authorize');
    authorizationUrl.searchParams.set('client_id', configuration.clientId);
    authorizationUrl.searchParams.set('redirect_uri', configuration.redirectUri);
    authorizationUrl.searchParams.set('scope', 'repo');
    authorizationUrl.searchParams.set('state', state);

    response.setHeader(
        'Set-Cookie',
        `${STATE_COOKIE_NAME}=${state}; Path=/api/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
    );
    response.statusCode = 302;
    response.setHeader('Location', authorizationUrl.toString());
    response.end();
}
