const { chromium, devices } = require("@playwright/test");
const path = require("node:path");
const fs = require("node:fs");
const OUT = path.join(__dirname, "..", "audit-mobile", "states");
fs.mkdirSync(OUT, { recursive: true });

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

	const titles = await page.evaluate(() =>
		Array.from(document.querySelectorAll(".dish__title")).map((el) => {
			const cs = getComputedStyle(el);
			const r = el.getBoundingClientRect();
			return {
				h: Math.round(r.height),
				scrollH: el.scrollHeight,
				clamp: cs.webkitLineClamp,
				overflow: cs.overflow,
				fs: cs.fontSize,
				lh: cs.lineHeight,
				text: el.textContent.trim().slice(0, 60),
			};
		}),
	);

	const safe = await page.evaluate(() => {
		const hits = [];
		for (const sheet of document.styleSheets) {
			let rules;
			try {
				rules = sheet.cssRules;
			} catch {
				continue;
			}
			if (!rules) continue;
			for (const rule of rules) {
				const t = rule.cssText || "";
				if (t.includes("safe-area") || t.includes("viewport-fit"))
					hits.push(t.slice(0, 160));
			}
		}
		const meta = document.querySelector('meta[name="viewport"]')?.content;
		const nav = getComputedStyle(document.querySelector(".bottom-nav"));
		return {
			meta,
			hits: hits.slice(0, 10),
			navPad: nav.padding,
			navHeight: nav.height,
		};
	});

	await page.click("[data-cy=button-burger]");
	await page.waitForTimeout(1200);
	await page.screenshot({ path: path.join(OUT, "menu-open.png") });
	const menu = await page.evaluate(() => {
		const el = document.querySelector(
			".burger-menu, [class*=drawer], [class*=sidebar]",
		);
		return el
			? {
					cls: el.className,
					rect: (() => {
						const r = el.getBoundingClientRect();
						return [
							Math.round(r.x),
							Math.round(r.y),
							Math.round(r.width),
							Math.round(r.height),
						];
					})(),
					scrollW: el.scrollWidth,
					clientW: el.clientWidth,
					scrollH: el.scrollHeight,
					clientH: el.clientHeight,
				}
			: null;
	});
	await page.keyboard.press("Escape");
	await page.waitForTimeout(600);

	await page.evaluate(() => scrollTo(0, 700));
	await page.waitForTimeout(800);
	await page.click("text=Изменить состав");
	await page.waitForTimeout(1500);
	await page.screenshot({ path: path.join(OUT, "edit-composition.png") });

	await page.keyboard.press("Escape");
	await page.waitForTimeout(500);
	await page.evaluate(() => scrollTo(0, 0));
	await page.waitForTimeout(500);
	const infoBtn = page
		.locator(".bot-fixed [class*=info], .bot-fixed button")
		.last();
	await infoBtn.click().catch((e) => console.log("info click fail", e.message));
	await page.waitForTimeout(1500);
	await page.screenshot({ path: path.join(OUT, "info.png") });

	fs.writeFileSync(
		path.join(OUT, "states.json"),
		JSON.stringify({ titles, safe, menu }, null, 2),
	);
	console.log(JSON.stringify({ titles, safe, menu }, null, 2));
	await browser.close();
})();
