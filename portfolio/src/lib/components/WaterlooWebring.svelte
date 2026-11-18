<script lang="ts">
	// Native replacement for https://uwaterloo.network/embed.js.
	// The official embed waits for a network request before inserting itself into the
	// page, which made it pop in late and shift the layout. Rendering the markup here
	// (with a self-hosted icon and fixed dimensions) keeps the layout stable; the member
	// list is only needed when an arrow is clicked.
	const USER = 'Jinay Patel';
	const BASE_URL = 'https://www.uwaterloo.network';

	type Member = { id: string; name: string; website: string };

	let members: Member[] | null = null;
	let currentIndex = 0;
	let pending: Promise<Member[]> | null = null;

	function loadMembers(): Promise<Member[]> {
		if (members) return Promise.resolve(members);
		pending ??= fetch(`${BASE_URL}/api/webring?user=${encodeURIComponent(USER)}`)
			.then((res) => res.json())
			.then((data) => {
				members = Array.isArray(data?.members) ? (data.members as Member[]) : [];
				currentIndex = Math.floor(Math.random() * Math.max(members.length, 1));
				return members;
			})
			.catch(() => {
				pending = null;
				return [];
			});
		return pending;
	}

	async function go(step: 1 | -1) {
		// Open the tab synchronously so popup blockers allow it, then point it at the member.
		const win = window.open('about:blank', '_blank');
		const list = await loadMembers();
		if (list.length === 0) {
			if (win) win.location.href = BASE_URL;
			return;
		}
		currentIndex = (currentIndex + step + list.length) % list.length;
		const target = list[currentIndex].website;
		if (win) {
			win.opener = null;
			win.location.href = target;
		} else {
			window.open(target, '_blank', 'noopener,noreferrer');
		}
	}
</script>

<nav class="flex h-7 items-center justify-center gap-2 text-foreground sm:h-10 sm:gap-4 sm:short:h-7 sm:short:gap-2" aria-label="UWaterloo webring">
	<button
		type="button"
		class="relative flex size-6 cursor-pointer items-center justify-center border-none bg-transparent text-sm leading-none sm:size-8 sm:text-lg sm:short:size-6 sm:short:text-sm text-inherit transition-[transform,opacity] duration-200 after:absolute after:-inset-2 after:content-[''] hover:scale-120 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
		aria-label="Previous site in the UWaterloo webring"
		onclick={() => go(-1)}
		onpointerenter={loadMembers}
		onfocus={loadMembers}>←</button
	>
	<a
		href={`${BASE_URL}?ref=${encodeURIComponent(USER)}`}
		target="_blank"
		rel="noopener noreferrer"
		title="Visit uwaterloo.network"
		class="relative block size-7 sm:size-10 sm:short:size-7 transition-transform duration-200 after:absolute after:-inset-2.5 after:content-[''] hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
	>
		<img
			src="/uwaterloo-network.svg"
			alt="UWaterloo Webring"
			width="40"
			height="40"
			class="block size-7 sm:size-10 sm:short:size-7"
			decoding="async"
		/>
	</a>
	<button
		type="button"
		class="relative flex size-6 cursor-pointer items-center justify-center border-none bg-transparent text-sm leading-none sm:size-8 sm:text-lg sm:short:size-6 sm:short:text-sm text-inherit transition-[transform,opacity] duration-200 after:absolute after:-inset-2 after:content-[''] hover:scale-120 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
		aria-label="Next site in the UWaterloo webring"
		onclick={() => go(1)}
		onpointerenter={loadMembers}
		onfocus={loadMembers}>→</button
	>
</nav>
