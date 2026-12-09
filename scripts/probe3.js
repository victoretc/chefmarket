const { chromium, devices } = require("@playwright/test");
const path = require("node:path");
const fs = require("node:fs");
const OUT = path.join(__dirname, "..", "audit-mobile", "probe");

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
	await page.waitForTimeout(3500);
	await page.evaluate(() => scrollTo(0, 900));
	await page.waitForTimeout(1200);

	const info = await page.evaluate(() => {
		const out = [];
		for (const [x, y] of [
			[330, 30],
			[345, 30],
			[365, 30],
			[300, 30],
			[30, 30],
		]) {
			let el = document.elementFromPoint(x, y);
			const chain = [];
			while (el && chain.length < 5) {
				const r = el.getBoundingClientRect();
				chain.push({
					tag: el.tagName,
					cls: el.className,
					rect: [
						Math.round(r.x),
						Math.round(r.y),
						Math.round(r.width),
						Math.round(r.height),
					],
					html: el.outerHTML.slice(0, 250),
				});
				el = el.parentElement;
			}
			out.push({ pt: [x, y], chain });
		}
		const greens = [];
		for (const el of document.querySelectorAll("body *")) {
			const cs = getComputedStyle(el);
			const r = el.getBoundingClientRect();
			if (
				r.top < 60 &&
				r.height > 10 &&
				r.height < 60 &&
				(/rgb\(89, 185, 88\)|59, 185|185, 88/.test(
					cs.borderColor + cs.color + cs.backgroundColor,
				) ||
					cs.borderColor.includes("89, 185"))
			) {
				greens.push({
					tag: el.tagName,
					cls: el.className,
					rect: [
						Math.round(r.x),
						Math.round(r.y),
						Math.round(r.width),
						Math.round(r.height),
					],
					border: cs.border,
					color: cs.color,
					bg: cs.backgroundColor,
					html: el.outerHTML.slice(0, 300),
				});
			}
		}
		return { out, greens };
	});
	await page.screenshot({ path: path.join(OUT, "sticky.png") });
	fs.writeFileSync(
		path.join(OUT, "sticky.json"),
		JSON.stringify(info, null, 2),
	);
	console.log(JSON.stringify(info, null, 2));
	await browser.close();
})();
