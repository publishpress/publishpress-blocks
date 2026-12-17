(function ($) {
    // Colorbox otherwise treats unrecognized extensions as AJAX content.
    // Validate again on click because Slick can clone or update slides.
    function imageUrl(value) {
        if (typeof value !== 'string' || !value.trim() || value.trim().startsWith('#')) {
            return false;
        }

        try {
            var url = new URL(value, document.baseURI);
            return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : false;
        } catch (error) {
            return false;
        }
    }

    function imageHref() {
        var $block = $(this);
        var $image = $block.find('img.advgb-image').first();
        return imageUrl($block.attr('data-image') || $image.attr('data-image') || $image.attr('src'));
    }

    function slideHref() {
        return imageUrl($(this).find('img').first().attr('src'));
    }

    function galleryHref() {
        var url = imageUrl($(this).find('a[href]').first().attr('href'));
        return url && /\.(?:jpe?g|png|gif|webp)$/i.test(new URL(url).pathname) ? url : false;
    }

    function bind($items, settings) {
        var $valid = $items.filter(function () {
            return !!settings.href.call(this);
        });
        var a11y = window.advgbA11y;
        $valid.colorbox(a11y ? a11y.withColorbox(settings, 'image') : settings);
        return $valid;
    }

    window.advgbImageLightbox = {
        bind: bind,
        imageHref: imageHref,
        slideHref: slideHref,
        galleryHref: galleryHref
    };
})(jQuery);
