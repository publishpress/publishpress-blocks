jQuery(document).ready(function ( $ ) {
    var a11y = window.advgbA11y || null;
    var l10n = (a11y && a11y.l10n) || {};
    var playback = new WeakMap();
    var $triggers = $('div[advgb-media=video].advgb-video-block.advgb-video-lightbox').filter(function () {
        try {
            var options = JSON.parse(this.getAttribute('advgb-playback'));
            if (!options || typeof options.url !== 'string' || !options.url.trim()) {
                return false;
            }

            var url = new URL(options.url, document.baseURI);
            if (url.protocol !== 'https:' && url.protocol !== 'http:') {
                return false;
            }

            options.url = url.href;
            playback.set(this, options);
            return true;
        } catch (error) {
            return false;
        }
    });

    function videoTitle($el) {
        // data-advgb-video-title is added at render time by the render_block filter.
        return $.trim(String($el.attr('data-advgb-video-title') || ''));
    }

    // Decorative play icon.
    $triggers.find('.advgb-play-button svg').attr({ 'aria-hidden': 'true', focusable: 'false' });

    var settings = {
        title: function () {
            return null;
        },
        maxWidth: '90%',
        maxHeight: '85%',
        fixed: true,
        className: 'advgb_lightbox',
        innerWidth: '80%',
        innerHeight: '80%',
        iframe: function () {
            return playback.get(this).source !== 'local';
        },
        href: function () {
            var options = playback.get(this);
            return options.source === 'local' ? false : options.url;
        },
        html: function () {
            var options = playback.get(this);
            if (options.source !== 'local') {
                return false;
            }

            var video = document.createElement('video');
            video.preload = ['none', 'metadata', 'auto'].includes(options.preload)
                ? options.preload
                : 'metadata';

            ['autoplay', 'muted', 'loop', 'controls', 'playsinline'].forEach(function (name) {
                if (options[name] === true) {
                    video.setAttribute(name, '');
                }
            });
            video.muted = options.muted === true;
            // Autoplaying sound must be stoppable.
            if (video.autoplay && !video.muted) {
                video.controls = true;
            }

            video.style.cssText = 'height: 99%; width: 100%; display: block; margin: auto';
            video.src = options.url;
            return video;
        },
        onComplete: function () {
            var title = videoTitle($(this)) || l10n.video || 'Video';
            $('#cboxLoadedContent iframe').attr('title', title);
            $('#cboxLoadedContent video').attr('aria-label', title);
            $('#colorbox').attr('aria-label', title);
        }
    };

    if (a11y) {
        settings = a11y.withColorbox(settings, 'video');
        // withColorbox labels the dialog after our onComplete; keep the video title when known.
        var completeWithLabel = settings.onComplete;
        settings.onComplete = function () {
            completeWithLabel.apply(this, arguments);
            var title = videoTitle($(this));
            if (title) {
                $('#colorbox').attr('aria-label', title);
            }
        };
    }

    $triggers.colorbox(settings);

    // The trigger is a <div>: make it reachable and operable from the keyboard.
    if (a11y) {
        a11y.makeButton($triggers, function ($t) {
            var title = videoTitle($t);
            return title
                ? a11y.format(l10n.playVideo || 'Play video: %s', title)
                : (l10n.playVideoNoTitle || 'Play video');
        });
    }
});
