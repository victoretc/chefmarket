const { chromium, devices } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

const URL = "https://www.chefmarket.ru/5dinners-original";
const OUT = path.join(__dirname, "..", "audit-mobile");
const SHOTS = path.join(OUT, "shots");

const viewports = [
	{ id: "iphone13", label: "iPhone 13 — 390×844", ...devices["iPhone 13"] },
	{
		id: "android360",
		label: "Android small — 360×800",
		viewport: { width: 360, height: 800 },
		deviceScaleFactor: 2.67,
		isMobile: true,
		hasTouch: true,
		userAgent: devices["Pixel 5"].userAgent,
	},
];

function serializeFn() {
	window.__cssPath = (el) => {
		if (!el || el.nodeType !== 1) return "";
		if (el.id) return `#${el.id}`;
		const parts = [];
		let cur = el;
		while (cur && cur.nodeType === 1 && parts.length < 4) {
			let part = cur.tagName.toLowerCase();
			const cls = (typeof cur.className === "string" ? cur.className : "")
				.trim()
				.split(/\s+/)
				.filter(Boolean)
				.slice(0, 2);
			if (cls.length) part += "." + cls.join(".");
			const parent = cur.parentElement;
			if (parent) {
				const idx = Array.from(parent.children)
					.filter((c) => c.tagName === cur.tagName)
					.indexOf(cur);
				part += `:nth-of-type(${idx + 1})`;
			}
			parts.unshift(part);
			cur = cur.parentElement;
		}
		return parts.join(" > ");
	};

	window.__describe = (el) => {
		const r = el.getBoundingClientRect();
		const cs = getComputedStyle(el);
		return {
			selector: window.__cssPath(el),
			tag: el.tagName.toLowerCase(),
			text: (
				el.innerText ||
				el.value ||
				el.alt ||
				el.getAttribute("aria-label") ||
				""
			)
				.trim()
				.replace(/\s+/g, " ")
				.slice(0, 120),
			rect: {
				x: Math.round(r.x),
				y: Math.round(r.y + window.scrollY),
				w: Math.round(r.width),
				h: Math.round(r.height),
			},
			style: {
				display: cs.display,
				position: cs.position,
				overflowX: cs.overflowX,
				overflowY: cs.overflowY,
				whiteSpace: cs.whiteSpace,
				fontSize: cs.fontSize,
				lineHeight: cs.lineHeight,
				width: cs.width,
				maxWidth: cs.maxWidth,
				minWidth: cs.minWidth,
				padding: cs.padding,
				margin: cs.margin,
				zIndex: cs.zIndex,
			},
		};
	};

	window.__visible = (el) => {
		const cs = getComputedStyle(el);
		if (
			cs.display === "none" ||
			cs.visibility === "hidden" ||
			Number(cs.opacity) === 0
		)
			return false;
		const r = el.getBoundingClientRect();
		return r.width > 0 && r.height > 0;
	};

	window.__overflowsHidden = (el, vw) => {
		let cur = el.parentElement;
		while (cur && cur !== document.body) {
			const cs = getComputedStyle(cur);
			if (/hidden|clip|auto|scroll/.test(cs.overflowX)) {
				const r = cur.getBoundingClientRect();
				if (r.right <= vw + 2) return true;
			}
			cur = cur.parentElement;
		}
		return false;
	};
}

