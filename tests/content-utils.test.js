import assert from 'node:assert/strict';
import test from 'node:test';

import {
    eventIsExpired,
    getClipEmbedUrl,
    validateEventUrl,
    validateLinkUrl
} from '../scripts/content-utils.js';

test('links allow web URLs, mailto links, and local anchors only', () => {
    assert.equal(validateLinkUrl('https://example.com'), 'https://example.com/');
    assert.equal(validateLinkUrl('mailto:business@kairo.example'), 'mailto:business@kairo.example');
    assert.equal(validateLinkUrl('#contact'), '#contact');
    assert.throws(() => validateLinkUrl('javascript:alert(1)'), /no es válida/i);
    assert.throws(() => validateLinkUrl('ftp://example.com'), /no es válida/i);
});

test('event destinations require HTTP or HTTPS', () => {
    assert.equal(validateEventUrl('https://example.com/event'), 'https://example.com/event');
    assert.throws(() => validateEventUrl('mailto:business@kairo.example'), /no es válida/i);
});

test('clip URLs embed only on supported providers', () => {
    assert.equal(
        getClipEmbedUrl('https://youtu.be/AbCdEfGhIjK', 'localhost'),
        'https://www.youtube-nocookie.com/embed/AbCdEfGhIjK'
    );
    assert.equal(
        getClipEmbedUrl('https://clips.twitch.tv/DecisivePlay', 'localhost'),
        'https://clips.twitch.tv/embed?clip=DecisivePlay&parent=localhost'
    );
    assert.equal(getClipEmbedUrl('', 'localhost'), null);
    assert.throws(() => getClipEmbedUrl('https://youtube.com.example/AbCdEfGhIjK', 'localhost'), /proveedor compatible/i);
});

test('events expire at their local scheduled time in the configured time zone', () => {
    const now = new Date('2026-12-05T23:00:00.000Z');

    assert.equal(eventIsExpired({
        date: '2026-12-05',
        time: '17:59',
        timeZone: 'America/Bogota'
    }, now), true);
    assert.equal(eventIsExpired({
        date: '2026-12-05',
        time: '18:01',
        timeZone: 'America/Bogota'
    }, now), false);
    assert.equal(eventIsExpired({
        date: '2026-12-05',
        time: '18:00',
        timeZone: 'America/Bogota'
    }, now), true);
});
