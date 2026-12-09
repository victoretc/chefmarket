const { chromium, devices } = require("@playwright/test");
const path = require("node:path");
const fs = require("node:fs");

const URL = "https://www.chefmarket.ru/5dinners-original";
const OUT = path.join(__dirname, "..", "audit-mobile", "probe");
fs.mkdirSync(OUT, { recursive: true });

(async () => {
	const browser = await chromium.launch();
	const ctx = await browser.newContext({
		...devices["iPhone 13"],
		locale: "ru-RU",
	});
	const page = await ctx.newPage();
	await page.goto(URL, { waitUntil: "domcontentloaded" });
	await page.waitForTimeout(3500);

	const pts = {};
	for (const [x, y] of [
		[325, 30],
		[345, 30],
		[365, 30],
		[200, 30],
	]) {
		pts[`${x},${y}`] = await page.evaluate(
			([x, y]) => {
				const el = document.elementFromPoint(x, y);
				if (!el) return null;
				const r = el.getBoundingClientRect();
				return {
					tag: el.tagName,
					cls: el.className,
					html: el.outerHTML.slice(0, 300),
					rect: [r.x, r.y, r.width, r.height],
				};
			},
			[x, y],
		);
	}

	const cardSel = await page.evaluate(() => {
		const img = document.querySelector(
			"img[src*='dish'], .dish, [class*=dish] img",
		);
		const el = img?.closest("div");
		let cur = img;
		const chain = [];
		while (cur && chain.length < 8) {
			chain.push({ tag: cur.tagName, cls: cur.className, id: cur.id });
			cur = cur.parentElement;
		}
		return { img: img?.outerHTML.slice(0, 200), chain };
	});

	await page.screenshot({ path: path.join(OUT, "top.png") });
	fs.writeFileSync(
		path.join(OUT, "probe2.json"),
		JSON.stringify({ pts, cardSel }, null, 2),
	);
	console.log(JSON.stringify({ pts, cardSel }, null, 2));
	await browser.close();
})();