(async () => {
	fs.rmSync(SHOTS, { recursive: true, force: true });
	fs.mkdirSync(SHOTS, { recursive: true });

	const browser = await chromium.launch();
	const report = {
		url: URL,
		auditedAt: new Date().toISOString(),
		viewports: [],
	};

	for (const vp of viewports) {
		const context = await browser.newContext({
			...vp,
			locale: "ru-RU",
			acceptLanguage: "ru-RU,ru",
		});
		const page = await context.newPage();
		const consoleErrors = [];
		const failedRequests = [];
		page.on("console", (m) => {
			if (m.type() === "error") consoleErrors.push(m.text().slice(0, 300));
		});
		page.on("requestfailed", (r) =>
			failedRequests.push(
				`${r.method()} ${r.url().slice(0, 200)} — ${r.failure()?.errorText}`,
			),
		);

		await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 60000 });
		await page.waitForTimeout(4000);

		const vw = page.viewportSize().width;
		const docHeight = await page.evaluate(
			() => document.documentElement.scrollHeight,
		);
		for (let y = 0; y < docHeight + 844; y += 600) {
			await page.evaluate((yy) => window.scrollTo(0, yy), y);
			await page.waitForTimeout(120);
		}
		await page.evaluate(() => window.scrollTo(0, 0));
		await page.waitForTimeout(1000);

		await page.addScriptTag({ content: `(${serializeFn})()` });

		const data = await page.evaluate(() => {
			const vw = window.innerWidth;
			const vh = window.innerHeight;
			const result = {
				viewportWidth: vw,
				viewportHeight: vh,
				docScrollWidth: document.documentElement.scrollWidth,
				docScrollHeight: document.documentElement.scrollHeight,
				bodyScrollWidth: document.body.scrollWidth,
				issues: {
					horizontalOverflow: [],
					clippedText: [],
					smallTapTargets: [],
					brokenImages: [],
					tinyText: [],
					fixedViewport: [],
					overlappingHeader: [],
					scrolledIntoOverflow: [],
				},
			};
			const all = Array.from(document.querySelectorAll("body *"));

			for (const el of all) {
				if (!window.__visible(el)) continue;
				const r = el.getBoundingClientRect();
				const cs = getComputedStyle(el);
				const d = window.__describe(el);

				if (
					r.width > vw + 2 &&
					cs.position !== "fixed" &&
					cs.position !== "sticky" &&
					!window.__overflowsHidden(el, vw)
				) {
					if (r.left < 0 || r.right > vw)
						result.issues.horizontalOverflow.push({
							...d,
							overflowPx: Math.round(Math.max(r.right - vw, -r.left)),
						});
				}

				const hasText =
					el.children.length === 0 && (el.innerText || "").trim().length > 3;
				if (
					hasText &&
					(el.scrollWidth > el.clientWidth + 2 ||
						el.scrollHeight > el.clientHeight + 2) &&
					/hidden|clip/.test(cs.overflowX + cs.overflowY)
				) {
					result.issues.clippedText.push({
						...d,
						scrollW: el.scrollWidth,
						clientW: el.clientWidth,
						scrollH: el.scrollHeight,
						clientH: el.clientHeight,
						textOverflow: cs.textOverflow,
					});
				}

				if (
					/^(a|button|input|select|textarea|label|summary)$/.test(
						el.tagName.toLowerCase(),
					)
				) {
					if (r.width < 44 || r.height < 44) {
						result.issues.smallTapTargets.push({
							...d,
							size: `${Math.round(r.width)}×${Math.round(r.height)}`,
						});
					}
				}

				if (el.tagName === "IMG" && (!el.complete || el.naturalWidth === 0)) {
					result.issues.brokenImages.push({
						...d,
						src: el.currentSrc || el.src,
					});
				}

				if (hasText && parseFloat(cs.fontSize) < 12) {
					result.issues.tinyText.push({ ...d, fontSize: cs.fontSize });
				}

				if (cs.position === "fixed" && r.width > vw + 2) {
					result.issues.fixedViewport.push({
						...d,
						overflowPx: Math.round(r.width - vw),
					});
				}
			}

			const headers = all.filter((el) => {
				const cs = getComputedStyle(el);
				return (
					(cs.position === "fixed" || cs.position === "sticky") &&
					window.__visible(el) &&
					el.getBoundingClientRect().height > 0
				);
			});
			result.issues.fixedOrSticky = headers.map(window.__describe);

			for (const el of all) {
				const cs = getComputedStyle(el);
				if (!/hidden|clip/.test(cs.overflowX)) continue;
				if (!window.__visible(el)) continue;
				if (el.scrollWidth > el.clientWidth + 4) {
					result.issues.scrolledIntoOverflow.push({
						...window.__describe(el),
						clientW: el.clientWidth,
						scrollW: el.scrollWidth,
					});
				}
			}

			const dedupe = (arr) => {
				const seen = new Set();
				return arr.filter((i) => {
					const k = i.selector + i.rect.y;
					if (seen.has(k)) return false;
					seen.add(k);
					return true;
				});
			};
			for (const k of Object.keys(result.issues)) {
				if (Array.isArray(result.issues[k]))
					result.issues[k] = dedupe(result.issues[k]);
			}
			return result;
		});

		data.consoleErrors = consoleErrors;
		data.failedRequests = failedRequests;

		const safe = vp.id;
		await page.screenshot({
			path: path.join(SHOTS, `${safe}-full.png`),
			fullPage: true,
		});
		await page.screenshot({ path: path.join(SHOTS, `${safe}-hero.png`) });

		data.segments = [];
		const fullHeight = await page.evaluate(
			() => document.documentElement.scrollHeight,
		);
		let idx = 0;
		for (let y = 0; y < fullHeight; y += vh()) {
			await page.evaluate((yy) => window.scrollTo(0, yy), y);
			await page.waitForTimeout(350);
			const file = `${safe}-seg-${String(idx).padStart(2, "0")}.png`;
			await page.screenshot({ path: path.join(SHOTS, file) });
			data.segments.push({ file, y });
			idx++;
		}
		function vh() {
			return data.viewportHeight;
		}
		await page.evaluate(() => window.scrollTo(0, 0));

		report.viewports.push({ ...vp, data });
		await context.close();
	}

	await browser.close();
	fs.writeFileSync(
		path.join(OUT, "audit.json"),
		JSON.stringify(report, null, 2),
	);
	console.log("done", path.join(OUT, "audit.json"));
})();
