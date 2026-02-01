<?php
/**
 * PHP file to use when rendering the block type on the server to show on the front end.
 *
 * The following variables are exposed to the file:
 *     $attributes (array): The block attributes.
 *     $content (string): The block default content.
 *     $block (WP_Block): The block instance.
 *
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 */
?>
<?php
$post_id = 0;
if ( isset( $block->context['postId'] ) ) {
	$post_id = absint( $block->context['postId'] );
} elseif ( get_the_ID() ) {
	$post_id = absint( get_the_ID() );
}

if ( ! $post_id ) {
	return;
}

$featured_image_id = get_post_thumbnail_id( $post_id );

$attachments = get_children(
	array(
		'post_parent'    => $post_id,
		'post_type'      => 'attachment',
		'post_mime_type' => 'image',
		'post_status'    => 'inherit',
		'orderby'        => 'menu_order',
		'order'          => 'ASC',
	)
);

if ( empty( $attachments ) ) {
	return;
}
?>
<div <?php echo get_block_wrapper_attributes(); ?>>
	<div class="sbird-attached-images">
		<?php foreach ( $attachments as $attachment ) : ?>
			<?php if ( $featured_image_id && (int) $attachment->ID === (int) $featured_image_id ) : ?>
				<?php continue; ?>
			<?php endif; ?>
			<?php $image_html = wp_get_attachment_image( $attachment->ID, 'full' ); ?>
			<?php if ( $image_html ) : ?>
				<div class="sbird-attached-images__item">
					<?php echo $image_html; ?>
				</div>
			<?php endif; ?>
		<?php endforeach; ?>
	</div>
</div>
