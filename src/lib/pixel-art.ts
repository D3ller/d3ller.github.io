import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';

const require = createRequire(import.meta.url);
const font = (file: string) => readFileSync(require.resolve(`@fontsource/${file}`));

const FACES = {
	sans: { file: 'arimo/files/arimo-latin-400-normal.woff', weight: 400 },
	hand: { file: 'patrick-hand/files/patrick-hand-latin-400-normal.woff', weight: 400 },
	gothic: { file: 'grenze-gotisch/files/grenze-gotisch-latin-300-normal.woff', weight: 300 },
	bubble: { file: 'chewy/files/chewy-latin-400-normal.woff', weight: 400 },
} as const;

export type Face = keyof typeof FACES;

export interface PixelTextOptions {
	face?: Face;
	/** Font size in pixels of the low-res grid, before it is blown up. */
	size?: number;
	/** Degrees, positive leans right. */
	skew?: number;
	/** Halo thickness, in grid pixels. */
	halo?: number;
}

interface Bitmap {
	w: number;
	h: number;
	on: Uint8Array;
}

/** One row-run per rect, merged into a single path. */
function toPath({ w, h, on }: Bitmap) {
	let d = '';
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			if (!on[y * w + x]) continue;
			const start = x;
			while (x < w && on[y * w + x]) x++;
			d += `M${start} ${y}h${x - start}v1h${start - x}z`;
		}
	}
	return d;
}

function dilate(src: Bitmap, rx: number, ry: number, dx = 0, dy = 0): Bitmap {
	const on = new Uint8Array(src.on.length);
	for (let y = 0; y < src.h; y++) {
		for (let x = 0; x < src.w; x++) {
			if (!src.on[y * src.w + x]) continue;
			for (let j = -ry; j <= ry; j++) {
				for (let i = -rx; i <= rx; i++) {
					if ((i / (rx + 0.5)) ** 2 + (j / (ry + 0.5)) ** 2 > 1) continue;
					const px = x + i + dx;
					const py = y + j + dy;
					if (px >= 0 && px < src.w && py >= 0 && py < src.h) on[py * src.w + px] = 1;
				}
			}
		}
	}
	return { ...src, on };
}

/** Draws SVG markup on a tiny grid with no anti-aliasing: the shape, its halo and the halo's softer echo. */
function rasterize(markup: string, boxW: number, boxH: number, halo: number) {
	const rgba = new Resvg(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${boxW}" height="${boxH}">${markup}</svg>`,
	).render().pixels;
	const lit = (x: number, y: number) => rgba[(y * boxW + x) * 4 + 3] >= 110;

	let [minX, minY, maxX, maxY] = [boxW, boxH, 0, 0];
	for (let y = 0; y < boxH; y++) {
		for (let x = 0; x < boxW; x++) {
			if (!lit(x, y)) continue;
			minX = Math.min(minX, x);
			maxX = Math.max(maxX, x);
			minY = Math.min(minY, y);
			maxY = Math.max(maxY, y);
		}
	}

	const pad = halo + 1;
	const w = maxX - minX + 1 + pad * 2;
	const h = maxY - minY + 1 + pad * 2;
	const core: Bitmap = { w, h, on: new Uint8Array(w * h) };
	for (let y = minY; y <= maxY; y++) {
		for (let x = minX; x <= maxX; x++) {
			if (lit(x, y)) core.on[(y - minY + pad) * w + x - minX + pad] = 1;
		}
	}

	const ry = Math.max(1, halo - 1);
	return {
		width: w,
		height: h,
		core: toPath(core),
		halo: toPath(dilate(core, halo, ry)),
		echo: toPath(dilate(core, halo, ry, -1, 1)),
	};
}

export type PixelArt = ReturnType<typeof rasterize>;

export async function pixelText(text: string, { face = 'sans', size = 22, skew = 0, halo = 2 }: PixelTextOptions = {}) {
	const { file, weight } = FACES[face];
	const boxW = Math.ceil(text.length * size * 1.1) + size * 2;
	const boxH = size * 3;
	const svg = await satori(
		{ type: 'div', props: { style: { display: 'flex', padding: size, fontFamily: face, fontSize: size, lineHeight: 1, whiteSpace: 'pre' }, children: text } } as any,
		{ width: boxW, height: boxH, fonts: [{ name: face, data: font(file), weight, style: 'normal' }] },
	);
	const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
	const lean = `translate(0 ${size * 2}) skewX(${-skew}) translate(0 ${-size * 2})`;
	return rasterize(`<g transform="${lean}">${inner}</g>`, boxW, boxH, halo);
}

const { icons } = require('@iconify-json/mingcute/icons.json') as { icons: Record<string, { body: string }> };

/** A MingCute icon (24x24 artwork), `size` grid pixels wide. */
export function pixelIcon(name: string, size: number, halo = 1) {
	const icon = icons[name];
	if (!icon) throw new Error(`Unknown MingCute icon: ${name}`);
	return rasterize(`<g transform="scale(${size / 24})" color="#000">${icon.body}</g>`, size, size, halo);
}
