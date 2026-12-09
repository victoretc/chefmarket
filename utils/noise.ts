export const BLOCKED_HOST_RULES = [
	"mindbox.ru",
	"*.mindbox.ru",
	"mc.yandex.ru",
	"googletagmanager.com",
	"translate.google.com",
];

const BLOCKED_HOST_PATTERNS = [
	/mindbox\.ru$/i,
	/mc\.yandex\.ru$/i,
	/googletagmanager\.com$/i,
	/translate\.google\.com$/i,
];

export const isBlockedUrl = (url: string) => {
	try {
		const { hostname } = new URL(url);
		return BLOCKED_HOST_PATTERNS.some((pattern) => pattern.test(hostname));
	} catch {
		return false;
	}
};
