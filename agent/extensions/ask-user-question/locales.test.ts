import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

// Keep this list aligned with @juicesharp/rpiv-i18n's SUPPORTED_LOCALES. The
// loader reads every one of these files, so a missing file emits a startup
// warning and silently falls back to English.
const supportedLocaleCodes = ["de", "en", "es", "fr", "pt", "pt-BR", "ru", "uk", "zh"];

const localesDirectory = new URL("./locales/", import.meta.url);
const english = JSON.parse(readFileSync(new URL("./locales/en.json", import.meta.url), "utf8")) as Record<
	string,
	string
>;

test("ships a locale file for every rpiv-i18n supported locale", () => {
	for (const code of supportedLocaleCodes) {
		const localeUrl = new URL(`${code}.json`, localesDirectory);
		assert.equal(existsSync(localeUrl), true, `missing locale file: locales/${code}.json`);

		const locale = JSON.parse(readFileSync(localeUrl, "utf8")) as Record<string, string>;
		for (const key of Object.keys(english)) {
			assert.equal(key in locale, true, `missing ${key} in locales/${code}.json`);
		}
	}
});
