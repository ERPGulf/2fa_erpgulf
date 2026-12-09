import { debugLog } from '@/shared/utils/logger';

/**
 * Development only: logs every call the authenticator makes to the 2FA API
 * (employee_app.TwoFA.api.*) in the Metro terminal: endpoint, sent fields, HTTP
 * status, and the server's reply. The 6-digit code and the signature are
 * masked. Imported first in index.ts, before the authenticator is configured.
 */
const TWO_FA = '/api/method/employee_app.TwoFA.api.';
const MASKED = new Set(['code', 'sig']);
const LOG_SCOPE = '2FA API';

function fields(body: unknown): Record<string, unknown> | string | undefined {
    if (typeof body !== 'string') {
        return undefined;
    }
    try {
        const parsed = JSON.parse(body) as Record<string, unknown>;
        return Object.fromEntries(Object.entries(parsed).map(([key, value]) => [key, MASKED.has(key) ? '***' : value]));
    } catch {
        return body;
    }
}

if (__DEV__) {
    const original = globalThis.fetch;
    globalThis.fetch = async (input, init) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        if (!url.includes(TWO_FA)) {
            return original(input, init);
        }
        const endpoint = url.slice(url.indexOf(TWO_FA) + TWO_FA.length);
        debugLog(LOG_SCOPE, `→ ${endpoint} ${url}`, fields(init?.body));
        try {
            const response = await original(input, init);
            debugLog(LOG_SCOPE, `← ${endpoint} ${response.status}`, await response.clone().text());
            return response;
        } catch (error) {
            debugLog(LOG_SCOPE, `✕ ${endpoint}`, String(error));
            throw error;
        }
    };
}
