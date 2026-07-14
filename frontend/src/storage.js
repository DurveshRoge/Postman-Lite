const COLLECTIONS_KEY = 'pl_collections';
const ENVIRONMENTS_KEY = 'pl_environments';
const HISTORY_KEY = 'pl_history';
const THEME_KEY = 'pl_theme';

function readJson(key, fallback) {
	if (typeof window === 'undefined') {
		return fallback;
	}

	const rawValue = window.localStorage.getItem(key);
	if (!rawValue) {
		return fallback;
	}

	try {
		return JSON.parse(rawValue);
	} catch {
		return fallback;
	}
}

function writeJson(key, value) {
	if (typeof window === 'undefined') {
		return;
	}

	window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadCollections() {
	return readJson(COLLECTIONS_KEY, []);
}

export function saveCollections(collections) {
	writeJson(COLLECTIONS_KEY, collections);
}

export function loadEnvironments() {
	return readJson(ENVIRONMENTS_KEY, []);
}

export function saveEnvironments(environments) {
	writeJson(ENVIRONMENTS_KEY, environments);
}

export function loadHistory() {
	return readJson(HISTORY_KEY, []);
}

export function saveHistory(history) {
	writeJson(HISTORY_KEY, history.slice(0, 20));
}

export function loadTheme() {
	return readJson(THEME_KEY, 'light');
}

export function saveTheme(theme) {
	writeJson(THEME_KEY, theme);
}
