jQuery(document).ready(function ($) {
    document.addEventListener("DOMSubtreeModified", function(){

        setTimeout(function(){
            // Images Slider
            var $images = $(".widget_block [advgb-media=images].advgb-images-slider-block > .advgb-images-slider:not(.slick-initialized)");
            $images.removeAttr('data-slick').removeData('slick');
            $images.slick({
                dots: true,
                adaptiveHeight: true,
            });

            $('.widget_block [advgb-media=image].advgb-image-block.advgb-lightbox').colorbox({
                title: function () {
                    return $(this).find('.advgb-image-title').text();
                },
                maxWidth: '90%',
                maxHeight: '85%',
                fixed: true,
                className: 'advgb_lightbox',
                href: function () {
                    var $image = $(this).find('img.advgb-image').first();
                    return $(this).data('image') || $image.data('image') || $image.attr('src');
                }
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
            $(".widget_block .advgb-woo-products.slider-view").on("init", function(event){
              $(this).find("div.woocommerce, ul.products").removeClass("columns-1 columns-2 columns-3 columns-4");
            });

            var $products = $(".widget_block .advgb-woo-products.slider-view .products:not(.slick-initialized)");
            $products.removeAttr('data-slick').removeData('slick');
            $products.slick({
                dots: true,
                adaptiveHeight: true,
            });

            // Images Slider
            var galGroup = 1;
            $('.widget_block [advgb-media=images].advgb-images-slider-lightbox').each(function () {
                $(this).find('.advgb-image-slider-item').colorbox({
                    title: function () {
                        return $(this).find('.advgb-image-slider-title').text();
                    },
                    maxWidth: '90%',
                    maxHeight: '85%',
                    fixed: true,
                    className: 'advgb_lightbox',
                    rel: 'gallery-' + galGroup,
                    href: function () {
                        return $(this).find('img').attr('src');
                    }
                });
                galGroup++;
            });

            // Testimonial
            $(".widget_block .advgb-testimonial.slider-view:not(.slick-initialized)").each(function () {
                $(this).removeAttr('data-slick').removeData('slick');
                var wrapper = $(this).closest('.advgb-testimonial-wrapper');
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
                    } )
                }
            });
        }, 1000);
    });
});
