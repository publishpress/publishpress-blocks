jQuery(document).ready(function ($) {
    var galGroup = 1;
    var galClassName = '';

    // Caption overlay image
    if (parseInt(advgb.imageCaption) === 2) {
        galClassName = 'advgb_lightbox advgb_caption_overlay';
    } else {
        galClassName = 'advgb_lightbox';
    }

    $('[advgb-media=gallery].wp-block-gallery').each(function () {
        var item = $(this).find('.blocks-gallery-item, .wp-block-image');
        var settings = {
            title: function () {
                if (parseInt(advgb.imageCaption)) {
                    var imgCap = $(this).find('figcaption').text() || $(this).find('img').attr('alt');
                    return imgCap;
                }

                return null;
            },
            maxWidth: '90%',
            maxHeight: '85%',
            fixed: true,
            className: galClassName,
            rel: 'gallery' + galGroup,
            photo: true,
            href: window.advgbImageLightbox.galleryHref,
            onComplete: function () {
                $('.cboxPhoto')
                    .attr('alt', $(this).find('img').attr('alt'))
                    .attr('title', $(this).find('img').attr('title'));
            }
        };

        // Return focus to the gallery link on close and label the dialog.
        window.advgbImageLightbox.bind(item, settings);
        galGroup++;
    });
});
