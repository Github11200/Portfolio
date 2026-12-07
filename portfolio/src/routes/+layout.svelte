<script lang="ts">
	import '../app.css';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import favicon from '$lib/assets/favicon.png';
	import * as Tooltip from '$lib/components/ui/tooltip/index.js';
	import { dev } from '$app/environment';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';
	import 'katex/dist/katex.min.css';
	import { Toaster } from '$lib/components/ui/sonner/index.js';
	import LinkedinOutlineIcon from '@iconify-svelte/basil/linkedin-outline';
	import GithubLineIcon from '@iconify-svelte/mingcute/github-line';
	import { FileUser, LibraryBig, Menu, X } from '@lucide/svelte';
	import { cn } from '$lib/utils';
	import BlobBackground from '$lib/components/BlobBackground.svelte';
	import WaterlooWebring from '$lib/components/WaterlooWebring.svelte';
	import { slide } from 'svelte/transition';
	import { prefersReducedMotion } from 'svelte/motion';
	import { afterNavigate } from '$app/navigation';
	import { onDestroy } from 'svelte';
	import { revealPage } from '$lib/motion';

	let firstNavigation = true;
	let cleanupReveal: (() => void) | undefined;
	afterNavigate(() => {
		cleanupReveal?.();
		cleanupReveal = revealPage(document, firstNavigation);
		firstNavigation = false;
	});
	onDestroy(() => cleanupReveal?.());

	injectAnalytics({ mode: dev ? 'development' : 'production' });

	let { children } = $props();

	let isMobileMenuOpen = $state(false);

	// Close the mobile menu whenever the route changes (links, back/forward).
	$effect(() => {
		void page.url.pathname;
		isMobileMenuOpen = false;
	});

	const navLinks = [
		{ name: 'home', href: resolve('/') },
		{ name: 'writing', href: resolve('/writing') },
		{ name: 'projects', href: resolve('/projects') }
	];

	const connectLinks = [
		{
			href: 'https://hardcover.app/@igbig',
			ariaLabel: 'Books',
			icon: LibraryBig,
			hoverColor: '#4f46e5'
		},
		{
			href: 'https://github.com/Github11200',
			ariaLabel: 'GitHub',
			icon: GithubLineIcon,
			hoverColor: '#24292f'
		},
		{
			href: 'https://www.linkedin.com/in/jinay-patel-6369002b4/',
			ariaLabel: 'LinkedIn',
			icon: LinkedinOutlineIcon,
			hoverColor: '#0A66C2'
		},
		{
			href: 'https://raw.githubusercontent.com/Github11200/resume/main/public/Jinay_Patel_Resume.pdf',
			ariaLabel: 'Resume',
			icon: FileUser,
			hoverColor: '#b91c1c'
		}
	];
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (isMobileMenuOpen = false)} />

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<Toaster position="top-center" richColors />

<Tooltip.Provider>
	<BlobBackground />
	<div class="pointer-events-none fixed inset-0 z-9999 bg-[url('/grain.png')] opacity-4 mix-blend-multiply" aria-hidden="true"></div>
	<a
		href="#main"
		class="sr-only z-10000 bg-primary text-meta text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-2"
		>Skip to content</a
	>
	<div class="flex min-h-dvh w-full flex-col overflow-x-clip text-foreground">
		<!-- Top Navigation Bar -->
		<header class="sticky top-0 z-50 w-full border-b border-border bg-background/20 backdrop-blur-lg">
			<div class="flex h-11 items-stretch justify-between">
				<!-- Left: Nav Links -->
				<div class="flex items-stretch">
					<!-- Desktop Nav -->
					<nav class="hidden items-stretch sm:flex">
						{#each navLinks as link, index}
							{@const isActive =
								page.url.pathname === link.href ||
								(link.href !== '/' && page.url.pathname.startsWith(link.href))}
							<a
								href={link.href}
								style:--entrance-index={index}
								class={cn(
									'nav-link-item flex items-center border-r border-border px-6 text-base transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
									isActive
										? 'bg-primary text-primary-foreground'
										: 'text-muted-foreground hover:text-foreground'
								)}
							>
								<span>{link.name}</span>
							</a>
						{/each}
					</nav>

					<!-- Mobile Hamburger -->
					<button
						class="flex min-w-11 items-center justify-center border-r border-border px-4 text-muted-foreground transition-colors hover:text-foreground sm:hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
						onclick={() => (isMobileMenuOpen = !isMobileMenuOpen)}
						aria-label="Toggle menu"
						aria-expanded={isMobileMenuOpen}
						aria-controls="mobile-nav"
					>
						{#if isMobileMenuOpen}
							<X class="size-4" />
						{:else}
							<Menu class="size-4" />
						{/if}
					</button>
				</div>

				<!-- Right: Connect Links -->
				<div class="flex items-stretch">
					{#each connectLinks as connectLink, index}
						<Tooltip.Root>
							<Tooltip.Trigger>
								{#snippet child({ props })}
									<a
										{...props}
										href={connectLink.href}
										target="_blank"
										rel="noopener noreferrer"
										aria-label={connectLink.ariaLabel}
										class="connect-link-item flex min-w-11 items-center justify-center border-l border-border px-3 text-muted-foreground transition-colors hover:bg-(--hover-color)/8 hover:text-(--hover-color) focus-visible:bg-(--hover-color)/8 focus-visible:text-(--hover-color) sm:px-4 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
										style:--entrance-index={index}
										style:--hover-color={connectLink.hoverColor}
									>
										<connectLink.icon class="size-[18px]" />
									</a>
								{/snippet}
							</Tooltip.Trigger>
							<Tooltip.Content side="bottom" class="font-mono text-xs">
								{connectLink.ariaLabel}
							</Tooltip.Content>
						</Tooltip.Root>
					{/each}
				</div>
			</div>

			<!-- Mobile Dropdown Nav -->
			{#if isMobileMenuOpen}
				<nav
					id="mobile-nav"
					class="flex flex-col border-t border-border bg-background/85 sm:hidden"
					transition:slide={{ duration: prefersReducedMotion.current ? 0 : 200 }}
				>
					{#each navLinks as link}
						{@const isActive =
							page.url.pathname === link.href ||
							(link.href !== '/' && page.url.pathname.startsWith(link.href))}
						<a
							href={link.href}
							onclick={() => (isMobileMenuOpen = false)}
							class={cn(
								'flex min-h-11 items-center gap-2 border-b border-border px-4 py-2 text-base transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
								isActive
									? 'bg-primary text-primary-foreground'
									: 'text-muted-foreground hover:text-foreground'
							)}
						>
							<span>{link.name}</span>
						</a>
					{/each}
				</nav>
			{/if}
		</header>

		<main id="main" tabindex="-1" class="relative z-10 flex min-h-0 w-full min-w-0 flex-1 flex-col outline-none">
			{@render children()}
		</main>

		<!-- Waterloo Network Widget -->
		<footer class="shrink-0 pt-2 pb-8">
			<WaterlooWebring />
		</footer>
	</div>
</Tooltip.Provider>
