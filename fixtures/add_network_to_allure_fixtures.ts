import path from "node:path";
import { test as base, type Request, type Response } from "@playwright/test";
import nunjucks from "nunjucks";
import { isBlockedUrl } from "../utils/noise";

type KeyValue = { key: string; value: string };

type NetworkProblem = {
	url: string;
	method: string;
	status: number;
	resourceType: string;
	failure: string | null;
	requestHeaders: KeyValue[] | null;
	requestBody: string | null;
	responseHeaders: KeyValue[] | null;
	responseBody: string | null;
};

const isProblemStatus = (status: number) => status === 0 || status >= 400;

const isJsonResponse = (response: Response): boolean =>
	response.status() >= 400 &&
	(response.headers()["content-type"] ?? "").includes("application/json");

const toKeyValues = (headers: Record<string, string>): KeyValue[] =>
	Object.entries(headers).map(([key, value]) => ({ key, value }));

const tryStringify = (body: unknown): string | null => {
	if (body == null) return null;
	if (typeof body === "string") return body;
	try {
		return JSON.stringify(body, null, 2);
	} catch {
		return null;
	}
};

const collectResponse = (response: Response): NetworkProblem | null => {
	const url = response.request().url();
	if (!isProblemStatus(response.status()) || isBlockedUrl(url)) return null;

	const isJson = isJsonResponse(response);

	let responseBody: string | null = null;
	if (isJson) {
		try {
			responseBody = tryStringify(response.json());
		} catch {}
	}

	return {
		url,
		method: response.request().method(),
		status: response.status(),
		resourceType: response.request().resourceType(),
		failure: null,
		requestHeaders: isJson ? toKeyValues(response.request().headers()) : null,
		requestBody: isJson ? tryStringify(response.request().postData()) : null,
		responseHeaders: isJson ? toKeyValues(response.headers()) : null,
		responseBody,
	};
};

const collectFailure = (request: Request): NetworkProblem | null => {
	const url = request.url();
	if (isBlockedUrl(url)) return null;

	return {
		url,
		method: request.method(),
		status: 0,
		resourceType: request.resourceType(),
		failure: request.failure()?.errorText ?? "unknown",
		requestHeaders: null,
		requestBody: null,
		responseHeaders: null,
		responseBody: null,
	};
};

const nunjucksEnv = new nunjucks.Environment(
	new nunjucks.FileSystemLoader(path.join(__dirname, "templates")),
);

const renderNetworkReport = (problems: NetworkProblem[], total: number) =>
	nunjucksEnv.render("network_report.html", {
		problems,
		total,
		error_count: problems.filter((problem) => problem.status >= 400).length,
		failed_count: problems.filter((problem) => problem.status === 0).length,
		hidden_count: total - problems.length,
		generation_time: new Date().toLocaleString("ru-RU", {
			timeZone: "Europe/Moscow",
		}),
	});

type NetworkCaptureFixtures = {
	networkCapture: undefined;
};

export const test = base.extend<NetworkCaptureFixtures>({
	networkCapture: [
		async ({ page }, use, testInfo) => {
			const problems: NetworkProblem[] = [];
			let total = 0;

			const onResponse = (response: Response) => {
				total += 1;
				const problem = collectResponse(response);
				if (problem) problems.push(problem);
			};

			const onRequestFailed = (request: Request) => {
				total += 1;
				const problem = collectFailure(request);
				if (problem) problems.push(problem);
			};

			page.on("response", onResponse);
			page.on("requestfailed", onRequestFailed);

			await use(undefined);

			page.off("response", onResponse);
			page.off("requestfailed", onRequestFailed);

			if (problems.length === 0) return;

			await testInfo.attach("network_report", {
				body: renderNetworkReport(problems, total),
				contentType: "text/html",
			});
		},
		{ auto: true },
	],
});

export { expect } from "@playwright/test";
