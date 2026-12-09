import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

const env = process.env.ENV || "prod";
dotenv.config({ path: path.resolve(__dirname, `.env.${env}`) });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
	testDir: "./tests",
	/* Run tests in files in parallel */
	fullyParallel: true,
	/* Fail the build on CI if you accidentally left test.only in the source code. */
	forbidOnly: !!process.env.CI,
	/* Retry on CI only */
	retries: process.env.CI ? 2 : 0,
	timeout: 60000,
	expect: { timeout: 15000 },
	workers: 2,
	reporter: [["line"], ["allure-playwright"]],
	globalSetup: "./global-setup.ts",
	/* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
	use: {
		trace: "retain-on-failure",
		screenshot: "on",
		video: "on",
		locale: "ru-RU",
		viewport: { width: 1920, height: 1080 },
		baseURL: process.env.BASE_URL,
		launchOptions: {
			args: [
				"--blink-settings=imagesEnabled=false",
				"--disable-remote-fonts",
				"--host-resolver-rules=MAP mindbox.ru 127.0.0.1, MAP *.mindbox.ru 127.0.0.1, MAP mc.yandex.ru 127.0.0.1, MAP googletagmanager.com 127.0.0.1, MAP translate.google.com 127.0.0.1",
			],
		},
	},

	/* Configure projects for major browsers */
	projects: [
		{
			name: "chromium",
			grepInvert: /@mobile/,
			use: { ...devices["Desktop Chrome"] },
		},
		{
			name: "mobile",
			grep: /@mobile/,
			use: { ...devices["iPhone 13"] },
		},

		// {
		//   name: 'firefox',
		//   use: { ...devices['Desktop Firefox'] },
		// },

		// {
		//   name: 'webkit',
		//   use: { ...devices['Desktop Safari'] },
		// },

		/* Test against mobile viewports. */
		// {
		//   name: 'Mobile Chrome',
		//   use: { ...devices['Pixel 5'] },
		// },
		// {
		//   name: 'Mobile Safari',
		//   use: { ...devices['iPhone 12'] },
		// },

		/* Test against branded browsers. */
		// {
		//   name: 'Microsoft Edge',
		//   use: { ...devices['Desktop Edge'], channel: 'msedge' },
		// },
		// {
		//   name: 'Google Chrome',
		//   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
		// },
	],

	/* Run your local dev server before starting the tests */
	// webServer: {
	//   command: 'npm run start',
	//   url: 'http://localhost:3000',
	//   reuseExistingServer: !process.env.CI,
	// },
});
