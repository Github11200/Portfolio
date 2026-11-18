import { gsap } from 'gsap';

export function hoverLift(node: HTMLElement, { y = -3 }: { y?: number } = {}) {
	const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

	function enter() {
		if (!canHover.matches || reducedMotion.matches) return;
		gsap.to(node, { y, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
	}

	function leave() {
		if (!canHover.matches || reducedMotion.matches) {
			gsap.set(node, { clearProps: 'transform' });
			return;
		}
		gsap.to(node, { y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
	}

	function reset() {
		if (canHover.matches && !reducedMotion.matches) return;
		gsap.killTweensOf(node);
		gsap.set(node, { clearProps: 'transform' });
	}

	node.addEventListener('pointerenter', enter);
	node.addEventListener('pointerleave', leave);
	canHover.addEventListener('change', reset);
	reducedMotion.addEventListener('change', reset);

	return {
		destroy() {
			node.removeEventListener('pointerenter', enter);
			node.removeEventListener('pointerleave', leave);
			canHover.removeEventListener('change', reset);
			reducedMotion.removeEventListener('change', reset);
			gsap.killTweensOf(node);
			gsap.set(node, { clearProps: 'transform' });
		}
	};
}

const pageSelectors =
	'.hero-intro, .hero-bullet, .hero-carousel, .project-card-wrapper, .writing-card-wrapper, .article-back-button, .article-header-card, .blog-content';
const navSelectors = '.nav-link-item, .connect-link-item';

export function revealPage(root: ParentNode = document, includeNavigation = false) {
	const mm = gsap.matchMedia();
	const find = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
	const nav = includeNavigation ? find('.nav-link-item') : [];
	const connect = includeNavigation ? find('.connect-link-item') : [];
	const page = find(pageSelectors);

	// The nav stays visible when its first timeline is reverted on a later navigation.
	if (includeNavigation) document.documentElement.classList.add('motion-nav-done');

	mm.add('(prefers-reduced-motion: reduce)', () => {
		gsap.set([...nav, ...connect, ...page], { autoAlpha: 1, clearProps: 'transform' });
	});

	mm.add('(prefers-reduced-motion: no-preference)', () => {
		const tl = gsap.timeline();
		const reveal = (
			selector: string | HTMLElement[],
			from: gsap.TweenVars,
			to: gsap.TweenVars,
			position: number
		) => {
			const elements = typeof selector === 'string' ? find(selector) : selector;
			if (elements.length) {
				tl.fromTo(elements, { autoAlpha: 0, ...from }, {
					autoAlpha: 1,
					ease: 'power2.out',
					clearProps: 'transform',
					...to
				}, position);
			}
		};

		reveal(nav, { y: -6 }, { y: 0, duration: 0.5, stagger: 0.04 }, 0);
		reveal(connect, { y: -6 }, { y: 0, duration: 0.5, stagger: 0.035 }, 0.1);
		reveal('.hero-intro', { y: 8 }, { y: 0, duration: 0.55 }, 0.08);
		reveal('.hero-bullet', { x: -8 }, { x: 0, duration: 0.5, stagger: 0.06 }, 0.2);
		reveal('.hero-carousel', { y: 12 }, { y: 0, duration: 0.65 }, 0.6);
		reveal('.project-card-wrapper', { y: 16 }, { y: 0, duration: 0.55, stagger: 0.07 }, 0.05);
		reveal('.writing-card-wrapper', { y: 16 }, { y: 0, duration: 0.55, stagger: 0.08 }, 0.05);
		reveal('.article-back-button', { x: -6 }, { x: 0, duration: 0.4 }, 0);
		reveal('.article-header-card', { y: 12 }, { y: 0, duration: 0.5 }, 0.1);
		reveal('.blog-content', { y: 10 }, { y: 0, duration: 0.6 }, 0.2);
	});

	return () => mm.revert();
}
