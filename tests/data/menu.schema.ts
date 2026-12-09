import { z } from "zod";

export const difficulties = ["Легко", "Непросто", "Сложно"] as const;

export const premiumLabels = ["ПРЕМИУМ", "ДАЙМОНД"] as const;

export const weekKeys = ["past", "current", "future"] as const;

const URL_PATTERN = /^\/5dinners-original\/constructed\/[\w-]+$/;
const IMAGE_PATTERN = /^https?:\/\/\S+\.(jpe?g|png|webp)$/;
const COOKING_DAY_PATTERN = /^Готовить на \d( - \d)? день$/;
const COOKING_TIME_PATTERN = /^\d+ мин$/;
const WEIGHT_PATTERN = /^\d+ г$/;
const PORTIONS_PATTERN = /^\d+ порци[а-я]+$/;
const PREMIUM_SURCHARGE_PATTERN = /^\+\d+ ₽ за порцию$/;
const TOP100_PATTERN =
	/^\d+ клиент[а-я]* поставили этому блюду максимальную оценку$/;
const ARIA_LABEL_PATTERN = /^\d+ \/ \d+$/;
const WEEK_TITLE_PATTERN = /^Меню на/;

const filledString = (message: string) =>
	z.string().trim().min(1, { error: message });

const dishBaseSchema = z.object({
	title: filledString("не указано название"),
	url: z.string().regex(URL_PATTERN, { error: "неверная ссылка" }),
	image: z.string().regex(IMAGE_PATTERN, { error: "неверное изображение" }),
	cuisine: filledString("не указана кухня"),
	tags: z.array(z.string(), { error: "теги не массив" }),
	cookingDay: z
		.string()
		.regex(COOKING_DAY_PATTERN, { error: "неверный день готовки" }),
	spicy: z.boolean({ error: "признак остроты не булев" }),
	isNew: z.boolean({ error: 'метка "новое" не булева' }),
	top100: z
		.string()
		.regex(TOP100_PATTERN, { error: "неверная метка топ-100" })
		.nullable(),
	difficulty: z.enum(difficulties, { error: "неизвестная сложность" }),
	cookingTime: z
		.string()
		.regex(COOKING_TIME_PATTERN, { error: "неверное время готовки" }),
	weight: z.string().regex(WEIGHT_PATTERN, { error: "неверный вес" }),
	portions: z
		.string()
		.regex(PORTIONS_PATTERN, { error: "неверное количество порций" }),
	selected: z.boolean({ error: "признак выбора не булев" }),
	selectedPortions: z.string().nullable(),
});

export const dishCardSchema = z.discriminatedUnion("premium", [
	dishBaseSchema.extend({
		premium: z.null(),
		premiumSurcharge: z.null({ error: "надбавка без премиальной метки" }),
	}),
	dishBaseSchema.extend({
		premium: z.enum(premiumLabels, { error: "неизвестная премиальная метка" }),
		premiumSurcharge: z
			.string()
			.regex(PREMIUM_SURCHARGE_PATTERN, { error: "неверная надбавка" }),
	}),
]);

export const menuWeekSchema = z
	.object({
		key: z.enum(weekKeys, { error: "неизвестный ключ" }),
		ariaLabel: z
			.string()
			.regex(ARIA_LABEL_PATTERN, { error: "неверная метка слайда" }),
		title: z
			.string()
			.regex(WEEK_TITLE_PATTERN, { error: "неверный заголовок" }),
		note: filledString("не указаны условия доставки"),
		dishes: z.array(dishCardSchema).nonempty({ error: "нет блюд" }),
	})
	.superRefine((week, ctx) => {
		const seen = new Set<string>();
		week.dishes.forEach((dish, index) => {
			if (!seen.has(dish.title)) {
				seen.add(dish.title);
				return;
			}
			ctx.addIssue({
				code: "custom",
				message: "блюдо повторяется",
				path: ["dishes", index, "title"],
			});
		});
	});

export const menuWeeksSchema = z.object({
	menu: filledString("не указано меню"),
	capturedAt: z.iso.date({ error: "неверная дата снятия данных" }),
	weeks: z.array(menuWeekSchema).nonempty({ error: "нет недель" }),
});

export type DishCardData = z.infer<typeof dishCardSchema>;

export type MenuWeekKey = z.infer<typeof menuWeekSchema.shape.key>;

export type MenuWeekData = z.infer<typeof menuWeekSchema>;

export type MenuWeeksData = z.infer<typeof menuWeeksSchema>;
