<script lang="ts">
	import {
		ShaderMount,
		ShaderFitOptions,
		defaultObjectSizing,
		getShaderColorFromString,
		meshGradientFragmentShader
	} from '@paper-design/shaders';
	import { prefersReducedMotion } from 'svelte/motion';

	// Page cream plus light tints of the theme's primary and chart-2/3 colors.
	// Keep tints this light so --muted-foreground text stays above 4.5:1.
	const colors = ['#f4efe3', '#d4decc', '#efdebd', '#f4efe3', '#d7dede'];

	function blobs(node: HTMLElement) {
		const mount = new ShaderMount(
			node,
			meshGradientFragmentShader,
			{
				u_colors: colors.map(getShaderColorFromString),
				u_colorsCount: colors.length,
				u_distortion: 0.25,
				u_swirl: 0,
				u_grainMixer: 0,
				u_grainOverlay: 0,
				u_fit: ShaderFitOptions.cover,
				u_scale: defaultObjectSizing.scale,
				u_rotation: defaultObjectSizing.rotation,
				u_originX: defaultObjectSizing.originX,
				u_originY: defaultObjectSizing.originY,
				u_offsetX: defaultObjectSizing.offsetX,
				u_offsetY: defaultObjectSizing.offsetY,
				u_worldWidth: defaultObjectSizing.worldWidth,
				u_worldHeight: defaultObjectSizing.worldHeight
			},
			undefined,
			0, // speed, set by the effect below
			0,
			1,
			// The gradient is all soft shapes, so a low resolution is enough.
			960 * 540
		);
		$effect(() => mount.setSpeed(prefersReducedMotion.current ? 0 : 1));
		return { destroy: () => mount.dispose() };
	}
</script>

<div use:blobs class="pointer-events-none fixed inset-0 -z-10" aria-hidden="true"></div>
