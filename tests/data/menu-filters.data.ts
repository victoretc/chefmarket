import { weekByKey } from "./menu-weeks";

export const dishesOptions = [
	"3 блюда",
	"4 блюда",
	"5 блюд",
	"6 блюд",
	"7 блюд",
	"8 блюд",
	"9 блюд",
];

export const portionsOptions = ["1 порция", "2 порции", "4 порции"];

export const defaultDishesCount = 5;

export const defaultDishesLabel = "5 блюд";

export const defaultPortionsLabel = "2 порции";

export const premiumDishesInFirst = (count: number): number =>
	weekByKey("current")
		.dishes.slice(0, count)
		.filter((dish) => dish.premium !== null).length;
