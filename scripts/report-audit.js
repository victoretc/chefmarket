const { chromium, devices } = require("@playwright/test");
const path = require("node:path");
const fs = require("node:fs");

const URL = "https://www.chefmarket.ru/5dinners-original";
const OUT = path.join(__dirname, "..", "audit-mobile");
const SHOTS = path.join(OUT, "report-shots");
fs.rmSync(SHOTS, { recursive: true, force: true });
fs.mkdirSync(SHOTS, { recursive: true });

const CSS_ANNOTATE = `
	.audit-bars-top { box-shadow: inset 0 0 0 3px #e53935 !important; }
	.audit-bars-bottom { box-shadow: inset 0 0 0 3px #f57c00 !important; }
	.audit-hit { box-shadow: inset 0 0 0 3px #d81b60 !important; background-color: rgba(216,27,96,.12) !important; }
	.audit-clip { box-shadow: inset 0 0 0 3px #1565c0 !important; }
`;

async function annotate(page, map) {
	await page.addStyleTag({ content: CSS_ANNOTATE });
	await page.evaluate((m) => {
		for (const [cls, sels] of Object.entries(m)) {
			for (const sel of sels) {
				for (const el of document.querySelectorAll(sel)) el.classList.add(cls);
			}
		}
	}, map);
}

async function clearAnnotate(page) {
	await page.evaluate(() => {
		for (const el of document.querySelectorAll(
			".audit-bars-top,.audit-bars-bottom,.audit-hit,.audit-clip",
		)) {
			el.classList.remove(
				"audit-bars-top",
				"audit-bars-bottom",
				"audit-hit",
				"audit-clip",
			);
		}
	});
}

async function prepare(page) {
	await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 90000 });
	await page
		.waitForFunction(
			() => document.querySelectorAll(".dish__title").length > 3,
			null,
			{ timeout: 60000 },
		)
		.catch(() => {});
	await page.waitForTimeout(2500);
	await page.keyboard.press("Escape");
	await page.mouse.click(2, 300);
	await page.waitForTimeout(800);
}

function metrics(page) {
	return page.evaluate(() => {
		const fixedEls = Array.from(document.querySelectorAll("body *")).filter(
			(el) => {
				const cs = getComputedStyle(el);
				const r = el.getBoundingClientRect();
				return (
					cs.position === "fixed" &&
					r.height > 20 &&
					r.width > 200 &&
					cs.display !== "none"
				);
			},
		);
		const bars = fixedEls.map((el) => {
			const r = el.getBoundingClientRect();
			return {
				cls: String(el.className).slice(0, 80),
				top: Math.round(r.top),
				bottom: Math.round(r.bottom),
				h: Math.round(r.height),
			};
		});
		const topH = bars.filter((b) => b.top === 0).reduce((s, b) => s + b.h, 0);
		const botH = bars
			.filter((b) => b.top > innerHeight / 2)
			.reduce((s, b) => s + b.h, 0);
		const tap = [];
		for (const el of document.querySelectorAll(
			"a,button,input,select,textarea,[role=button]",
		)) {
			const cs = getComputedStyle(el);
			if (
				cs.display === "none" ||
				cs.visibility === "hidden" ||
				Number(cs.opacity) === 0
			)
				continue;
			const r = el.getBoundingClientRect();
			if (r.width < 1 || r.height < 1) continue;
			if (r.width < 44 || r.height < 44) {
				tap.push({
					tag: el.tagName.toLowerCase(),
					cls: String(el.className).slice(0, 60),
					text: (
						el.innerText ||
						el.getAttribute("aria-label") ||
						el.getAttribute("alt") ||
						""
					)
						.trim()
						.replace(/\s+/g, " ")
						.slice(0, 40),
					w: Math.round(r.width),
					h: Math.round(r.height),
					x: Math.round(r.x),
					y: Math.round(r.y + scrollY),
				});
			}
		}
		const tags = Array.from(document.querySelectorAll(".dish-preview"))
			.map((c) => {
				const row = c.querySelector(".dish-tags");
				const card = c.querySelector(".image");
				if (!row || !card) return null;
				const rr = row.getBoundingClientRect();
				const cr = card.getBoundingClientRect();
				const rcs = getComputedStyle(row);
				return {
					containerW: Math.round(cr.width),
					rowW: Math.round(rr.width),
					scrollW: row.scrollWidth,
					overflow: rcs.overflowX,
					items: Array.from(row.querySelectorAll(".dish-tags-item")).map((i) =>
						i.innerText.trim(),
					),
					clipped: row.scrollWidth > Math.ceil(rr.width) + 2,
				};
			})
			.filter(Boolean);
		const navLabel = document.querySelector(".bottom-link__label");
		const titles = Array.from(document.querySelectorAll(".dish__title")).map(
			(el) => {
				const cs = getComputedStyle(el);
				return {
					h: Math.round(el.getBoundingClientRect().height),
					scrollH: el.scrollHeight,
					clamp: cs.webkitLineClamp,
					overflow: cs.overflow,
					fs: cs.fontSize,
				};
			},
		);
		const num = (v) => Math.round(v);
		return {
			vw: innerWidth,
			vh: innerHeight,
			bars,
			topH: num(topH),
			botH: num(botH),
			coverPct: num(((topH + botH) / innerHeight) * 100),
			tapCount: tap.length,
			taps: tap,
			tags,
			navLabel: navLabel && {
				fs: getComputedStyle(navLabel).fontSize,
				lh: getComputedStyle(navLabel).lineHeight,
			},
			titlesMax: titles.reduce((m, t) => Math.max(m, t.h), 0),
			titles,
			metaViewport: document.querySelector('meta[name="viewport"]')?.content,
			safeAreaCSS: (() => {
				const hits = [];
				for (const sheet of document.styleSheets) {
					let rules;
					try {
						rules = sheet.cssRules;
					} catch {
						continue;
					}
					for (const r of rules || [])
						if (/safe-area|viewport-fit/.test(r.cssText || "")) hits.push(1);
				}
				return hits.length;
			})(),
		};
	});
}

