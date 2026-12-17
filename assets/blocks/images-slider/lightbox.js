jQuery(document).ready(function ( $ ) {
    var galGroup = 1;
    $('div[advgb-media=images].advgb-images-slider-lightbox').each(function () {
        var settings = {
            title: function () {
                return $(this).find('.advgb-image-slider-title').text();
            },
            maxWidth: '90%',
            maxHeight: '85%',
            fixed: true,
            className: 'advgb_lightbox',
            rel: 'gallery-' + galGroup,
            photo: true,
            href: window.advgbImageLightbox.slideHref,
            onComplete: function () {
                $('#cboxLoadedContent .cboxPhoto').attr('alt', $(this).find('img').attr('alt') || '');
            }
        };

        window.advgbImageLightbox.bind($(this).find('.advgb-image-slider-item'), settings);
        galGroup++;
    });

});
