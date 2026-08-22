/* global writer_data */

/**
 * 
 * TODO:
 * min en max-zoom voor popups visibility <- is geen standaard optie. Eventlistener on zooming?
 * During flight, minimal zoom level dependent on flight distance.
 * Swiper loop uitzetten?
 * 
 */

import swiperInit from './swiper-view.js';
import { set_travels_marker, set_travels_popup, set_travels_popups, show_travels_popups, hide_travels_popups, set_travels_popover, hide_travels_popover, show_travels_popover, adjust_view_for_popover, restore_adjusted_view, flyTo, moveTo }  from './map-view.js';

const writers = Array.isArray(writer_data) ? writer_data : [];
const state = {
  currentWriterId: -1
};

function get_writer_by_id(writerId) {
  const writer = writers.find(post => post.id == writerId);
  return writer;
}

function do_writer( writer ){

  // Marker is een eventuele extra plaatsaanduiding voor als de kaart zelf niet de goede plaatsnaam laat zien.
  // Marker doet verder niets
  if(writer.showmarker && '1' == writer.showmarker && writer.locationname){
    set_travels_marker( writer.lon, writer.lat, writer.locationname );
  }
  // Popup is een plaats-icoontje ( meer als de google marker dus ). Als je er op klikt opent de popover
  set_travels_popups( writer );
  // Popover is het scherm dat de wp post laat zien. Misschien nog extra popovers maken?
  // Het popover scherm is misschien wel helemaal geen openlayers overlay. Maar gewoon een html laag over de map heen. Die dus ook niet meeschuift met de kaart?
  hide_travels_popover();
  set_travels_popover( writer );
}


function swipeto( writerId ){
  const writer = writers.find(post => post.id == writerId);;
  if ( writer ) {
      const lat = writer.lat;
      const lon = writer.lon;
      const zoom = writer.zoom;
      // how about pan_to( lat, lon ) ?;
      flyTo( lon, lat, zoom, function(){
        do_writer( writer );
      });
  } else {
      console.error('Writer data not found for ID:', writerId);
  }
}

document.addEventListener('DOMContentLoaded', function() {
    const swiper = swiperInit();
    /**
     * Each element with class icon has a data attribute data-writer-id.
     * Add a click handler that gets lat and lon from writer_data[ data-writer-id ]
     * and 'fly' to that location on the map.
     */

    const popuplist = document.querySelectorAll('.travels-popups');
    popuplist.forEach(function(popup, index) {
      popup.addEventListener( 'click', function(){
        const writerId = popup.getAttribute('data-writer-id');

        state.currentWriterId = writerId;
        const writer = get_writer_by_id( writerId );
        set_travels_popover( writer );
        adjust_view_for_popover( 10, 10, writer.lon, writer.lat );
        show_travels_popover();  
        document.getElementById('travels-swiper').classList.remove('active');
        document.getElementById('popup-'+writerId ).classList.remove('active');
    
      });
  });



  document.getElementById('travels-popover-close').addEventListener('click', function() {
    var writer;
    if( state.currentWriterId>=0){
      writer = get_writer_by_id( state.currentWriterId );
      restore_adjusted_view( writer );
    }
    hide_travels_popover();
    show_travels_popups( writer)
    document.getElementById('travels-swiper').classList.add('active');
    document.getElementById('popup').classList.add('active');
  });
  
  document.getElementById('travels-popover-pagination-next').addEventListener('click', function() {
    const target = this.getAttribute('data-target');
    const writer = get_writer_by_id( target );
    hide_travels_popover();
    show_travels_popups( writer);
    document.getElementById('travels-swiper').classList.add('active');
    document.getElementById('popup').classList.add('active');
    swiper.slideNext();
    swipeto( target );

  });


  document.getElementById('travels-popover-pagination-prev').addEventListener('click', function() {
    const target = this.getAttribute('data-target');
    const writer = get_writer_by_id( target );
    hide_travels_popover();
    show_travels_popups( writer);
    document.getElementById('travels-swiper').classList.add('active');
    document.getElementById('popup').classList.add('active');
    swiper.slidePrev();
    swipeto( target );

  });

  swiper.on( 'click', function( swiperClick ){
    const clickedSlide = swiperClick.clickedSlide;
    const writerId = clickedSlide.getAttribute('data-writer-id');
    const actindex = swiper.activeIndex;
    const index = swiperClick.clickedIndex;
    swiper.activeIndex = index;
    swiper.slideReset(200, true );
    swipeto( writerId);
  });
    
  state.currentWriterId = writer_data[0].id;
  const writer = get_writer_by_id( state.currentWriterId );
  do_writer( writer );
/**
 * 
 * For autostart, uncomment this:
 * 
 * const to_handle = setTimeout(function(){
 *   adjust_view_for_popover( 10, 10, writer.lon, writer.lat );
 *   hide_travels_popups( writer );
 *   show_travels_popover();  
 *   document.getElementById('travels-swiper').classList.remove('active');
 *   clearTimeout( to_handle );
 *  }, 5000);
 */
  adjust_view_for_popover( 10, 10, writer.lon, writer.lat );
  hide_travels_popups( writer );
  show_travels_popover();  
  document.getElementById('travels-swiper').classList.remove('active');
 
 
});

