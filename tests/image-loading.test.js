import assert from 'node:assert/strict';
import test from 'node:test';

class FakeElement {
    constructor(tagName) {
        this.tagName = tagName;
        this.children = [];
        this.dataset = {};
        this.listeners = {};
        this.hidden = false;
        this.textContent = '';
    }

    addEventListener(type, handler) {
        this.listeners[type] = handler;
    }

    setAttribute(name, value) {
        this[name] = value;
    }

    append(...children) {
        this.children.push(...children);
    }

    querySelector(selector) {
        return this.children.find((child) => child.tagName === selector);
    }
}

test('lazy clip thumbnails can load while missing images still report an error', async (t) => {
    const originalDocument = globalThis.document;
    const originalWindow = globalThis.window;
    const originalFetch = globalThis.fetch;
    const elements = new Map();
    const getElement = (selector) => {
        if (!elements.has(selector)) {
            elements.set(selector, new FakeElement('div'));
        }

        return elements.get(selector);
    };

    globalThis.document = {
        title: '',
        createElement: (tagName) => new FakeElement(tagName),
        querySelector: getElement,
        querySelectorAll: () => []
    };
    globalThis.window = { location: { origin: 'https://example.com', hostname: 'example.com' } };
    const data = {
        'content/profile.json': {
            brandName: 'Kairo',
            displayName: 'Kairo',
            bio: 'Player',
            avatar: 'assets/avatar.webp',
            cover: 'assets/cover.webp',
            ctaText: 'Follow',
            ctaUrl: '#social-links'
        },
        'content/links.json': { items: [] },
        'content/clips.json': {
            items: [{
                title: 'Clip',
                category: 'Guide',
                thumbnail: 'assets/thumbnail.webp',
                url: '',
                visible: true
            }]
        },
        'content/events.json': { items: [] }
    };
    globalThis.fetch = async (path) => ({ ok: true, json: async () => data[path] });
    t.after(() => {
        globalThis.document = originalDocument;
        globalThis.window = originalWindow;
        globalThis.fetch = originalFetch;
    });

    await import('../scripts/main.js');
    await new Promise((resolve) => setImmediate(resolve));

    const thumbnail = getElement('#media-list').children[0].children[0].children[0].children[0];
    assert.equal(thumbnail.loading, 'lazy');
    assert.equal(thumbnail.hidden, false);

    thumbnail.listeners.error();
    assert.equal(thumbnail.hidden, true);
    assert.match(getElement('#content-error').textContent, /No se pudo cargar una imagen/);

    const avatar = getElement('[data-profile-avatar]');
    assert.equal(avatar.hidden, true);
    avatar.listeners.load();
    assert.equal(avatar.hidden, false);
});
