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
	await page.waitForTimeout(3000);

	const views = await page.evaluate(() => {
		return Array.from(
			document.querySelectorAll(".switch-cards-view *, .switch-cards-view"),
		).map((el) => {
			const r = el.getBoundingClientRect();
			const cs = getComputedStyle(el);
			return {
				tag: el.tagName,
				cls: el.className,
				rect: [
					Math.round(r.x),
					Math.round(r.y),
					Math.round(r.width),
					Math.round(r.height),
				],
				border: cs.border,
				radius: cs.borderRadius,
				bgImg: cs.backgroundImage.slice(0, 120),
				bg: cs.backgroundColor,
				opacity: cs.opacity,
				html: el.outerHTML.slice(0, 400),
			};
		});
	});

	const tagRows = await page.evaluate(() => {
		return Array.from(document.querySelectorAll(".dish-preview")).map(
			(c, i) => {
				const row = c.querySelector(".dish-tags, .tags, [class*=tag]");
				const rr = row?.getBoundingClientRect();
				const title = c.querySelector(".dish-name, [class*=title]");
				const tr = title?.getBoundingClientRect();
				const tcs = title && getComputedStyle(title);
				const imgWrap = c.querySelector(".image");
				const ir = imgWrap?.getBoundingClientRect();
				return {
					i,
					tagRow: rr && {
						rect: [Math.round(rr.x), Math.round(rr.width)],
						scrollW: row.scrollWidth,
						clientW: row.clientWidth,
						count: row.querySelectorAll("*").length,
						overflow: getComputedStyle(row).overflowX,
					},
					title: tr && {
						h: Math.round(tr.height),
						scrollH: title.scrollHeight,
						clientH: title.clientHeight,
						clamp: tcs.webkitLineClamp,
						overflow: tcs.overflow,
						fs: tcs.fontSize,
						text: title.textContent.trim().slice(0, 80),
					},
					imgW: ir && Math.round(ir.width),
				};
			},
		);
	});

	fs.writeFileSync(
		path.join(OUT, "views.json"),
		JSON.stringify({ views, tagRows }, null, 2),
	);
	console.log(JSON.stringify({ views, tagRows }, null, 2));
	await browser.close();
})();
