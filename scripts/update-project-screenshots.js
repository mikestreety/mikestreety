// Takes a screenshot of each project's website into
// build/img/projects/screenshots/<project>.jpg, to be committed. The
// projectScreenshot shortcode (app/filters/screenshot.js) uses these before
// falling back to the 11ty screenshot service.
//
// Usage: npm run projects:screenshots [-- steeplejack mayfly ...]
//
// With no arguments every project is captured. Projects with `noScreenshot`
// or their own `screenshot` image in their front matter are skipped.
//
// Needs a Playwright browser (npx playwright install chromium), or set
// CHROMIUM_PATH to the path of an existing Chrome/Chromium binary.

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { chromium } = require('playwright');

const PROJECTS_DIR = path.join(__dirname, '..', 'app', 'content', 'projects');
const IMAGE_DIR = path.join(__dirname, '..', 'build', 'img', 'projects', 'screenshots');

// Matches the 11ty screenshot service's "opengraph" size, captured at 2x
const VIEWPORT = { width: 1200, height: 630 };

function getProjects(only) {
	return fs.readdirSync(PROJECTS_DIR)
		.filter(file => file.endsWith('.md'))
		.map(file => {
			const contents = fs.readFileSync(path.join(PROJECTS_DIR, file), 'utf8');
			const frontMatter = contents.match(/^---\r?\n([\s\S]*?)\r?\n---/);
			return {
				slug: path.basename(file, '.md'),
				...(frontMatter ? yaml.load(frontMatter[1]) : {}),
			};
		})
		.filter(project => !only.length || only.includes(project.slug));
}

async function capture(browser, project) {
	const page = await browser.newPage({
		viewport: VIEWPORT,
		deviceScaleFactor: 2,
		colorScheme: 'light',
		reducedMotion: 'reduce',
	});

	try {
		await page.goto(project.link, { waitUntil: 'load', timeout: 30000 });
		// Give fonts, images and anything loaded by JavaScript a chance to settle
		await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
		await page.evaluate(() => document.fonts.ready);
		await page.waitForTimeout(1000);

		const file = path.join(IMAGE_DIR, `${project.slug}.jpg`);
		await page.screenshot({ path: file, type: 'jpeg', quality: 85 });
		console.log(`✔ ${project.slug} (${project.link})`);
		return true;
	} catch (e) {
		console.warn(`✘ ${project.slug} (${project.link}): ${e.message.split('\n')[0]}`);
		return false;
	} finally {
		await page.close();
	}
}

(async () => {
	const only = process.argv.slice(2);
	const projects = getProjects(only);

	const unknown = only.filter(slug => !projects.some(project => project.slug === slug));
	if (unknown.length) {
		console.warn(`Unknown project(s): ${unknown.join(', ')}`);
	}

	const toCapture = projects.filter(project => {
		if (!project.link || project.noScreenshot || project.screenshot) {
			console.log(`- ${project.slug} skipped (${!project.link ? 'no link' : project.noScreenshot ? 'noScreenshot' : 'has its own screenshot'})`);
			return false;
		}
		return true;
	});

	if (!toCapture.length) {
		return;
	}

	fs.mkdirSync(IMAGE_DIR, { recursive: true });

	const browser = await chromium.launch({
		executablePath: process.env.CHROMIUM_PATH || undefined,
	});
	let failed = 0;

	try {
		for (const project of toCapture) {
			if (!await capture(browser, project)) {
				failed++;
			}
		}
	} finally {
		await browser.close();
	}

	if (failed) {
		process.exitCode = 1;
	}
})();
