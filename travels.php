<?php
/**
 * Plugin Name:       Travels
 * Description:       Interactive OpenLayers and OSM travel map with a Swiper toolbar.
 * Version:           0.1.0
 * Requires at least: 6.7
 * Requires PHP:      7.4
 * Author:            The WordPress Contributors
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       travels
 *
 * @package Travels
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Registers the block using the metadata loaded from the `block.json` file.
 * Behind the scenes, it registers also all assets so they can be enqueued
 * through the block editor in the corresponding context.
 *
 * @see https://developer.wordpress.org/reference/functions/register_block_type/
 */
include 'build/writers.php';

function hollands_spoor_travels_build_postlist() {
	$travel_args = apply_filters( 'travel_args', get_travel_args() );
	$writers     = get_posts( $travel_args );

	$postlist    = array();
	$current_tap = 0;

	foreach ( $writers as $writer ) {
		$zoom           = get_field( 'zoom', $writer->ID ) ? get_field( 'zoom', $writer->ID ) : 7;
		$content        = '';
		$content_blocks = parse_blocks( $writer->post_content );
		foreach ( $content_blocks as $block ) {
			$content .= render_block( $block );
		}

		$featuredhtml   = ( get_the_post_thumbnail_url( $writer->ID, 'post-thumbnail' ) ?: null ) ?? ''; // get_the_post_thumbnail( $writer, 'post-thumbnail' );

		$new_tap = array(
			'id'                => $writer->ID,
			'title'             => $writer->post_title,
			'content'           => $content,
			'lat'               => get_field( 'lat', $writer->ID ),
			'lon'               => get_field( 'lon', $writer->ID ),
			'zoom'              => $zoom,
			'backgroundcolor'   => get_field( 'travels_background_color', $writer->ID ),
			'color'             => get_field( 'travels_color', $writer->ID ),
			'locationname'      => get_field( 'location_name', $writer->ID ),
			'showmarker'        => get_field( 'show_marker', $writer->ID ),
			'featuredimagehtml' => $featuredhtml,
			'next'              => -1,
			'prev'              => -1,
		);

		$postlist[] = $new_tap;

		if ( $current_tap > 0 ) {
			$postlist[ $current_tap - 1 ]['next'] = $new_tap['id'];
			$postlist[ $current_tap ]['prev']     = $postlist[ $current_tap - 1 ]['id'];
		}

		$current_tap++;
	}

	return $postlist;
}

function hollands_spoor_travels_block_init() {
	register_block_type( __DIR__ . '/build' );

	wp_localize_script(
		'hollands-spoor-travels-view-script',
		'writer_data',
		hollands_spoor_travels_build_postlist()
	);
}

add_action( 'init', 'hollands_spoor_travels_block_init' );

