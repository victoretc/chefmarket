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
	await page.waitForTimeout(4000);

	const header = await page.evaluate(() => {
		const nav = document.querySelector(".nav-panel");
		const links = Array.from(
			nav.querySelectorAll(
				"a,button,img,svg,div[class*=cart],div[class*=basket]",
			),
		);
		return links
			.map((el) => {
				const r = el.getBoundingClientRect();
				if (!r.width) return null;
				const cs = getComputedStyle(el);
				return {
					tag: el.tagName,
					cls: el.className,
					href: el.getAttribute("href"),
					html: el.outerHTML.slice(0, 400),
					rect: [
						Math.round(r.x),
						Math.round(r.y),
						Math.round(r.width),
						Math.round(r.height),
					],
					bg: cs.backgroundColor,
					border: cs.border,
				};
			})
			.filter(Boolean);
	});

	const cards = await page.evaluate(() => {
		const cards = Array.from(
			document.querySelectorAll(".dish-card, [class*=card]"),
		).filter((c) => c.querySelector("img"));
		return cards.slice(0, 8).map((c) => {
			const img = c.querySelector("img");
			const label = Array.from(c.querySelectorAll("*")).find(
				(e) => /Готовить на/.test(e.textContent) && e.children.length === 0,
			);
			const ir = img.getBoundingClientRect();
			const lr = label?.getBoundingClientRect();
			return {
				cls: c.className,
				card: [
					Math.round(c.getBoundingClientRect().x),
					Math.round(c.getBoundingClientRect().y + scrollY),
					Math.round(c.getBoundingClientRect().width),
					Math.round(c.getBoundingClientRect().height),
				],
				img: [
					Math.round(ir.x),
					Math.round(ir.y + scrollY),
					Math.round(ir.width),
					Math.round(ir.height),
				],
				imgStyle: {
					objectFit: getComputedStyle(img).objectFit,
					h: getComputedStyle(img).height,
					w: getComputedStyle(img).width,
					pos: getComputedStyle(img).position,
				},
				label: lr
					? [
							Math.round(lr.x),
							Math.round(lr.y + scrollY),
							Math.round(lr.width),
							Math.round(lr.height),
						]
					: null,
				labelText: label?.textContent.trim(),
				imgBottom: Math.round(ir.bottom + scrollY),
				labelTop: lr ? Math.round(lr.top + scrollY) : null,
				labelOverlapsImage: lr ? lr.top < ir.bottom - 1 : null,
			};
		});
	});

	const maxScroll = await page.evaluate(
		() => document.documentElement.scrollHeight - innerHeight,
	);
	await page.evaluate((y) => scrollTo(0, y), maxScroll);
	await page.waitForTimeout(1200);
	const bottomCover = await page.evaluate(() => {
		const fixed = Array.from(document.querySelectorAll("body *"))
			.filter((el) => {
				const cs = getComputedStyle(el);
				return (
					cs.position === "fixed" && el.getBoundingClientRect().height > 20
				);
			})
			.map((el) => {
				const r = el.getBoundingClientRect();
				return {
					cls: el.className,
					rect: [
						Math.round(r.x),
						Math.round(r.y),
						Math.round(r.width),
						Math.round(r.height),
					],
				};
			});
		const footer = document.querySelector("footer");
		const footerRect = footer ? footer.getBoundingClientRect() : null;
		const links = Array.from(document.querySelectorAll("footer a")).map((a) => {
			const r = a.getBoundingClientRect();
			const covered = fixed.some(
				(f) => r.top < f.rect[1] + f.rect[3] && r.bottom > f.rect[1],
			);
			return {
				text: a.textContent.trim(),
				rect: [
					Math.round(r.x),
					Math.round(r.y),
					Math.round(r.width),
					Math.round(r.height),
				],
				covered,
			};
		});
		return {
			scrollY,
			maxScroll: document.documentElement.scrollHeight - innerHeight,
			fixed,
			footer: footerRect && [
				Math.round(footerRect.top),
				Math.round(footerRect.bottom),
			],
			links,
			bodyPadBottom: getComputedStyle(document.body).paddingBottom,
		};
	});

	const shot = path.join(OUT, "bottom.png");
	await page.screenshot({ path: shot });

	console.log(JSON.stringify({ header, cards, bottomCover }, null, 2));
	await browser.close();
})();
