<?php
/**
 * Plugin Name:       sBird Show Attached Images
 * Description:       This block displays images attached to post
 * Version:           0.1.0
 * Requires at least: 6.7
 * Requires PHP:      7.4
 * Author:            sysbird
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       sbird-show-attached-images
 *
 * @package CreateBlock
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

function sbird_show_attached_images_init() {
	register_block_type( __DIR__ . '/build' );
}
add_action( 'init', 'sbird_show_attached_images_init' );
