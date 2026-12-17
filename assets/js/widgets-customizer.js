jQuery(document).ready(function ($) {
    var refreshTimer;

    function refreshWidgets() {
        // Images Slider
        var $images = $(".widget_block [advgb-media=images].advgb-images-slider-block > .advgb-images-slider:not(.slick-initialized)");
        $images.removeAttr('data-slick').removeData('slick');
        $images.each(function () {
            var $slider = $(this);
            var rtl = $slider.parent().attr('advgb-rtl') === 'true' || $slider.attr('dir') === 'rtl';
            $slider.attr('dir', rtl ? 'rtl' : 'ltr');
            $slider.slick({
                dots: true,
                adaptiveHeight: true,
                rtl: rtl
            });
        });

        var $imagesToOpen = $('.widget_block [advgb-media=image].advgb-image-block.advgb-lightbox');
        window.advgbImageLightbox.bind($imagesToOpen, {
            title: function () {
                return $(this).find('.advgb-image-title').text();
            },
            maxWidth: '90%',
            maxHeight: '85%',
            fixed: true,
            className: 'advgb_lightbox',
            photo: true,
            href: window.advgbImageLightbox.imageHref
        });

        // Recent Posts
        $(".widget_block [advgb-media=posts].advgb-recent-posts-block.slider-view").children(".advgb-recent-posts:not(.slick-initialized)").each(function() {
            $(this).removeAttr('data-slick').removeData('slick');
            $(this).slick({
                dots: true,
                adaptiveHeight: true,
            });
            $(this).slick("slickSetOption", "autoplay", $(this).parent().hasClass("slider-autoplay"), true);
        });

        $(".widget_block .masonry-view .advgb-recent-posts").each(function() {
            $(this).isotope({
                itemSelector: ".advgb-recent-post",
                percentPosition: true
            });
        });

        // Woo Products
        var $blocks = $('.widget_block div[advgb-media=products].advgb-woo-products.slider-view');
        var $products = $blocks.find('.products:not(.slick-initialized)');
        $products.on('init', function () {
            $(this).closest('[advgb-media=products]').find('div.woocommerce, ul.products')
                .removeClass('columns-1 columns-2 columns-3 columns-4');
        });
        $products.removeAttr('data-slick').removeData('slick');
        $products.slick({
            dots: true,
            adaptiveHeight: true,
        });

        // Images Slider
        var galGroup = 1;
        $('.widget_block [advgb-media=images].advgb-images-slider-lightbox').each(function () {
            window.advgbImageLightbox.bind($(this).find('.advgb-image-slider-item'), {
                title: function () {
                    return $(this).find('.advgb-image-slider-title').text();
                },
                maxWidth: '90%',
                maxHeight: '85%',
                fixed: true,
                className: 'advgb_lightbox',
                rel: 'gallery-' + galGroup,
                photo: true,
                href: window.advgbImageLightbox.slideHref
            });
            galGroup++;
        });

        // Testimonial
        var $testimonials = $(
            '.widget_block div[advgb-media=testimonial].advgb-testimonial.slider-view,' +
            '.widget_block div[advgb-media=testimonial].advgb-testimonial-wrapper > .advgb-testimonial.slider-view'
        );
        $testimonials.not('.slick-initialized').each(function () {
            $(this).removeAttr('data-slick').removeData('slick');
            var wrapper = $(this).parent('[advgb-media=testimonial].advgb-testimonial-wrapper');
            if(wrapper.length === 0) {
                $(this).slick({
                    infinite: true,
                    centerMode: true,
                    centerPadding: '40px',
                    slidesToShow: 3,
                });
            } else {
                var col = parseInt( wrapper.data( 'col' ) ),
                    scrollItems = parseInt( wrapper.data( 'scroll' ) ),
                    centerMode = wrapper.data( 'center' ),
                    pauseOnHover = wrapper.data( 'pause' ),
                    autoPlay = wrapper.data( 'autoplay' ),
                    autoPlaySpeed = parseInt( wrapper.data( 'apspeed' ) ),
                    loop = wrapper.data( 'loop' ),
                    speed = parseInt( wrapper.data( 'speed' ) ),
                    dotsShown = wrapper.data( 'dots' ),
                    arrowsShown = wrapper.data( 'arrows' );
                if (!arrowsShown) {
                    wrapper.find( '.advgb-slider-arrow' ).hide();
                }

                $( this ).slick( {
                    infinite: loop,
                    slidesToShow: col,
                    slidesToScroll: Math.min( scrollItems, col ),
                    centerMode: centerMode,
                    pauseOnHover: pauseOnHover,
                    autoplay: autoPlay,
                    autoplaySpeed: autoPlaySpeed,
                    dots: dotsShown,
                    arrows: arrowsShown,
                    speed: speed,
                    prevArrow: wrapper.find( '.advgb-slider-prev' ),
                    nextArrow: wrapper.find( '.advgb-slider-next' )
                } );
            }
        });
    }

    // Selective refresh replaces widget markup after the page is ready.
    if (window.wp && wp.customize && wp.customize.selectiveRefresh) {
        wp.customize.selectiveRefresh.bind('partial-content-rendered', refreshWidgets);
    } else {
        document.addEventListener('DOMSubtreeModified', function () {
            clearTimeout(refreshTimer);
            refreshTimer = setTimeout(refreshWidgets, 1000);
        });
    }
});
