import {
    eventIsExpired,
    getClipEmbedUrl,
    validateEventUrl,
    validateLinkUrl
} from './content-utils.js';

const CONTENT_ERROR = document.querySelector('#content-error');
const TIME_FORMATTER = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric'
});

function requireText(value, label) {
    if (typeof value !== 'string' || !value.trim()) {
        throw new TypeError(`El campo «${label}» es obligatorio.`);
    }

    return value.trim();
}

function requireBoolean(value, label) {
    if (typeof value !== 'boolean') {
        throw new TypeError(`El campo «${label}» debe estar activado o desactivado.`);
    }

    return value;
}

function validateImagePath(value, label) {
    const imagePath = requireText(value, label).replaceAll('\\', '/');
    const pathParts = imagePath.split('/').filter(Boolean);

    if (
        !imagePath.startsWith('/') && !imagePath.startsWith('assets/')
        || imagePath.startsWith('//')
        || pathParts.includes('..')
        || /^[a-z][a-z0-9+.-]*:/i.test(imagePath)
    ) {
        throw new TypeError(`La ruta de imagen de «${label}» debe apuntar a un archivo local de assets.`);
    }

    const imageUrl = new URL(imagePath, window.location.origin);

    if (imageUrl.origin !== window.location.origin) {
        throw new TypeError(`La ruta de imagen de «${label}» debe ser local.`);
    }

    return imageUrl.href;
}

function validateContent(profile, linkData, clipData, eventData) {
    const checkedProfile = {
        ...profile,
        brandName: requireText(profile.brandName, 'nombre de marca'),
        displayName: requireText(profile.displayName, 'nombre visible'),
        bio: requireText(profile.bio, 'biografía'),
        avatar: validateImagePath(profile.avatar, 'avatar'),
        cover: validateImagePath(profile.cover, 'portada'),
        ctaText: requireText(profile.ctaText, 'texto del llamado a la acción'),
        ctaUrl: validateLinkUrl(profile.ctaUrl)
    };

    if (!Array.isArray(linkData.items) || !Array.isArray(clipData.items) || !Array.isArray(eventData.items)) {
        throw new TypeError('Las colecciones de enlaces, clips y eventos deben ser listas.');
    }

    const links = linkData.items.map((item) => {
        const platform = requireText(item.platform, 'plataforma').toLowerCase();

        if (!/^[a-z0-9-]{1,32}$/.test(platform)) {
            throw new TypeError('La plataforma de un enlace contiene caracteres no permitidos.');
        }

        return {
            ...item,
            platform,
            title: requireText(item.title, 'título del enlace'),
            description: requireText(item.description, 'descripción del enlace'),
            icon: validateImagePath(item.icon, 'icono del enlace'),
            url: validateLinkUrl(item.url),
            featured: requireBoolean(item.featured, 'enlace destacado'),
            visible: requireBoolean(item.visible, 'visibilidad del enlace')
        };
    });

    const clips = clipData.items.map((item) => ({
        ...item,
        title: requireText(item.title, 'título del clip'),
        category: requireText(item.category, 'categoría del clip'),
        thumbnail: validateImagePath(item.thumbnail, 'miniatura del clip'),
        url: typeof item.url === 'string' ? item.url.trim() : '',
        embedUrl: getClipEmbedUrl(item.url, window.location.hostname),
        visible: requireBoolean(item.visible, 'visibilidad del clip')
    }));

    const events = eventData.items.map((item) => {
        const event = {
            ...item,
            title: requireText(item.title, 'título del evento'),
            category: requireText(item.category, 'categoría del evento'),
            date: requireText(item.date, 'fecha del evento'),
            time: requireText(item.time, 'hora del evento'),
            timeZone: requireText(item.timeZone, 'zona horaria del evento'),
            url: validateEventUrl(item.url),
            visible: requireBoolean(item.visible, 'visibilidad del evento')
        };

        eventIsExpired(event);

        return event;
    });

    return { profile: checkedProfile, links, clips, events };
}

