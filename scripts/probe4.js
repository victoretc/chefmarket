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

	const res = await page.evaluate(() => {
		const ctrl = document.querySelector(".menu-select .button-controller");
		const kids = Array.from(ctrl.querySelectorAll("*")).map((el) => {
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
				bg: cs.backgroundImage,
				radius: cs.borderRadius,
				html: el.outerHTML.slice(0, 500),
			};
		});
		const bar = document.querySelector(".menu-select");
		return {
			ctrlHTML: ctrl.outerHTML.slice(0, 3000),
			kids,
			bar: bar.outerHTML.slice(0, 1500),
		};
	});

	const cards = await page.evaluate(() => {
		return Array.from(document.querySelectorAll(".dish-preview"))
			.slice(0, 10)
			.map((c) => {
				const img = c.querySelector("img");
				const imgWrap = c.querySelector(".image");
				const title = c.querySelector(".dish-name, [class*=name], h3, h4");
				const ir = img.getBoundingClientRect();
				const wr = imgWrap?.getBoundingClientRect();
				const cs = getComputedStyle(img);
				const label = Array.from(c.querySelectorAll("*")).find((e) =>
					e.classList.contains("cooking-day__text"),
				);
				const lr = label?.getBoundingClientRect();
				const tagRow = c.querySelector("[class*=tag]");
				const tr = tagRow?.getBoundingClientRect();
				return {
					id: c.id,
					card: [
						Math.round(c.getBoundingClientRect().top + scrollY),
						Math.round(c.getBoundingClientRect().height),
					],
					img: [
						Math.round(ir.top + scrollY),
						Math.round(ir.height),
						Math.round(ir.width),
					],
					wrap: wr && [Math.round(wr.top + scrollY), Math.round(wr.height)],
					imgFit: cs.objectFit,
					label: lr && [Math.round(lr.top + scrollY), Math.round(lr.height)],
					labelText: label?.textContent,
					labelAboveImgBottom: lr
						? Math.round(ir.bottom + scrollY - lr.top)
						: null,
					tags: tr && [
						Math.round(tr.top + scrollY),
						Math.round(tr.height),
						Math.round(tr.width),
					],
					cardHTMLClass: c.className,
				};
			});
	});

	fs.writeFileSync(
		path.join(OUT, "bar.json"),
		JSON.stringify({ res, cards }, null, 2),
	);
	console.log(JSON.stringify({ res, cards }, null, 2));
	await browser.close();
})();
