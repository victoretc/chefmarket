const { chromium, devices } = require("@playwright/test");
const path = require("node:path");
const fs = require("node:fs");
const OUT = path.join(__dirname, "..", "audit-mobile", "report-shots");

async function clean(page) {
	await page.evaluate(() => {
		for (const sel of [
			"#popmechanic-snippet",
			".popmechanic-js-clickable-overlay",
			".modal-upfront",
		]) {
			for (const el of document.querySelectorAll(sel)) el.remove();
		}
		document.body.style.overflow = "";
		document.documentElement.style.overflow = "";
	});
}

(async () => {
	const browser = await chromium.launch();
	const geo = { latitude: 55.7558, longitude: 37.6173 };

	const ctx = await browser.newContext({
		...devices["iPhone 13"],
		viewport: { width: 844, height: 390 },
		deviceScaleFactor: 2,
		isMobile: true,
		hasTouch: true,
		locale: "ru-RU",
		geolocation: geo,
		permissions: ["geolocation"],
	});
	const page = await ctx.newPage();
	await page.goto("https://www.chefmarket.ru/5dinners-original", {
		waitUntil: "domcontentloaded",
		timeout: 90000,
	});
	await page
		.waitForFunction(
			() => document.querySelectorAll(".dish__title").length > 3,
			null,
			{ timeout: 60000 },
		)
		.catch(() => {});
	await page.waitForTimeout(2500);
	await clean(page);
	const landscape = await page.evaluate(() => {
		const bars = Array.from(document.querySelectorAll("body *"))
			.filter((el) => {
				const cs = getComputedStyle(el);
				const r = el.getBoundingClientRect();
				return (
					cs.position === "fixed" &&
					r.height > 20 &&
					r.width > 200 &&
					cs.display !== "none"
				);
			})
			.map((el) => {
				const r = el.getBoundingClientRect();
				return {
					cls: String(el.className).slice(0, 50),
					top: Math.round(r.top),
					h: Math.round(r.height),
				};
			});
		const top = bars.filter((b) => b.top < 200).reduce((s, b) => s + b.h, 0);
		const bot = bars.filter((b) => b.top > 200).reduce((s, b) => s + b.h, 0);
		return {
			bars,
			top,
			bot,
			vh: innerHeight,
			vw: innerWidth,
			free: innerHeight - top - bot,
			pct: Math.round(((top + bot) / innerHeight) * 100),
		};
	});
	await page.screenshot({ path: path.join(OUT, "landscape.png") });
	await page.evaluate(() => scrollTo(0, 500));
	await page.waitForTimeout(800);
	await page.screenshot({ path: path.join(OUT, "landscape-scroll.png") });
	await ctx.close();

	const ctx2 = await browser.newContext({
		...devices["iPhone 13"],
		locale: "ru-RU",
		geolocation: geo,
		permissions: ["geolocation"],
	});
	const p2 = await ctx2.newPage();
	await p2.goto("https://www.chefmarket.ru/5dinners-original", {
		waitUntil: "domcontentloaded",
		timeout: 90000,
	});
	await p2
		.waitForFunction(
			() => document.querySelectorAll(".dish__title").length > 3,
			null,
			{ timeout: 60000 },
		)
		.catch(() => {});
	await p2.waitForTimeout(2500);
	await clean(p2);
	await p2.evaluate(() => scrollTo(0, 1200));
	await p2.waitForTimeout(600);

	const btn = p2.locator(".bot-fixed .btn-empty").first();
	await btn
		.click({ force: true })
		.catch((e) => console.log("click err", e.message.slice(0, 120)));
	await p2.waitForTimeout(2000);
	const modal = await p2.evaluate(() => {
		const els = Array.from(
			document.querySelectorAll(".modal, [class*=modal], [role=dialog]"),
		).filter((el) => {
			const r = el.getBoundingClientRect();
			return (
				r.width > 100 &&
				r.height > 100 &&
				getComputedStyle(el).display !== "none" &&
				getComputedStyle(el).visibility !== "hidden"
			);
		});
		return els.map((el) => {
			const r = el.getBoundingClientRect();
			return {
				cls: String(el.className).slice(0, 60),
				rect: [
					Math.round(r.x),
					Math.round(r.y),
					Math.round(r.width),
					Math.round(r.height),
				],
				scrollH: el.scrollHeight,
				clientH: el.clientHeight,
				scrollW: el.scrollWidth,
				clientW: el.clientWidth,
			};
		});
	});
	await p2.screenshot({ path: path.join(OUT, "modal-composition.png") });

	await p2.keyboard.press("Escape");
	await p2.waitForTimeout(800);
	await clean(p2);

	fs.writeFileSync(
		path.join(OUT, "extra.json"),
		JSON.stringify({ landscape, modal }, null, 2),
	);
	console.log(JSON.stringify({ landscape, modal }, null, 2));
	await browser.close();
})();
