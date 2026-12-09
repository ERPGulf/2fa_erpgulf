/**
 * Scoped device logging. Compiled out of release builds: `__DEV__` is a
 * constant there, so the calls are dead code the minifier removes.
 */
export function debugLog(scope: string, message: string, detail?: unknown): void {
    if (!__DEV__) {
        return;
    }
    if (detail === undefined) {
        console.log(`[${scope}] ${message}`);
    } else {
        console.log(`[${scope}] ${message}`, detail);
    }
}
