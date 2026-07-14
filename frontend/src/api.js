function buildQueryString(params = []) {
	const searchParams = new URLSearchParams();

	params.forEach(({ key, value }) => {
		if (key) {
			searchParams.append(key, value ?? '');
		}
	});

	const queryString = searchParams.toString();
	return queryString ? `?${queryString}` : '';
}

export function substituteVariables(text, activeEnvironment) {
	if (typeof text !== 'string' || !activeEnvironment?.variables) {
		return text;
	}

	return text.replace(/\{\{([^}]+)\}\}/g, (match, variableName) => {
		const normalizedName = variableName.trim();
		if (Object.prototype.hasOwnProperty.call(activeEnvironment.variables, normalizedName)) {
			return String(activeEnvironment.variables[normalizedName]);
		}

		return match;
	});
}

function normalizeValue(value, activeEnvironment) {
	if (typeof value === 'string') {
		return substituteVariables(value, activeEnvironment);
	}

	if (Array.isArray(value)) {
		return value.map((entry) => normalizeValue(entry, activeEnvironment));
	}

	if (value && typeof value === 'object') {
		return Object.fromEntries(
			Object.entries(value).map(([key, nextValue]) => [key, normalizeValue(nextValue, activeEnvironment)]),
		);
	}

	return value;
}

function toHeaderObject(headers = [], activeEnvironment) {
	return headers.reduce((accumulator, header) => {
		if (header.key) {
			accumulator[substituteVariables(header.key, activeEnvironment)] = substituteVariables(
				header.value ?? '',
				activeEnvironment,
			);
		}

		return accumulator;
	}, {});
}

export function applyAuth(requestConfig, authConfig) {
	const nextRequest = {
		...requestConfig,
		headers: [...(requestConfig.headers || [])],
		params: [...(requestConfig.params || [])],
	};

	if (!authConfig || authConfig.type === 'none') {
		return nextRequest;
	}

	if (authConfig.type === 'bearer' && authConfig.bearerToken) {
		nextRequest.headers.push({ key: 'Authorization', value: `Bearer ${authConfig.bearerToken}` });
	}

	if (authConfig.type === 'basic' && authConfig.username) {
		const token = btoa(`${authConfig.username}:${authConfig.password ?? ''}`);
		nextRequest.headers.push({ key: 'Authorization', value: `Basic ${token}` });
	}

	if (authConfig.type === 'apiKey' && authConfig.apiKeyName && authConfig.apiKeyValue) {
		if (authConfig.apiKeyLocation === 'query') {
			nextRequest.params.push({ key: authConfig.apiKeyName, value: authConfig.apiKeyValue });
		} else {
			nextRequest.headers.push({ key: authConfig.apiKeyName, value: authConfig.apiKeyValue });
		}
	}

	return nextRequest;
}

function buildRequestBody(requestConfig, activeEnvironment) {
	const normalizedBody = normalizeValue(requestConfig.body, activeEnvironment);

	if (requestConfig.bodyType === 'json' && typeof normalizedBody === 'string') {
		try {
			return JSON.parse(normalizedBody);
		} catch {
			return normalizedBody;
		}
	}

	return normalizedBody;
}

export function buildCurlCommand(requestConfig, activeEnvironment) {
	const nextRequest = applyAuth(requestConfig, requestConfig.auth);
	const url = substituteVariables(
		`${nextRequest.url}${buildQueryString(nextRequest.params)}`,
		activeEnvironment,
	);
	const headers = toHeaderObject(nextRequest.headers, activeEnvironment);
	const body = buildRequestBody(nextRequest, activeEnvironment);

	const parts = [`curl -X ${nextRequest.method}`, `'${url.replace(/'/g, "'\\''")}'`];

	Object.entries(headers).forEach(([key, value]) => {
		parts.push(`-H '${`${key}: ${value}`.replace(/'/g, "'\\''")}'`);
	});

	if (body && nextRequest.method !== 'GET') {
		const bodyString = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
		parts.push(`--data-raw '${bodyString.replace(/'/g, "'\\''")}'`);
	}

	return parts.join(' ');
}

export async function sendRequest(requestConfig, activeEnvironment) {
	const nextRequest = applyAuth(requestConfig, requestConfig.auth);
	const url = substituteVariables(
		`${nextRequest.url}${buildQueryString(nextRequest.params)}`,
		activeEnvironment,
	);
	const headers = toHeaderObject(nextRequest.headers, activeEnvironment);
	const body = buildRequestBody(nextRequest, activeEnvironment);

	let backendResponse;

	try {
		backendResponse = await fetch('http://localhost:5000/api/proxy', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				method: nextRequest.method,
				url,
				headers,
				body,
			}),
		});
	} catch {
		throw new Error('Could not reach backend — is it running?');
	}

	if (!backendResponse.ok) {
		throw new Error(`Backend request failed with status ${backendResponse.status}.`);
	}

	return backendResponse.json();
}

