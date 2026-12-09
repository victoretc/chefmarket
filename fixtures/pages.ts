import { Footer } from "../tests/components/Footer";
import { DishPage } from "../tests/pages/DishPage";
import { HomePage } from "../tests/pages/HomePage";
import { MenuPage } from "../tests/pages/MenuPage";
import { MobileMenuPage } from "../tests/pages/MobileMenuPage";
import { test as apiTest } from "./api";

export const test = apiTest.extend<{
	homePage: HomePage;
	menuPage: MenuPage;
	dishPage: DishPage;
	mobileMenuPage: MobileMenuPage;
	footer: Footer;
}>({
	homePage: async ({ page }, use) => {
		await use(new HomePage(page));
	},
	menuPage: async ({ page }, use) => {
		await use(new MenuPage(page));
	},
	dishPage: async ({ page }, use) => {
		await use(new DishPage(page));
	},
	mobileMenuPage: async ({ page }, use) => {
		await use(new MobileMenuPage(page));
	},
	footer: async ({ page }, use) => {
		await use(new Footer(page));
	},
});
