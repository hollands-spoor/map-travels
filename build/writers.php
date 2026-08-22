<?php

function get_travel_args() {
    $travel_args = array(
        'post_type' => 'post',
        'posts_per_page' => 100,
    );
    return $travel_args;
}