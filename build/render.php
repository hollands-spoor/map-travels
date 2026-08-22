<?php
/**
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 */
include_once( 'writers.php' );


wp_enqueue_style( 'travels-client-style', plugins_url( 'travels/build/view.css' ), array(), true, 'all' );



?>
<div <?php echo get_block_wrapper_attributes(array( 'class' => 'swiper-block') ); ?>>
	
	<?php
		// echo ( $content ); // if you want to use InnerBlocks
	
		?>

		<?php
		$slides_html = '';
		$popups_html = '';
		$markers_html = '';
		$writer_args = get_travel_args();
		$swiper_query = new WP_Query( $writer_args );
		if ( $swiper_query->have_posts() ) {
			while ( $swiper_query->have_posts() ) {
				$swiper_query->the_post();
				$popup_html = '';
				if( get_field( 'location_name', get_the_ID() ) ) {
					$popup_html .= '<div class="popup_location">' . get_field( 'location_name', get_the_ID() ) . '</div>';
				}
				$popup_html .= '<div class="popup_person">' . get_the_title() . '</div>';
				$styles = 'style="';
				$color = get_field( 'travels_color', get_the_ID() );
				if( $color ) {
					$styles .= 'color:' . $color . '; ';
				}	
				$bcolor = get_field( 'travels_background_color', get_the_ID() );
				if( !$bcolor) {
					$bcolor = '#ffffff';
				}
				if( $bcolor ) {
					$styles .= 'background-color:' . $bcolor . ';';
				}
				$styles .= '"';

				$popups_html .= '<div class="travels-popups" id="popup-' . get_the_ID() . '" data-writer-id="' . get_the_ID() . '" ' . $styles . '>' . $popup_html . '</div>';
				$popups_html .= '<style>#popup-' . get_the_ID() . '.travels-popups::after {
					border-bottom-color: ' . $bcolor . '; }</style>';
				$featured_image = get_the_post_thumbnail_url( get_the_ID(), 'thumbnail' );
				$featured_image_html = get_the_post_thumbnail( get_the_ID(), 'thumbnail' );
				if( $featured_image) {
					$bgc = get_field( 'travels_background_color', get_the_ID() );
					$color = get_field( 'travels_color', get_the_ID() );
					$caption_style = $bgc ? 'background-color:' . $bgc . ';' : '';
					$caption_style .= ' ' . ($color ? 'color:' . $color . ';' : '');
					if( $caption_style != '' ) {
						$caption_style = 'style="' . $caption_style . '"';
					}	
					$slides_html .= '<div class="swiper-slide" data-writer-id="' . get_the_ID() . '">';
					$slides_html .= '<div class="carlicon" >';
					$slides_html .= $featured_image_html;
					$slides_html .= '<div class="writer"' . $caption_style . '>' . get_the_title() . '</div>';		
					$slides_html .= '</div>';
					$slides_html .= '</div>';
				}
			}
?>

	<div id="map" class="travels-map">
		<div class="map-attribution">Mapdata from <a href="https://www.openstreetmap.org" target="_blank">OpenStreetMap</a></div>



	</div>
		<div style="display:none">
			<div id="travels-popover" class="travels-popover" >
				<div id ="travels-popover-title" class="travels-popover-title">Title</div>
				<div id="travels-popover-close" class="travels-popover-close"></div>
				<div id="travels-popover-content" class="travels-popover-content" ></div>
				<div id="travels-popover-pagination" class="travels-popover-pagination">
					<div id="travels-popover-pagination-prev" class="travels-pagination-button travels-popover-prev" data-target="-1"><i id="travels-arrow-left" class="travels-arrow travels-left"></i></div>
					<div id="travels-popover-pagination-next" class="travels-pagination-button travels-popover-next" data-target="-1"><span id="pagination-next-text">START</span><i id="travels-arrow-right" class="travels-arrow travels-right"></i></div>
				</div>
			</div>
			<div id="popup" class="travels-popup active">Popup</div>
			<div id="marker" title="Marker"></div>
<?php
			if( $popups_html !== '' ) {
				echo $popups_html;
			}
?>
	</div>

<?php
	if( $slides_html !== '' ) {
		echo '<div id="travels-swiper" class="swiper active">';
		echo '<div class="swiper-wrapper">';
		echo $slides_html;
		echo '</div>';
		echo '</div>';
	}
	wp_reset_postdata();
}



	?>

</div>

