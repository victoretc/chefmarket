const { chromium, devices } = require("@playwright/test");
const path = require("node:path");
const fs = require("node:fs");
const OUT = path.join(__dirname, "..", "audit-mobile", "states");

(async () => {
	const browser = await chromium.launch();
	const ctx = await browser.newContext({
		...devices["iPhone 13"],
		locale: "ru-RU",
	});
	const page = await ctx.newPage();
	await page.goto("https://www.chefmarket.ru/5dinners-original", {
		waitUntil: "domcontentloaded",
	});
	await page.waitForTimeout(4000);

	const data = await page.evaluate(() => {
		const titles = Array.from(document.querySelectorAll(".dish__title")).map(
			(el) => {
				const cs = getComputedStyle(el);
				const r = el.getBoundingClientRect();
				return {
					h: Math.round(r.height),
					scrollH: el.scrollHeight,
					clamp: cs.webkitLineClamp,
					overflow: cs.overflow,
					fs: cs.fontSize,
					text: el.textContent.trim().slice(0, 50),
				};
			},
		);
		const safeHits = [];
		for (const sheet of document.styleSheets) {
			let rules;
			try {
				rules = sheet.cssRules;
			} catch {
				continue;
			}
			const walk = (list) => {
				for (const rule of list) {
					const t = rule.cssText || "";
					if (/safe-area|viewport-fit/.test(t)) safeHits.push(t.slice(0, 200));
					if (rule.cssRules) walk(rule.cssRules);
				}
			};
			if (rules) walk(rules);
		}
		const overlays = Array.from(
			document.querySelectorAll(
				".modal-upfront, .popmechanic-js-clickable-overlay, [class*=overlay]",
			),
		).map((el) => {
			const r = el.getBoundingClientRect();
			const cs = getComputedStyle(el);
			return {
				cls: el.className,
				rect: [
					Math.round(r.x),
					Math.round(r.y),
					Math.round(r.width),
					Math.round(r.height),
				],
				pos: cs.position,
				z: cs.zIndex,
				pe: cs.pointerEvents,
				visible: cs.display !== "none" && cs.visibility !== "hidden",
			};
		});
		return {
			metaViewport: document.querySelector('meta[name="viewport"]')?.content,
			safeHits: Array.from(new Set(safeHits)).slice(0, 8),
			titles,
			overlays,
			htmlFS: getComputedStyle(document.documentElement).fontSize,
		};
	});

	const bar = await page.evaluate(() => {
		const pick = (sel) => {
			const el = document.querySelector(sel);
			if (!el) return null;
			const r = el.getBoundingClientRect();
			const cs = getComputedStyle(el);
			return {
				rect: [Math.round(r.top), Math.round(r.height)],
				fs: cs.fontSize,
				pad: cs.padding,
			};
		};
		return {
			navLabelFS:
				document.querySelector(".bottom-link__label") &&
				getComputedStyle(document.querySelector(".bottom-link__label"))
					.fontSize,
			navLabelLH:
				document.querySelector(".bottom-link__label") &&
				getComputedStyle(document.querySelector(".bottom-link__label"))
					.lineHeight,
			bottomNav: pick(".bottom-nav"),
			topFixed: pick(".top-fixed"),
			botFixed: pick(".bot-fixed"),
			total: (() => {
				const t =
					document.querySelector(".top-fixed")?.getBoundingClientRect()
						.height || 0;
				const b =
					document.querySelector(".bot-fixed")?.getBoundingClientRect()
						.height || 0;
				const n =
					document.querySelector(".bottom-nav")?.getBoundingClientRect()
						.height || 0;
				return {
					top: Math.round(t),
					bottom: Math.round(b + n),
					pct: Math.round(((t + b + n) / innerHeight) * 100),
				};
			})(),
			scrollBehavior: getComputedStyle(document.documentElement)
				.scrollPaddingTop,
		};
	});

	fs.writeFileSync(
		path.join(OUT, "data2.json"),
		JSON.stringify({ data, bar }, null, 2),
	);
	console.log(JSON.stringify({ data, bar }, null, 2));
	await browser.close();
})();
