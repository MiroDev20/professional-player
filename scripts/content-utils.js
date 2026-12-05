const CLIP_HOSTS = new Set([
    'youtube.com',
    'www.youtube.com',
    'm.youtube.com',
    'youtu.be',
    'youtube-nocookie.com',
    'www.youtube-nocookie.com',
    'twitch.tv',
    'www.twitch.tv',
    'clips.twitch.tv'
]);

/**
 * Validate and normalize a link that can appear in the public profile.
 */
export function validateLinkUrl(value) {
    if (typeof value !== 'string') {
        throw new TypeError('La URL del enlace no es válida.');
    }

    const rawUrl = value.trim();

    if (/^#[A-Za-z][A-Za-z0-9_-]*$/.test(rawUrl)) {
        return rawUrl;
    }

    if (/^mailto:/i.test(rawUrl)) {
        const address = rawUrl.slice(7).split('?')[0];

        if (!/^[^\s@]+@[^\s@]+$/.test(address) || /[\r\n]/.test(rawUrl)) {
            throw new TypeError('La URL del enlace no es válida.');
        }

        return rawUrl;
    }

    let url;

    try {
        url = new URL(rawUrl);
    } catch {
        throw new TypeError('La URL del enlace no es válida.');
    }

    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) {
        throw new TypeError('La URL del enlace no es válida.');
    }

    return url.href;
}

/**
 * Validate a public event destination; unlike profile links, it cannot be mailto or an anchor.
 */
export function validateEventUrl(value) {
    if (typeof value !== 'string') {
        throw new TypeError('La URL del evento no es válida.');
    }

    const rawUrl = value.trim();

    if (!rawUrl) {
        return '';
    }

    let url;

    try {
        url = new URL(rawUrl);
    } catch {
        throw new TypeError('La URL del evento no es válida.');
    }

    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) {
        throw new TypeError('La URL del evento no es válida.');
    }

    return url.href;
}

/**
 * Convert a supported YouTube or Twitch URL to its official HTTPS embed URL.
 */
export function getClipEmbedUrl(value, parentHostname) {
    if (typeof value !== 'string') {
        throw new TypeError('La URL del clip no es válida.');
    }

    const rawUrl = value.trim();

    if (!rawUrl) {
        return null;
    }

    let url;

    try {
        url = new URL(rawUrl);
    } catch {
        throw new TypeError('La URL del clip no es válida.');
    }

    if (url.protocol !== 'https:' || !CLIP_HOSTS.has(url.hostname) || url.username || url.password || url.port) {
        throw new TypeError('La URL del clip debe pertenecer a un proveedor compatible.');
    }

    if (url.hostname.endsWith('youtube.com') || url.hostname.endsWith('youtube-nocookie.com') || url.hostname === 'youtu.be') {
        const pathParts = url.pathname.split('/').filter(Boolean);
        const videoId = url.hostname === 'youtu.be'
            ? pathParts[0]
            : url.searchParams.get('v') || pathParts[pathParts.length - 1];

        if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
            throw new TypeError('La URL del clip de YouTube no contiene un identificador válido.');
        }

        return `https://www.youtube-nocookie.com/embed/${videoId}`;
    }

    const twitchPath = url.pathname.split('/').filter(Boolean);
    const clipIndex = twitchPath.indexOf('clip');
    const clipId = url.hostname === 'clips.twitch.tv'
        ? twitchPath[0]
        : clipIndex >= 0 ? twitchPath[clipIndex + 1] : '';

    if (!clipId || !/^[A-Za-z0-9_-]+$/.test(clipId)) {
        throw new TypeError('La URL del clip de Twitch no contiene un identificador válido.');
    }

    const parent = typeof parentHostname === 'string' ? parentHostname.trim().toLowerCase() : '';

    if (!/^[a-z0-9.-]+$/.test(parent)) {
        throw new TypeError('No se pudo determinar el dominio del reproductor.');
    }

    return `https://clips.twitch.tv/embed?clip=${encodeURIComponent(clipId)}&parent=${encodeURIComponent(parent)}`;
}

/**
 * Hide an event once its scheduled local date and minute have passed.
 */
export function eventIsExpired(event, now = new Date()) {
    const date = typeof event.date === 'string' ? event.date : '';
    const time = typeof event.time === 'string' ? event.time : '';
    const timeZone = typeof event.timeZone === 'string' ? event.timeZone : '';
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);

    if (!dateMatch || !timeMatch || Number.isNaN(now.getTime())) {
        throw new TypeError('La fecha o la hora del evento no es válida.');
    }

    const parsedDate = new Date(Date.UTC(
        Number(dateMatch[1]),
        Number(dateMatch[2]) - 1,
        Number(dateMatch[3])
    ));

    if (parsedDate.toISOString().slice(0, 10) !== date || !timeZone) {
        throw new TypeError('La fecha o la zona horaria del evento no es válida.');
    }

    let formatter;

    try {
        formatter = new Intl.DateTimeFormat('en-CA', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23'
        });
    } catch {
        throw new TypeError('La zona horaria del evento no es válida.');
    }

    const parts = Object.fromEntries(
        formatter.formatToParts(now)
            .filter((part) => part.type !== 'literal')
            .map((part) => [part.type, part.value])
    );
    const localNow = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;

    return `${date}T${time}` <= localNow;
}
