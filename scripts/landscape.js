const { chromium, devices } = require("@playwright/test");
const path = require("node:path");
const fs = require("node:fs");
const OUT = path.join(__dirname, "..", "audit-mobile", "report-shots");

(async () => {
	const browser = await chromium.launch();
	const ctx = await browser.newContext({
		...devices["iPhone 13"],
		viewport: { width: 844, height: 390 },
		deviceScaleFactor: 2,
		isMobile: true,
		hasTouch: true,
		locale: "ru-RU",
		geolocation: { latitude: 55.7558, longitude: 37.6173 },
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

	const clean = () =>
		page.evaluate(() => {
			if (!document.body) return;
			for (const el of document.querySelectorAll(
				".modal.show, .modal-backdrop, #popmechanic-snippet, .popmechanic-js-clickable-overlay, .popmechanic-mobile",
			))
				el.remove();
			document.body.classList.remove("modal-open");
			document.body.style.overflow = "";
			document.documentElement.style.overflow = "";
		});
	await clean();
	await page.waitForTimeout(600);
	await clean();

	const m = await page.evaluate(() => {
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
					cls: String(el.className).slice(0, 40),
					top: Math.round(r.top),
					h: Math.round(r.height),
				};
			});
		const top = bars.filter((b) => b.top < 200).reduce((s, b) => s + b.h, 0);
		const bot = bars.filter((b) => b.top >= 200).reduce((s, b) => s + b.h, 0);
		return {
			bars,
			top,
			bot,
			vh: innerHeight,
			vw: innerWidth,
			free: innerHeight - top - bot,
			pct: Math.round(((top + bot) / innerHeight) * 100),
			scrollW: document.documentElement.scrollWidth,
		};
	});

	await page.screenshot({ path: path.join(OUT, "landscape-clean.png") });
	await page.evaluate(() => scrollTo(0, 600));
	await page.waitForTimeout(900);
	await page.screenshot({ path: path.join(OUT, "landscape-scroll-clean.png") });

	await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
	await page.waitForTimeout(900);
	const footer = await page.evaluate(() => {
		const f = document.querySelector("footer")?.getBoundingClientRect();
		const links = Array.from(document.querySelectorAll("footer a"))
			.map((a) => {
				const r = a.getBoundingClientRect();
				if (!r.width) return null;
				return {
					text: a.innerText.trim(),
					top: Math.round(r.top),
					bottom: Math.round(r.bottom),
				};
			})
			.filter(Boolean);
		return { footer: f && [Math.round(f.top), Math.round(f.bottom)], links };
	});
	await page.screenshot({ path: path.join(OUT, "landscape-footer.png") });

	fs.writeFileSync(
		path.join(OUT, "landscape.json"),
		JSON.stringify({ m, footer }, null, 2),
	);
	console.log(JSON.stringify({ m, footer }, null, 2));
	await browser.close();
})();
