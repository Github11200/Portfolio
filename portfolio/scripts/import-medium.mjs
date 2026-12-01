#!/usr/bin/env node
// Import a Medium article into the portfolio.
//
//   npm run import-medium -- <medium-url> [--slug my-slug] [--description "..."] [--cover 2]
//
// Medium blocks scraping behind Cloudflare, but the author's RSS feed is open and holds the
// full article HTML, so we read it from there (the feed only lists the ~10 latest posts).
// Writes static/<slug>/*, src/routes/writing/<slug>/+page.md and adds the post to blogPosts.ts.

import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		slug: { type: 'string' },
		description: { type: 'string' },
		cover: { type: 'string', default: '1' } // which image (1-based) is the card/header image
	}
});

const url = positionals[0];
const match = url?.match(/medium\.com\/(@[\w.-]+)\/.*?([0-9a-f]{10,12})(?:\?|$)/);
if (!match) {
	console.error('Usage: npm run import-medium -- <medium article url> [--slug s] [--description d] [--cover n]');
	process.exit(1);
}
const [, handle, postId] = match;
const root = path.resolve(import.meta.dirname, '..');

// ---- fetch the article from the RSS feed ----
const feed = await (await fetch(`https://medium.com/feed/${handle}`, { headers: { 'user-agent': 'Mozilla/5.0' } })).text();
const item = feed.split('<item>').slice(1).find((i) => i.includes(`/p/${postId}`));
if (!item) {
	console.error(`Post ${postId} not found in the feed for ${handle} (it only lists the latest posts).`);
	process.exit(1);
}
const cdata = (tag) => item.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`))?.[1].trim();
const title = cdata('title');
const date = new Date(cdata('pubDate')).toISOString().slice(0, 10);
const html = cdata('content:encoded');
const slug = values.slug ?? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---- download images ----
const imageDir = path.join(root, 'static', slug);
await mkdir(imageDir, { recursive: true });
const images = [];
async function saveImage(src, alt) {
	// Medium serves a resized copy per URL; ask for the big one and fall back to the original.
	for (const candidate of [src.replace(/\/max\/\d+\//, '/max/2000/'), src]) {
		const res = await fetch(candidate);
		if (!res.ok) continue;
		const type = res.headers.get('content-type') ?? '';
		const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg' }[type.split(';')[0]] ?? 'png';
		const name = `image-${images.length + 1}.${ext}`;
		await writeFile(path.join(imageDir, name), Buffer.from(await res.arrayBuffer()));
		images.push({ path: `/${slug}/${name}`, alt });
		return `/${slug}/${name}`;
	}
	throw new Error(`Could not download ${src}`);
}

// ---- HTML -> markdown ----
const entities = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };
const decode = (s) => s.replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (m) => entities[m]).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
// mdsvex treats { } and < as Svelte syntax, so escape them in prose.
const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\{/g, '&#123;').replace(/\}/g, '&#125;');
const attr = (s) => s.replace(/"/g, '&quot;');

function inline(s) {
	return s
		.replace(/<br\s*\/?>/g, '  \n')
		.replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, text) => `\u0001${href}\u0002${inline(text)}\u0003`)
		.replace(/<(strong|b)>([\s\S]*?)<\/\1>/g, '**$2**')
		.replace(/<(em|i)>([\s\S]*?)<\/\1>/g, '*$2*')
		.replace(/<code>([\s\S]*?)<\/code>/g, (_, c) => `\u0004${c}\u0005`)
		.replace(/<[^>]+>/g, '');
}
function text(s) {
	const out = decode(inline(s));
	// protect code spans and links from escaping, then convert the placeholders
	return out
		.split(/(\u0004[\s\S]*?\u0005)/)
		.map((part) => (part.startsWith('\u0004') ? '`' + part.slice(1, -1) + '`' : safe(part)))
		.join('')
		.replace(/\u0001([^\u0002]*)\u0002([\s\S]*?)\u0003/g, (_, href, label) => `<Link href="${attr(href)}" text="${attr(label.replace(/&#123;/g, '{').replace(/&#125;/g, '}'))}" />`)
		.trim();
}

const blocks = [];
const blockRe = /<(p|h[1-4]|ul|ol|figure|blockquote|pre)\b[^>]*>([\s\S]*?)<\/\1>|<hr\s*\/?>/g;
for (const m of html.matchAll(blockRe)) {
	const [, tag, body = ''] = m;
	if (!tag) blocks.push('---');
	else if (tag === 'p') {
		if (body.trim()) blocks.push(text(body));
	} else if (/^h\d$/.test(tag)) blocks.push(`${tag === 'h4' ? '###' : '##'} ${text(body)}`);
	else if (tag === 'ul' || tag === 'ol') {
		const items = [...body.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((li, i) => `${tag === 'ol' ? `${i + 1}.` : '-'} ${text(li[1])}`);
		blocks.push(items.join('\n'));
	} else if (tag === 'blockquote') blocks.push(text(body.replace(/<\/?p>/g, '')).replace(/^/gm, '> '));
	else if (tag === 'pre') blocks.push('```\n' + decode(body.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '')) + '\n```');
	else if (tag === 'figure') {
		const img = body.match(/<img [^>]*src="([^"]+)"[^>]*>/);
		if (!img) continue;
		const caption = body.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1];
		const captionText = caption ? decode(inline(caption)).replace(/[\u0001-\u0005]/g, '') : '';
		const alt = captionText || decode(img[0].match(/alt="([^"]*)"/)?.[1] ?? '');
		const local = await saveImage(img[1], alt);
		blocks.push(`<figure>\n  <img src="${local}" alt="${attr(alt)}" />${captionText ? `\n  <figcaption>${safe(captionText)}</figcaption>` : ''}\n</figure>`);
	}
}
if (!images.length) throw new Error('No images found in the article');

const coverIndex = Math.min(Math.max(parseInt(values.cover, 10) || 1, 1), images.length) - 1;
// A hand-made static/<slug>/thumbnail.* wins over --cover.
const thumbnail = (await readdir(imageDir)).find((f) => /^thumbnail\./.test(f));
const cover = thumbnail ? { path: `/${slug}/${thumbnail}`, alt: '' } : images[coverIndex];
const description =
	values.description ??
	decode(html.match(/<p>([\s\S]*?)<\/p>/)?.[1].replace(/<[^>]+>/g, '') ?? title).slice(0, 160);

const page = `---
layout: mds
title: '${title.replace(/'/g, "''")}'
date: '${date}'
image: '${cover.path}'
${cover.alt ? `imageAlt: '${cover.alt.replace(/'/g, "''")}'\n` : ''}---

<script>
  import Link from "$lib/components/ui/Link.svelte"
</script>

${blocks.join('\n\n')}
`;
const pageDir = path.join(root, 'src/routes/writing', slug);
await mkdir(pageDir, { recursive: true });
await writeFile(path.join(pageDir, '+page.md'), page);

// ---- register in blogPosts.ts ----
const dataFile = path.join(root, 'src/lib/data/blogPosts.ts');
const data = await readFile(dataFile, 'utf8');
if (data.includes(`slug: "${slug}"`)) {
	// Already listed: keep the title/description (may be hand-edited) and refresh the image only.
	const entryImage = new RegExp(`(slug: "${slug}"[\\s\\S]*?image: )"[^"]*"`);
	await writeFile(dataFile, data.replace(entryImage, `$1"${cover.path}"`));
} else {
	const entry = `\t{
\t\tslug: "${slug}",
\t\ttitle: ${JSON.stringify(title)},
\t\tdescription: ${JSON.stringify(description)},
\t\tdate: "${date}",
\t\timage: "${cover.path}",
\t},
`;
	await writeFile(dataFile, data.replace('= [\n', `= [\n${entry}`));
}

console.log(`Imported "${title}" (${date}) with ${images.length} image(s) -> /writing/${slug}`);
