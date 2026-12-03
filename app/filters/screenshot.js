// Renders a screenshot of a project's website, taken when the site is built.
//
// Screenshots committed to build/img/projects/screenshots/<project>.jpg (taken
// with `npm run projects:screenshots`) are used first. Otherwise they come
// from the 11ty screenshot service (so no browser is needed
// on Netlify) and are run through Eleventy Image. Both the fetched screenshot
// (.cache/eleventy-fetch) and the processed images (.cache/images) are kept
// between Netlify builds by netlify-plugin-cache, so each site is only
// re-captured once a week. The processed images are copied into the output
// folder by app/filters/images.js once the build has finished.
//
// When the screenshot service can't capture a site in time it still responds
// with a 200, but the body is an SVG of the 11ty logo. That fallback must not
// be cached (or shown), so the screenshot is fetched here, checked, and only
// the real image is handed to Eleventy Image.
//
// A project can set `screenshot: /assets/img/...` in its front matter to use
// its own image instead, or `noScreenshot: true` to skip it entirely.
const fs = require('fs');
const path = require('path');

const Fetch = require('@11ty/eleventy-fetch');

const CACHE_DIR = '.cache/images';
const URL_PATH = '/assets/img/processed/';
const SOURCE_DIR = 'build/img';
const SCREENSHOT_DIR = path.join(SOURCE_DIR, 'projects', 'screenshots');

module.exports = async function (link, title, override, size = 'large', slug = '') {
	if (!link && !override) {
		return '';
	}

	const { default: Image } = await import('@11ty/eleventy-img');

	try {
		const committed = slug && path.join(SCREENSHOT_DIR, `${slug}.jpg`);
		const source = override
			? path.join(SOURCE_DIR, override.replace(/^\/assets\/img\//, ''))
			: committed && fs.existsSync(committed)
				? committed
				: await fetchScreenshot(link);

		if (!source) {
			console.warn(`[projectScreenshot] The screenshot service could not capture ${title} (${link}), it will be retried on the next build`);
			return '';
		}

		const metadata = await Image(source, {
			formats: ['webp', 'jpeg'],
			widths: [600, 1200],
			outputDir: CACHE_DIR,
			urlPath: URL_PATH,
			filenameFormat: (id, src, width, format) => `screenshot-${id}-${width}.${format}`,
		});

		return Image.generateHTML(metadata, {
			alt: `Screenshot of ${title}`,
			class: 'project-screenshot',
			sizes: size === 'small' ? '(min-width: 50em) 45vw, 100vw' : '(min-width: 50em) 50em, 100vw',
			loading: 'lazy',
			decoding: 'async',
			'eleventy:ignore': '',
		});
	} catch (e) {
		console.warn(`[projectScreenshot] Could not get a screenshot for ${title} (${override || link}): ${e.message}`);
		return '';
	}
};

// Returns the screenshot as a Buffer, or null if the service sent back its
// fallback image (in which case the cached copy is removed so it is retried)
async function fetchScreenshot(link) {
	const url = `https://v1.screenshot.11ty.dev/${encodeURIComponent(link)}/opengraph/`;
	const asset = Fetch.Fetch(url, {
		duration: '1w',
		type: 'buffer',
		directory: '.cache/eleventy-fetch',
	});

	const buffer = await asset.queue();

	if (isSvg(buffer)) {
		await asset.destroy();
		return null;
	}

	return buffer;
}

function isSvg(buffer) {
	const start = buffer.subarray(0, 256).toString('utf8').trimStart().toLowerCase();
	return start.startsWith('<svg') || start.startsWith('<?xml');
}
