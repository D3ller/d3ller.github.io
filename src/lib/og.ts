import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import sharp from 'sharp';
import checker from '../assets/checker.svg?raw';
import { pixelText, type PixelArt } from './pixel-art';

const require = createRequire(import.meta.url);
const font = (file: string) => readFileSync(require.resolve(`@fontsource/inter/files/${file}`));

const WIDTH = 1200;
const HEIGHT = 630;

// Same values as the theme in global.css, which satori cannot read.
const HOT = '#ff1f98';
const HALO = '#fcb4d8';
const ECHO = '#fbd3e7';
const SHADOW = '0 14px 28px rgba(70, 20, 45, 0.3)';

type Style = Record<string, string | number>;
type Node = { type: string; props: Record<string, unknown> };

const box = (style: Style, children?: Node | Node[] | string): Node => ({
	type: 'div',
	props: { style: { display: 'flex', ...style }, children },
});

const svgImage = (svg: string, width: number, height: number, style: Style = {}): Node => ({
	type: 'img',
	props: { src: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, width, height, style: { flexShrink: 0, ...style } },
});

/** Pixel art blown up to `px` screen pixels per grid pixel. */
function pixels(art: PixelArt, px: [number, number], style?: Style) {
	const w = Math.round(art.width * px[0]);
	const h = Math.round(art.height * px[1]);
	const layer = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
	return svgImage(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${art.width} ${art.height}" preserveAspectRatio="none" shape-rendering="crispEdges">${
			layer(art.echo, ECHO) + layer(art.halo, HALO) + layer(art.core, HOT)
		}</svg>`,
		w,
		h,
		style,
	);
}

// From the darkest tone of the profile picture to the lightest: up to which grey, and the RGB it becomes.
const TONES: [number, number[]][] = [
	[64, [255, 31, 152]],
	[128, [254, 106, 184]],
	[205, [252, 180, 216]],
	[256, [255, 255, 255]],
];

/** The profile picture in the colors of the lettering, `grid` pixels wide, on a tilted card. */
async function portrait(size: number, grid: number) {
	const greys = await sharp('src/assets/profile-picture.jpeg').resize(grid, grid).greyscale().raw().toBuffer();
	const rgb = Buffer.from([...greys].flatMap((grey) => TONES.find(([max]) => grey < max)![1]));
	const png = await sharp(rgb, { raw: { width: grid, height: grid, channels: 3 } })
		.resize(size, size, { kernel: 'nearest' })
		.png()
		.toBuffer();
	return box({ flexShrink: 0, padding: 10, background: '#fff', boxShadow: SHADOW, transform: 'rotate(-3deg)' }, [
		{ type: 'img', props: { src: `data:image/png;base64,${png.toString('base64')}`, width: size, height: size } },
	]);
}

/** Lays `children` out in a row over the checkerboard. */
async function toPng(layout: Style, children: Node[]) {
	const tile = HEIGHT + 40;
	const root = box({ position: 'relative', width: '100%', height: '100%', fontFamily: 'Inter' }, [
		...[0, tile].map((left) => svgImage(checker, tile, tile, { position: 'absolute', left, top: 0 })),
		// Positioned too: satori paints positioned elements last, the checker would cover it.
		box({ position: 'absolute', top: 0, left: 0, width: WIDTH, height: HEIGHT, boxSizing: 'border-box', alignItems: 'center', ...layout }, children),
	]);
	const svg = await satori(root as any, {
		width: WIDTH,
		height: HEIGHT,
		fonts: [{ name: 'Inter', data: font('inter-latin-400-normal.woff'), weight: 400, style: 'normal' }],
	});
	return new Response(new Uint8Array(new Resvg(svg).render().asPng()), {
		headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' },
	});
}

/** The preview every page shares: the profile picture next to the name. */
export async function homeOg() {
	const name = await pixelText('d3ller', { size: 24, skew: 8, halo: 3 });
	return toPng({ justifyContent: 'center', gap: 64 }, [
		await portrait(360, 90),
		pixels(name, [6, 12]),
	]);
}
