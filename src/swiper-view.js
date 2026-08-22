

/**
 * Settings for my Swiper.js instance
 */
import Swiper from 'swiper';

import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
export default function swiperInit() { 
    return new Swiper('.swiper', {
        direction: 'horizontal',
        slidesPerView: 5,
        initialSlide: 0,
        centeredSlides: true,
        loop: false,
        autoplay: {
            delay: 1000,
        },
        breakpoints: {
            640: {
              slidesPerView: 5,
            },
            1024: {
              slidesPerView: 7,
            },
            1400: {
                slidesPerView: 9,
              },
            },
    });
   
}