(async () => {
	const browser = await chromium.launch();
	const result = { url: URL, date: new Date().toISOString(), runs: [] };

	for (const vp of [
		{
			id: "iphone13",
			label: "iPhone 13 — 390×844",
			device: devices["iPhone 13"],
		},
		{
			id: "se320",
			label: "iPhone SE — 320×568",
			device: {
				...devices["iPhone SE"],
				viewport: { width: 320, height: 568 },
			},
		},
	]) {
		const ctx = await browser.newContext({
			...vp.device,
			locale: "ru-RU",
			geolocation: { latitude: 55.7558, longitude: 37.6173 },
			permissions: ["geolocation"],
		});
		const page = await ctx.newPage();
		await prepare(page);
		const m = await metrics(page);

		const shot = async (name) =>
			page.screenshot({ path: path.join(SHOTS, name) });

		await shot(`${vp.id}-top.png`);

		await page.evaluate(() => scrollTo(0, 700));
		await page.waitForTimeout(900);
		await annotate(page, {
			"audit-bars-top": [".top-fixed", ".nav-panel"],
			"audit-bars-bottom": [".bot-fixed", ".bottom-nav"],
		});
		await shot(`${vp.id}-bars.png`);
		await clearAnnotate(page);

		await page.evaluate(() =>
			scrollTo(0, document.documentElement.scrollHeight),
		);
		await page.waitForTimeout(1200);
		const maxScroll = await page.evaluate(() => scrollY);
		const bottom = await page.evaluate(() => {
			const footer = document.querySelector("footer");
			const fr = footer?.getBoundingClientRect();
			const fixed = Array.from(
				document.querySelectorAll(".bot-fixed, .bottom-nav"),
			).map((el) => {
				const r = el.getBoundingClientRect();
				return {
					cls: el.className,
					top: Math.round(r.top),
					bottom: Math.round(r.bottom),
				};
			});
			const links = Array.from(document.querySelectorAll("footer a"))
				.map((a) => {
					const r = a.getBoundingClientRect();
					if (!r.width) return null;
					const covered = fixed.some(
						(f) => r.top < f.bottom && r.bottom > f.top,
					);
					return {
						text: a.innerText.trim() || a.getAttribute("aria-label") || "",
						top: Math.round(r.top),
						bottom: Math.round(r.bottom),
						covered,
					};
				})
				.filter(Boolean);
			return {
				footer: fr && {
					top: Math.round(fr.top),
					bottom: Math.round(fr.bottom),
				},
				fixed,
				links,
				scrollY,
				max: document.documentElement.scrollHeight - innerHeight,
			};
		});
		await annotate(page, {
			"audit-hit": ["footer .footer-short__sitemap a"],
			"audit-bars-bottom": [".bot-fixed", ".bottom-nav"],
		});
		await shot(`${vp.id}-footer.png`);
		await clearAnnotate(page);

		const tapRects = await page.evaluate(() => {
			const out = [];
			for (const el of document.querySelectorAll("a,button")) {
				const cs = getComputedStyle(el);
				if (cs.display === "none" || cs.visibility === "hidden") continue;
				const r = el.getBoundingClientRect();
				if (r.width < 1 || r.height < 1) continue;
				if (
					(r.width < 44 || r.height < 44) &&
					r.top >= 0 &&
					r.bottom <= innerHeight
				)
					out.push({
						cls: String(el.className),
						text: (el.innerText || el.getAttribute("aria-label") || "")
							.trim()
							.slice(0, 30),
						w: Math.round(r.width),
						h: Math.round(r.height),
					});
			}
			return out;
		});
		await annotate(page, {
			"audit-hit": [
				"footer .social-button-round",
				"footer .footer-short__sitemap a",
				".bottom-link",
			],
		});
		await shot(`${vp.id}-taps-footer.png`);
		await clearAnnotate(page);

		await page.evaluate(() => scrollTo(0, 0));
		await page.waitForTimeout(900);
		await annotate(page, {
			"audit-hit": [".header-phone-text", ".burger-btn"],
		});
		await shot(`${vp.id}-taps-header.png`);
		await clearAnnotate(page);

		const nav = page.locator(".bottom-nav");
		await nav.screenshot({ path: path.join(SHOTS, `${vp.id}-nav.png`) });

		result.runs.push({
			id: vp.id,
			label: vp.label,
			metrics: m,
			bottom,
			tapRects,
			footerScrollY: maxScroll,
		});
		await ctx.close();
	}

	await browser.close();
	fs.writeFileSync(
		path.join(OUT, "report-data.json"),
		JSON.stringify(result, null, 2),
	);
	console.log(JSON.stringify(result, null, 2).slice(0, 2000));
})();
