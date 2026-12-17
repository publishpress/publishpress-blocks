jQuery(document).ready(function ($) {
    var a11y = window.advgbA11y || null;
    var l10n = (a11y && a11y.l10n) || {};

    var $blocks = $('div[advgb-media=products].advgb-woo-products.slider-view');
    var $sliders = $blocks.find('.products:not(.slick-initialized)');
    $sliders.on('init', function () {
        $(this).closest('[advgb-media=products]').find('div.woocommerce, ul.products')
            .removeClass('columns-1 columns-2 columns-3 columns-4');
    });
    $sliders.removeAttr('data-slick').removeData('slick');
    $sliders.slick({
        dots: true,
        adaptiveHeight: true,
    });

    if (a11y) {
        $sliders.each(function () {
            a11y.slider($(this), {
                label: l10n.products || 'Products'
            });
        });
    }
});