function createElement(tagName, className, text) {
    const element = document.createElement(tagName);

    if (className) {
        element.className = className;
    }

    if (typeof text === 'string') {
        element.textContent = text;
    }

    return element;
}

function setImageSource(image, imagePath, altText, { lazy = false } = {}) {
    image.alt = altText;
    image.hidden = !lazy;
    if (lazy) {
        image.loading = 'lazy';
    }

    image.addEventListener('load', () => {
        image.hidden = false;
    }, { once: true });
    image.addEventListener('error', () => {
        image.hidden = true;
        showContentError('No se pudo cargar una imagen del contenido. Revisá su ruta en el CMS.');
    }, { once: true });
    image.src = imagePath;
}

function setProfile(profile) {
    document.querySelectorAll('[data-profile-brand-name]').forEach((element) => {
        element.textContent = profile.brandName;
    });
    document.querySelector('[data-profile-display-name]').textContent = profile.displayName;
    document.querySelector('[data-profile-bio]').textContent = profile.bio;

    const avatar = document.querySelector('[data-profile-avatar]');
    const cover = document.querySelector('[data-profile-cover]');
    const cta = document.querySelector('[data-profile-cta]');

    setImageSource(avatar, profile.avatar, `Portrait of ${profile.displayName}`);
    setImageSource(cover, profile.cover, `Cover image for ${profile.brandName}`);
    cta.textContent = profile.ctaText;
    cta.href = profile.ctaUrl;
    document.title = `${profile.brandName} | League of Legends, Plays & Analysis`;
    document.querySelector('meta[name="description"]').content = profile.bio;
    document.querySelector('meta[property="og:site_name"]').content = profile.brandName;
    document.querySelector('meta[property="og:title"]').content = `${profile.brandName} | ${profile.ctaText}`;
    document.querySelector('meta[property="og:description"]').content = profile.bio;
}

function renderLinks(links) {
    const list = document.querySelector('#social-list');

    links.filter((link) => link.visible).forEach((link) => {
        const item = createElement(
            'li',
            `social-links__item${link.featured ? ' social-links__item--featured' : ''}`
        );
        const anchor = createElement(
            'a',
            `social-card${link.featured ? ' social-card--featured' : ''}`
        );
        const icon = createElement('img', 'social-card__icon');
        const content = createElement('span', 'social-card__content');

        item.dataset.platform = link.platform;
        anchor.href = link.url;
        setImageSource(icon, link.icon, '');
        icon.width = 512;
        icon.height = 512;
        icon.decoding = 'async';
        content.append(
            createElement('span', 'social-card__title', link.title),
            createElement('span', 'social-card__description', link.description)
        );
        anchor.append(icon, content);
        item.append(anchor);
        list.append(item);
    });
}

function renderClips(clips) {
    const list = document.querySelector('#media-list');

    clips.filter((clip) => clip.visible).forEach((clip, index) => {
        const item = createElement('li', 'media__item');
        const titleId = `clip-title-${index + 1}`;
        const article = createElement('article', 'media-card');
        const preview = createElement('div', 'media-card__preview');
        const thumbnail = createElement('img');
        const body = createElement('div', 'media-card__body');
        const title = createElement('h3', '', clip.title);
        const availability = createElement(
            'p',
            'media-card__availability',
            clip.embedUrl ? 'Official player · Select Play to load.' : 'Demo video · Playback unavailable'
        );
        const playButton = createElement('button', 'button button--secondary');
        const playLabel = createElement('span', 'visually-hidden', `: ${clip.title}`);

        article.setAttribute('aria-labelledby', titleId);
        article.dataset.mediaId = `clip-${index + 1}`;
        title.id = titleId;
        preview.dataset.playerSlot = '';
        setImageSource(thumbnail, clip.thumbnail, '', { lazy: true });
        thumbnail.width = 1280;
        thumbnail.height = 720;
        thumbnail.decoding = 'async';
        preview.append(thumbnail);
        playButton.type = 'button';
        playButton.disabled = !clip.embedUrl;
        playButton.dataset.play = '';
        playButton.textContent = 'Play';
        playButton.append(playLabel);

        if (clip.embedUrl) {
            playButton.dataset.embedUrl = clip.embedUrl;
            const externalLink = createElement('a', 'button button--secondary', 'Open on provider');

            externalLink.href = clip.url;
            externalLink.target = '_blank';
            externalLink.rel = 'noopener noreferrer';
            body.append(createElement('p', 'media-card__category', clip.category), title, availability, playButton, externalLink);
        } else {
            body.append(createElement('p', 'media-card__category', clip.category), title, availability, playButton);
        }

        article.append(preview, body);
        item.append(article);
        list.append(item);
    });
}

