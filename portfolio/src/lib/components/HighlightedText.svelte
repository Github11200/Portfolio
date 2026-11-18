<script lang="ts">
	import Tooltip from './ui/tooltip/tooltip.svelte';
	import TooltipContent from './ui/tooltip/tooltip-content.svelte';
	import TooltipTrigger from './ui/tooltip/tooltip-trigger.svelte';

	type HighlightColor = 'red' | 'blue' | 'green' | 'yellow';

	let {
		color = 'red',
		text,
		imgSrc
	}: { color?: HighlightColor; text: string; imgSrc: string } = $props();

	// Tailwind can read these full strings during build-time
	const bgColors: Record<HighlightColor, string> = {
		red: 'bg-red-200',
		blue: 'bg-blue-200',
		green: 'bg-green-200',
		yellow: 'bg-yellow-100'
	};
</script>

<Tooltip>
	<!-- Render the trigger as an inline <mark> (not an inline-block <button>) so long
	     highlights wrap mid-phrase like normal text instead of jumping to their own line. -->
	<TooltipTrigger>
		{#snippet child({ props })}
			<mark
				{...{ ...props, tabindex: -1 }}
				class="inline cursor-default px-1 py-px box-decoration-clone text-foreground sm:px-1.5 {bgColors[color] ?? 'bg-red-200'}"
				>{text}</mark
			>
		{/snippet}
	</TooltipTrigger><TooltipContent class="border-0 bg-transparent p-0 shadow-none" arrowClasses="hidden">
		<img src={imgSrc} alt="" />
	</TooltipContent>
</Tooltip>
