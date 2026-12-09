import { z } from "zod";
import { expect, test } from "../../../fixtures/base";
import { menuWeeksSchema } from "../../data/menu.schema";
import {
	menuWeeksData,
	weekByKey,
	weekLabelByKey,
} from "../../data/menu-weeks";

test.describe("Данные меню — схема", () => {
	test("Сохранённые данные соответствуют схеме карточки и недели", {
		tag: "@regression",
	}, async () => {
		const { success, error } = menuWeeksSchema.safeParse(menuWeeksData);
		expect(success, success ? "" : z.prettifyError(error)).toBe(true);
	});

	test("Наборы блюд недель не пересекаются", {
		tag: "@regression",
	}, async () => {
		menuWeeksData.weeks.forEach((week, weekIndex) => {
			menuWeeksData.weeks.slice(weekIndex + 1).forEach((otherWeek) => {
				const weekTitles = new Set(week.dishes.map((dish) => dish.title));
				const duplicates = otherWeek.dishes
					.map((dish) => dish.title)
					.filter((title) => weekTitles.has(title));
				expect(duplicates).toEqual([]);
			});
		});
	});
});

test.describe("Меню — данные недель", () => {
	menuWeeksData.weeks.forEach((week, index) => {
		test(`${weekLabelByKey(week.key)} — состав совпадает с сохранёнными данными`, {
			tag: "@regression",
		}, async ({ menuPage }) => {
			await menuPage.open();
			await menuPage.expectVisible();

			await menuPage.deliverySlider.showWeek(index);
			await menuPage.deliverySlider.expectWeek(weekByKey(week.key));
			await menuPage.expectDishes(week.dishes);
		});
	});
});
