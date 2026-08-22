
/** 
 * Documentation for html overlay: 
 * 
 * https://openstreetmap.be/en/projects/howto/openlayers.html
 * https://openlayers.org/en/latest/examples/overlay.html
 */

/* global writer_data */

//import MVT from 'ol/format/MVT.js';
import Map from 'ol/Map.js';

/**
 * For now use OSM
 */
import OSM from 'ol/source/OSM.js';
import Overlay from 'ol/Overlay.js';
import TileLayer from 'ol/layer/Tile.js';

import { Popover } from 'bootstrap';

/**
 * For self hosting of the tiles, use VectorTileLayer and VectorTileSource instead of OSM:
 * import VectorTileLayer from 'ol/layer/VectorTile.js';
 * import VectorTileSource from 'ol/source/VectorTile.js';
 */


import View from 'ol/View.js';
/* 
 * For selfhosted tiles use 
 *   import {Fill, Stroke, Style} from 'ol/style.js';
 *   import {transform,useGeographic} from 'ol/proj.js';
 *   import {applyStyle} from 'ol-mapbox-style';
 *   import {easeIn, easeOut, linear, } from 'ol/easing.js';
 */
import {fromLonLat} from 'ol/proj';
import './popover.scss';



/*
 * making your own vectortile layer
 * const vtLayer = new VectorTileLayer({
 *  declutter: true,
 *  source: new VectorTileSource({
 *   maxZoom: 18,
 *   format: new MVT({
 *     idProperty: 'iso_a3',
 *   }),
 *   url: 'wp-content/uploads/travels_map/data/{z}/{x}/{y}.pbf'
 *  }) ,
 *  //style: country,
 *  style: function (feature) {});
 */



const osmLayer = new TileLayer({
    preload: 4,
    source: new OSM(),
  });

const defaultCenter = [4.31086028, 52.08075111];
const localizedWriterData = typeof writer_data !== 'undefined' ? writer_data : [];
const writers = Array.isArray(localizedWriterData) ? localizedWriterData : [];

let initialCenter = defaultCenter;
if (writers.length > 0) {
  const firstLon = Number.parseFloat(writers[0].lon);
  const firstLat = Number.parseFloat(writers[0].lat);

  if (Number.isFinite(firstLon) && Number.isFinite(firstLat)) {
    initialCenter = [firstLon, firstLat];
  }
}

export var travels_view = new View({
    center: fromLonLat(initialCenter),
    zoom: 18
});

export const travels_map = new Map({
    /*
     * Own vectortile layer: 
     * layers: [vtLayer],
     * For now use OSM:
     */
    layers: [
      osmLayer   
    ],
    target: 'map',
    view: travels_view,
  });
  
export function flyTo(lon, lat, zoom, done) {
    const location = fromLonLat([lon, lat]);
    const duration = 2000;
    const currentCenter = travels_view.getCenter() || location;

    const flightDistance = Math.hypot(
      location[0] - currentCenter[0],
      location[1] - currentCenter[1]
    );

    /**
     *  2.25 is a magic number that controls how much we zoom out during the flight.
     *  It shows a bit of the surrounding area during flight, but not too much. Adjust as needed.
     * 
     */
    const zoomOutBy = Math.log2(Math.max(flightDistance, 1)) / 2.25;
    if( zoom === -1 ) {
      zoom = travels_view.getZoom();
    }
    const flightZoom = Math.ceil( Math.max( 4, zoom - zoomOutBy ) );

    let parts = 2;
    let called = false;
    function callback(complete) {
      --parts;
      if (called) {
        return;
      }
      if (parts === 0 || !complete) {
        called = true;
        done(complete);
      }
    }
    travels_view.animate(
      {
        center: location,
        duration: duration,
      },
      callback,
    );
    travels_view.animate(
      {
        zoom: flightZoom,
        duration: duration / 2,
      },
      {
        zoom: zoom,
        duration: duration / 2,
      },
      callback,
    );
  }

export function moveTo(lon, lat, done) {
  const location = fromLonLat([lon, lat]);

    travels_view.animate({
      center: location,
      duration: 1000,
    }, 
    done );
  } 


export const travels_marker = new Overlay({
  position: fromLonLat([0,0]),
  positioning: 'center-center',
  element: document.getElementById('marker'),
  stopEvent: false,
});

export function set_travels_marker( lon, lat, html ){
  let marker_element = travels_marker.getElement();
  travels_marker.setPosition( fromLonLat([lon, lat]) );
  marker_element.innerHTML = html;
}

travels_map.addOverlay(travels_marker);

// Popup showing the position the user clicked
const travels_popup = new Overlay({
  element: document.getElementById('popup'),
});
travels_map.addOverlay(travels_popup);


const travels_popups_list = document.querySelectorAll('.travels-popups');
const travels_popups = [];

for (let i = 0; i < travels_popups_list.length; i++) {
  const id = travels_popups_list[i].getAttribute('data-writer-id');
  const new_overlay = new Overlay( {
    element :  travels_popups_list[i],
  } ) ;
  travels_popups[id] =  new_overlay ;
  travels_map.addOverlay( new_overlay);
}

