import fs from "node:fs/promises";
import path from "node:path";

const ARTIFACT_DIRS = ["test-results", "allure-results"];

export default async function globalSetup(): Promise<void> {
	for (const dir of ARTIFACT_DIRS) {
		await fs.rm(path.resolve(__dirname, dir), {
			recursive: true,
			force: true,
			maxRetries: 5,
			retryDelay: 100,
		});
	}
}
