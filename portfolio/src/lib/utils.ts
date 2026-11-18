import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Register the fluid type-scale tokens from app.css (`text-display`, `text-title`,
// `text-body`, `text-small`, `text-meta`, …) as font sizes so class merging
// replaces component defaults like `text-lg`/`text-xs` instead of keeping both.
const twMerge = extendTailwindMerge({
	extend: {
		theme: {
			text: ['display', 'display-short', 'heading', 'title', 'body', 'small', 'meta']
		}
	}
});

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChild<T> = T extends { child?: any } ? Omit<T, "child"> : T;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChildren<T> = T extends { children?: any } ? Omit<T, "children"> : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & { ref?: U | null };