function formatEventDate(event) {
    const [year, month, day] = event.date.split('-').map(Number);
    const [hour, minute] = event.time.split(':').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day, hour, minute));

    return `${TIME_FORMATTER.format(date)} (${event.timeZone})`;
}

function renderEvents(events) {
    const list = document.querySelector('#event-list');
    const upcomingEvents = events.filter((event) => event.visible && !eventIsExpired(event));

    upcomingEvents.forEach((event, index) => {
        const [year, month, day] = event.date.split('-').map(Number);
        const item = createElement('li', 'schedule__item');
        const article = createElement('article', 'event-card');
        const dateCard = createElement('div', 'event-card__date');
        const dateParts = createElement('span');
        const monthParts = createElement('span');
        const body = createElement('div', 'event-card__body');
        const time = createElement('time', '', formatEventDate(event));

        article.setAttribute('aria-labelledby', `event-title-${index + 1}`);
        article.dataset.eventId = `event-${index + 1}`;
        dateCard.setAttribute('aria-hidden', 'true');
        dateParts.textContent = String(day).padStart(2, '0');
        monthParts.textContent = new Intl.DateTimeFormat('en-US', {
            month: 'short',
            timeZone: 'UTC'
        }).format(new Date(Date.UTC(year, month - 1, day))).toUpperCase();
        dateCard.append(dateParts, monthParts);
        body.append(
            createElement('p', 'event-card__category', event.category),
            createElement('h3', '', event.title),
            time
        );
        body.querySelector('h3').id = `event-title-${index + 1}`;
        time.dateTime = `${event.date}T${event.time}`;

        if (event.url) {
            const eventLink = createElement('a', 'button button--secondary', 'View event details');

            eventLink.href = event.url;
            eventLink.target = '_blank';
            eventLink.rel = 'noopener noreferrer';
            body.append(eventLink);
        } else {
            body.append(createElement('p', 'event-card__availability', 'External link pending'));
        }

        article.append(dateCard, body);
        item.append(article);
        list.append(item);
    });

    document.querySelector('#schedule-empty').hidden = upcomingEvents.length > 0;
}

function showContentError(message) {
    CONTENT_ERROR.textContent = message;
    CONTENT_ERROR.hidden = false;
}

async function loadJson(path) {
    const response = await fetch(path, { cache: 'no-store' });

    if (!response.ok) {
        throw new Error(`No se pudo leer ${path} (${response.status}).`);
    }

    return response.json();
}

async function loadContent() {
    try {
        const [profile, links, clips, events] = await Promise.all([
            loadJson('content/profile.json'),
            loadJson('content/links.json'),
            loadJson('content/clips.json'),
            loadJson('content/events.json')
        ]);
        const content = validateContent(profile, links, clips, events);

        setProfile(content.profile);
        renderLinks(content.links);
        renderClips(content.clips);
        renderEvents(content.events);
    } catch (error) {
        console.error('No se pudo cargar el contenido de Kairo.', error);
        showContentError(`No se pudo cargar el contenido del perfil. ${error.message}`);
    }
}

document.querySelector('#media-list').addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }

    const button = event.target.closest('button[data-play]');

    if (!button || button.disabled) {
        return;
    }

    const preview = button.closest('.media-card').querySelector('[data-player-slot]');
    const iframe = createElement('iframe');

    iframe.src = button.dataset.embedUrl;
    iframe.title = `Video player: ${button.closest('.media-card').querySelector('h3').textContent}`;
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    preview.replaceChildren(iframe);
    button.disabled = true;
    button.textContent = 'Playing';
});

loadContent();
