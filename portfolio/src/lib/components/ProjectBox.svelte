<script lang="ts">
	import { ArrowUpRight } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Card from '$lib/components/ui/card/index.js';

	import { hoverLift } from '$lib/motion';

	interface Props {
		project: {
			name: string;
			description: string;
			image: string;
			href: string;
			imageClass?: string;
		};
		index?: number;
	}

	const { project, index = 0 }: Props = $props();
</script>

<div
	use:hoverLift
	class="flex h-full w-full flex-col will-change-transform"
>
	<Card.Root class="relative flex h-full w-full flex-col gap-0 overflow-hidden p-0 shadow-none transition-colors duration-200 hover:border-foreground/40 has-[a:focus-visible]:border-ring">
	<div class="aspect-video w-full overflow-hidden bg-muted">
		<enhanced:img
			src={project.image}
			alt={project.name}
			class="h-full w-full object-cover {project.imageClass ?? ''}"
			loading={index < 2 ? 'eager' : 'lazy'}
		/>
	</div>
	<Card.Content class="flex grow flex-col justify-between gap-4 p-4 sm:p-6">
		<div>
			<Card.Title class="text-title tracking-tight">{project.name}</Card.Title>
			<Card.Description class="mt-2 text-small text-muted-foreground"
				>{project.description}</Card.Description
			>
		</div>
		<div class="flex justify-end">
			<Button
				variant="outline"
				href={project.href}
				target="_blank"
				rel="external"
				size="sm"
				class="gap-2 text-meta after:absolute after:inset-0 after:content-['']"
			>
				View Project
				<ArrowUpRight size={16} />
			</Button>
		</div>
	</Card.Content>
</Card.Root>
</div>
