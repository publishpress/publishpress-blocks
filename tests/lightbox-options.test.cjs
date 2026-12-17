const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

// The bundled Colorbox must take its options only from the plugin's scripts.
const source = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'jquery.colorbox.min.js'), 'utf8');

test('Colorbox does not read options from data-cbox-* attributes', () => {
    assert.ok(!source.includes('"data-cbox-"'), 'Settings must not look up data-cbox-<option> attributes');
    assert.ok(!source.includes('cbox-img-attrs'), 'Images must not take attributes from data-cbox-img-attrs');
});

test('Colorbox only opens and groups elements set up by the plugin', () => {
    assert.ok(source.includes('function ta(n){var h;if(!S&&t.data(n,O)){'), 'launch requires options set by code');
    assert.ok(source.includes('return!!e&&new Y(this,e).get("rel")===u'), 'groups only include elements set up by code');
});

function videoLightbox(options) {
    const trigger = {
        getAttribute: () => JSON.stringify(options)
    };
    let settings;
    const collection = {
        ready(callback) {
            callback(() => collection);
        },
        filter(callback) {
            this.enabled = callback.call(trigger);
            return this;
        },
        find: () => collection,
        attr() {},
        colorbox(config) {
            if (this.enabled) {
                settings = config;
            }
        }
    };
    const document = {
        baseURI: 'https://example.org/',
        createElement(tagName) {
            return {
                tagName,
                style: {},
                setAttribute(name) {
                    this[name] = true;
                }
            };
        }
    };

    const script = fs.readFileSync(path.join(__dirname, '../assets/blocks/advvideo/lightbox.js'), 'utf8');
    require('node:vm').runInNewContext(script, {
        document,
        window: {},
        URL,
        jQuery: () => collection
    });

    return settings && {
        html: () => settings.html.call(trigger),
        href: () => settings.href.call(trigger)
    };
}

test('Local playback uses a video node and only supported options', () => {
    const video = videoLightbox({
        source: 'local',
        url: '/media/movie.mp4',
        preload: 'unknown',
        autoplay: true,
        muted: 'false',
        loop: true,
        extra: true
    }).html();

    assert.equal(video.tagName, 'video');
    assert.equal(video.src, 'https://example.org/media/movie.mp4');
    assert.equal(video.preload, 'metadata');
    assert.equal(video.controls, true);
    assert.equal(video.loop, true);
    assert.equal(video.muted, false);
    assert.equal(video.extra, undefined);
});

test('Both playback modes require HTTP or HTTPS', () => {
    for (const source of ['local', 'youtube']) {
        for (const url of ['', 'file:///movie.mp4', 'https://[']) {
            assert.equal(videoLightbox({ source, url }), undefined);
        }
    }

    const url = 'https://player.vimeo.com/video/123';
    const remote = videoLightbox({ source: 'vimeo', url });
    assert.equal(remote.href(), url);
    assert.equal(remote.html(), false);
});

test('Slider scripts discard markup and cached options before initialization', () => {
    for (const file of ['images-slider/frontend', 'recent-posts/slider', 'testimonial/frontend', 'woo-products/slider']) {
        const script = fs.readFileSync(path.join(__dirname, '../assets/blocks', file + '.js'), 'utf8');
        const cleanup = script.indexOf("removeAttr('data-slick').removeData('slick')");
        assert.ok(cleanup >= 0 && cleanup < script.indexOf('.slick('), file);
        assert.match(script, /\[advgb-media=(images|posts|testimonial|products)\]/);
    }
});

test('Video recognizes both legacy wrappers and saves without playback data attributes', () => {
    const React = require('react');
    const babel = require('@babel/core');
    const wp = {
        element: React,
        components: {},
        blockEditor: {},
        i18n: { __: value => value },
        blocks: {}
    };
    let video;
    wp.blocks.registerBlockType = (name, settings) => {
        video = settings;
    };
    const file = path.join(__dirname, '../assets/blocks/advvideo/block.jsx');
    const compiled = babel.transformFileSync(file, {
        presets: ['@babel/preset-react'],
        configFile: false,
        babelrc: false
    });
    require('node:vm').runInNewContext(compiled.code, { React, wp });

    const attributes = {
        videoURL: 'https://example.org/movie.mp4',
        videoSourceType: 'local',
        className: 'custom',
        openInLightbox: true,
        playback: true,
        muted: true,
        preload: 'none'
    };
    const current = video.save({ attributes });
    const wrapped = video.deprecated[0].save({ attributes });
    const legacy = video.deprecated[1].save({ attributes });
    assert.equal(wrapped.props.className, 'wp-block-advgb-video advgb-video-block advgb-video-lightbox custom');
    assert.equal(legacy.props.className, 'advgb-video-block advgb-video-lightbox');
    for (const element of [wrapped, legacy]) {
        assert.equal(element.props['data-video'], attributes.videoURL);
        assert.equal(element.props['data-source'], 'local');
        assert.equal(element.props['data-video-attr'], 'muted,controls');
        assert.equal(element.props['data-video-preload'], 'none');
    }
    assert.deepEqual(Object.keys(current.props).sort(), ['children', 'className']);
});

test('Image lightboxes accept web images and skip invalid targets before binding', () => {
    const window = {};
    const document = { baseURI: 'https://example.org/posts/' };
    const helper = fs.readFileSync(path.join(__dirname, '../assets/js/image-lightbox.js'), 'utf8');
    require('node:vm').runInNewContext(helper, { window, document, URL, jQuery: element => element });
    const lightbox = window.advgbImageLightbox;

    function image(value) {
        return {
            find() {
                return this;
            },
            first() {
                return this;
            },
            attr() {
                return value;
            }
        };
    }

    const targets = [
        image('/media?id=12'),
        image('http://cdn.example.org/a.webp'),
        image('file:///private.jpg'),
        image('data:,text'),
        image('https://['),
        image('#'),
        image('')
    ];
    const collection = {
        filter(callback) {
            const valid = targets.filter(target => callback.call(target));
            return { colorbox: () => assert.deepEqual(valid, targets.slice(0, 2)) };
        }
    };

    for (const href of [lightbox.imageHref, lightbox.slideHref]) {
        lightbox.bind(collection, { photo: true, href });
        assert.equal(href.call(targets[0]), 'https://example.org/media?id=12');
        assert.equal(href.call(targets[1]), 'http://cdn.example.org/a.webp');
    }
    assert.equal(lightbox.galleryHref.call(image('photo.JPG?v=3')), 'https://example.org/posts/photo.JPG?v=3');
    assert.equal(lightbox.galleryHref.call(image('/article')), false);
});

test('All image bindings use photo mode, including both widget paths', () => {
    for (const [file, count] of [
        ['blocks/advimage/lightbox.js', 1],
        ['blocks/images-slider/lightbox.js', 1],
        ['js/gallery.colorbox.init.js', 1],
        ['js/widgets-customizer.js', 2]
    ]) {
        const script = fs.readFileSync(path.join(__dirname, '../assets', file), 'utf8');
        assert.equal(script.match(/photo: true/g)?.length, count, file);
        assert.equal(script.match(/href: window\.advgbImageLightbox\./g)?.length, count, file);
    }
});
