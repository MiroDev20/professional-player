import { timingSafeEqual } from 'node:crypto';

export const STATE_COOKIE_NAME = 'decap_oauth_state';
export const CALLBACK_PATH = '/api/callback';

export function getOAuthConfiguration(environment = process.env) {
    const clientId = environment.GITHUB_CLIENT_ID;
    const clientSecret = environment.GITHUB_CLIENT_SECRET;
    const configuredOrigin = environment.CMS_ORIGIN;

    if (!clientId || !clientSecret || !configuredOrigin) {
        throw new Error('OAuth environment variables are missing.');
    }

    const originUrl = new URL(configuredOrigin);
    if (
        originUrl.protocol !== 'https:'
        || originUrl.username
        || originUrl.password
        || originUrl.pathname !== '/'
        || originUrl.search
        || originUrl.hash
    ) {
        throw new Error('CMS_ORIGIN must be an HTTPS origin without a path.');
    }

    return {
        clientId,
        clientSecret,
        cmsOrigin: originUrl.origin,
        redirectUri: new URL(CALLBACK_PATH, originUrl.origin).toString()
    };
}

export function hasMatchingState(expectedState, receivedState) {
    if (
        typeof expectedState !== 'string'
        || typeof receivedState !== 'string'
        || !/^[a-f0-9]{64}$/.test(expectedState)
        || !/^[a-f0-9]{64}$/.test(receivedState)
    ) {
        return false;
    }

    return timingSafeEqual(
        Buffer.from(expectedState, 'hex'),
        Buffer.from(receivedState, 'hex')
    );
}

export function getCookieValue(cookieHeader, name) {
    if (typeof cookieHeader !== 'string') {
        return null;
    }

    const cookie = cookieHeader
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${name}=`));

    return cookie ? cookie.slice(name.length + 1) : null;
}

export function setNoStoreHeaders(response) {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('X-Content-Type-Options', 'nosniff');
}

export function setExpiredStateCookie(response) {
    response.setHeader(
        'Set-Cookie',
        `${STATE_COOKIE_NAME}=; Path=${CALLBACK_PATH}; HttpOnly; Secure; SameSite=Lax; Max-Age=0`
    );
}

export function sendText(response, statusCode, message) {
    response.statusCode = statusCode;
    response.setHeader('Content-Type', 'text/plain; charset=utf-8');
    response.end(message);
}

export function createCallbackHtml(token, cmsOrigin, nonce) {
    const message = `authorization:github:success:${JSON.stringify({
        token,
        provider: 'github'
    })}`;
    const safeMessage = escapeForInlineScript(message);
    const safeOrigin = escapeForInlineScript(cmsOrigin);

    return `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="referrer" content="no-referrer">
    <title>GitHub authorization complete</title>
</head>
<body>
    <p id="status">Completing GitHub authorization...</p>
    <script nonce="${nonce}">
        if (window.opener) {
            const handleHandshake = (event) => {
                if (
                    event.source !== window.opener
                    || event.origin !== ${safeOrigin}
                    || event.data !== 'authorizing:github'
                ) {
                    return;
                }

                window.removeEventListener('message', handleHandshake);
                window.opener.postMessage(${safeMessage}, ${safeOrigin});
                window.close();
            };

            window.addEventListener('message', handleHandshake);
            window.opener.postMessage('authorizing:github', ${safeOrigin});
        } else {
            document.getElementById('status').textContent =
                'The CMS window could not be reached. Close this window and try again.';
        }
    </script>
</body>
</html>`;
}

function escapeForInlineScript(value) {
    return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (character) => (
        `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`
    ));
}