const travels_popover = new Overlay({
  element: document.getElementById('travels-popover'),
  className: 'travels-popover-container',
  stopEvent: true,
  insertFirst: true
});
travels_map.addOverlay(travels_popover);

// deze kan weg, denk ik:

export function set_travels_popup(lon, lat, id, title) {
  // close existing popup?
  
  let popup_element = travels_popup.getElement();
  travels_popup.setPosition(fromLonLat([lon, lat]));
  popup_element.setAttribute('data-writer-id', id);
  popup_element.innerHTML =  title;
}

export function set_travels_popups( writer ) {
  const popup = travels_popups[writer.id];
  popup.setPosition(fromLonLat([writer.lon, writer.lat]));
  const popup_element = popup.getElement();
  popup_element.classList.add( 'active' );
}

export function show_travels_popups( writer ) {
  const popup = travels_popups[writer.id];
  const popup_element = popup.getElement();
  popup_element.classList.add( 'active' );
}


export function hide_travels_popups( writer ) {
  const popup = travels_popups[writer.id];
  const popup_element = popup.getElement();
  popup_element.classList.remove( 'active' );

}


export function set_travels_popover(writer) {

  let popover_element = travels_popover.getElement();
  travels_popover.setPosition(fromLonLat([writer.lon, writer.lat]));
  let popover_title_element = document.getElementById('travels-popover-title');
  let popover_close_element = document.getElementById('travels-popover-close');
  let popover_pagination_next_element = document.getElementById('travels-popover-pagination-next');
  let popover_pagination_next_text_element = document.getElementById('pagination-next-text');
  let popover_pagination_arrow_right = document.getElementById('travels-arrow-right');
  let popover_pagination_prev_element = document.getElementById('travels-popover-pagination-prev');
  let popover_pagination_arrow_left = document.getElementById('travels-arrow-left');
  let popover_content_element = document.getElementById('travels-popover-content');
  popover_title_element.innerHTML = writer.title;

  const first_writer = writer_data[0].id;
  const last_writer = writer_data[writer_data.length - 1].id;

  let featuredimage = '';
  if( writer.id != first_writer && writer.id != last_writer ){
    if( writer.featuredimagehtml !== ''){
     featuredimage ='<figure class="writer-image"><img src="' + writer.featuredimagehtml + '" /></figure>';
    }
  }

  popover_pagination_next_text_element.innerHTML = '';

  if( writer.id == first_writer ){
    popover_pagination_next_text_element.innerHTML = 'START';
  }

  if( writer.id == last_writer ){
    popover_pagination_next_text_element.innerHTML = 'COLOFON';
  }

  if( writer.next > 0 ){
    popover_pagination_next_element.setAttribute('data-target', writer.next);
    popover_pagination_next_element.style.opacity = '1';
  } else {
    popover_pagination_next_element.style.opacity = '0';
  }
  if( writer.prev > 0 ){
    popover_pagination_prev_element.setAttribute('data-target', writer.prev);
    popover_pagination_prev_element.style.opacity = '1';
  } else {
    popover_pagination_prev_element.style.opacity = '0';
  }

  popover_content_element.innerHTML =  featuredimage + writer.content;

  // zet popover_pagination data-prev en data-next

  let tbg = '#ffffff';
  let tcolor = '#000000';
  if( typeof writer !== 'undefined' ){
    if( typeof writer.backgroundcolor !=='undefined' && writer.backgroundcolor ){
      tbg = writer.backgroundcolor;
    }
    if( typeof writer.color !=='undefined' && writer.color ){
      tcolor = writer.color;
    }

  }

  popover_element.style.backgroundColor = tbg;
  popover_close_element.style.setProperty( '--closecolor', tcolor );
  popover_pagination_arrow_right.style.setProperty( '--arrowcolor', tcolor );
  popover_pagination_arrow_left.style.setProperty( '--arrowcolor', tcolor );
  
  popover_element.style.color = tcolor;
  // maybe set scrollbar colors as well?

  popover_content_element.scrollTop = 0;
  // popover.show();
}

export function hide_travels_popover() {
  let popover_element = travels_popover.getElement();
  popover_element.style.display = 'none';

}
export function show_travels_popover() {
  let popover_element = travels_popover.getElement();
  popover_element.style.display= 'flex';
  let popover_content_element = document.getElementById('travels-popover-content');
  popover_content_element.scrollTop = 0;
}

 export function adjust_view_for_popover( dx, dy, lon, lat ) {
      const size = travels_map.getSize();
      let position = travels_popover.getPosition();
      let resolution = travels_view.getResolution();
      let center = fromLonLat([lon, lat]);
      let mdx = resolution * ( -1 * ( size[0] / 100 * 40 ) ); // 40% van kaart breedte naar links
      let mdy = resolution * ( ( size[1] / 100 * 40 ) ); // 40% naar boven
      let new_center =[ ( center[0] - mdx ), (center[1] - mdy ) ];
      travels_view.animate({ center: new_center, duration: 500 } );
 }

 export function restore_adjusted_view( writer ){
  const location = fromLonLat([writer.lon, writer.lat]);
  travels_view.animate({ center: location, duration: 500 } );
 }
       
