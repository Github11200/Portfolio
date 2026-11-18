<script lang="ts">
	import CollageCarousel from '$lib/components/CollageCarousel.svelte';
	import HighlightedText from '$lib/components/HighlightedText.svelte';
</script>

<div class="flex min-h-0 w-full flex-1 flex-col overflow-visible">
	<div class="flex flex-col px-4 sm:px-6 pt-6 sm:pt-8 sm:short:pt-6">
		<div class="hero-intro flex flex-col justify-center">
			<h1 class="text-display short:text-display-short mb-2 font-bold tracking-tight text-foreground">
				Jinay Patel
			</h1>
			<p class="mt-0 text-body text-muted-foreground max-sm:text-[0.78125rem]">
				Computer Engineering @ <HighlightedText
					imgSrc="/waterloo.png"
					text="UWaterloo"
					color="yellow"
				/>
			</p>
		</div>

		<div class="mt-6 flex flex-col gap-4 text-foreground *:leading-[1.75] max-sm:*:text-[0.78125rem]">
			<p class="hero-bullet mt-0 pl-[2ch] -indent-[2ch]" style:--entrance-index={0}>
				<span class="inline-block w-[2ch] indent-0 font-mono text-muted-foreground select-none">&gt;</span>Won the <HighlightedText
					text="Vex Robotics World Championship"
					color="red"
					imgSrc="/worlds-image.png"
				/> (out of 15,000+ teams)
			</p>
			<p class="hero-bullet mt-0 pl-[2ch] -indent-[2ch]" style:--entrance-index={1}>
				<span class="inline-block w-[2ch] indent-0 font-mono text-muted-foreground select-none">&gt;</span>Created
				my own programming language <HighlightedText
					imgSrc="/project-images/verbosity.png"
					text="verbosity"
					color="blue"
				/>
			</p>
			<p class="hero-bullet mt-0 pl-[2ch] -indent-[2ch]" style:--entrance-index={2}>
				<span class="inline-block w-[2ch] indent-0 font-mono text-muted-foreground select-none">&gt;</span>Built <HighlightedText
					text="Posturai"
					color="green"
					imgSrc="/project-images/posturai.png"
				/>, a posture correction app (hackathon winner)
			</p>
			<p class="hero-bullet mt-0 pl-[2ch] -indent-[2ch]" style:--entrance-index={3}>
				<span class="inline-block w-[2ch] indent-0 font-mono text-muted-foreground select-none">&gt;</span>Developed a
				custom <HighlightedText
					imgSrc="/project-images/motion-control-framework.png"
					text="motion control framework"
					color="red"
				/> and secured a 100% autonomous win rate
			</p>
			<p class="hero-bullet mt-0 pl-[2ch] -indent-[2ch]" style:--entrance-index={4}>
				<span class="inline-block w-[2ch] indent-0 font-mono text-muted-foreground select-none">></span>Working on perception for self-driving cars @ <HighlightedText
					text="WATonomous"
					imgSrc="/watonomous.png"
					color="blue"
				/>
			</p>
		</div>
	</div>

	<!-- The carousel only gets whatever height is left after the hero text, so the
	     home page always fits in one screen; the cards scale down to fit that space. -->
	<div class="relative mt-6 min-h-28 w-full flex-1 short:min-h-24">
		<div class="absolute inset-0 flex flex-col [container-type:size]">
			<div class="grow-[3]"></div>
			<div class="hero-carousel w-full overflow-visible">
				<CollageCarousel />
			</div>
			<div class="grow-[2]"></div>
		</div>
	</div>
</div>
