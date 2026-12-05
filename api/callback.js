import { randomBytes } from 'node:crypto';

import {
    createCallbackHtml,
    getCookieValue,
    getOAuthConfiguration,
    hasMatchingState,
    sendText,
    setExpiredStateCookie,
    setNoStoreHeaders,
    STATE_COOKIE_NAME
} from '../lib/decap-oauth.js';

const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';

export default async function callbackHandler(request, response) {
    setNoStoreHeaders(response);

    if (request.method !== 'GET') {
        response.setHeader('Allow', 'GET');
        sendText(response, 405, 'Method not allowed.');
        return;
    }

    setExpiredStateCookie(response);

    let configuration;
    try {
        configuration = getOAuthConfiguration();
    } catch {
        sendText(response, 500, 'GitHub OAuth is not configured.');
        return;
    }

    const callbackUrl = new URL(request.url, configuration.cmsOrigin);
    if (callbackUrl.searchParams.has('error')) {
        sendText(response, 400, 'GitHub authorization was not completed.');
        return;
    }

    const code = callbackUrl.searchParams.get('code');
    const state = callbackUrl.searchParams.get('state');
    const expectedState = getCookieValue(
        request.headers?.cookie,
        STATE_COOKIE_NAME
    );

    if (
        !code
        || code.length > 2048
        || !hasMatchingState(expectedState, state)
    ) {
        sendText(response, 400, 'GitHub authorization could not be verified.');
        return;
    }

    let tokenResponse;
    try {
        const githubResponse = await fetch(GITHUB_TOKEN_URL, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                client_id: configuration.clientId,
                client_secret: configuration.clientSecret,
                code,
                redirect_uri: configuration.redirectUri
            })
        });

        if (!githubResponse.ok) {
            sendText(response, 502, 'GitHub authorization could not be completed.');
            return;
        }

        tokenResponse = await githubResponse.json();
    } catch {
        sendText(response, 502, 'GitHub authorization could not be completed.');
        return;
    }

    if (typeof tokenResponse?.access_token !== 'string' || !tokenResponse.access_token) {
        sendText(response, 502, 'GitHub authorization could not be completed.');
        return;
    }

    const nonce = randomBytes(18).toString('base64');
    response.statusCode = 200;
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.setHeader(
        'Content-Security-Policy',
        `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`
    );
    response.setHeader('X-Frame-Options', 'DENY');
    response.end(createCallbackHtml(
        tokenResponse.access_token,
        configuration.cmsOrigin,
        nonce
    ));
}
