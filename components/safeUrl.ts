/** The schemes that an address may have. Every other scheme (`javascript:`, `data:`, `vbscript:`, `file:`) is refused: a click on it can run a script in the page of the host. */
export const SCHEMES = ['http', 'https', 'mailto', 'tel'];

function isPrintable(code: number): boolean {
    return code > 0x20 && code !== 0x7f;
}

/** Browsers ignore tabs, line breaks, spaces and the control characters at the start of an address and inside its scheme, so the scheme is read from the text without them. */
function withoutControls(address: string): string {
    return [...address].filter((character) => isPrintable(character.codePointAt(0) ?? 0)).join('');
}

function isFilledText(address: unknown): address is string {
    return typeof address === 'string' && address !== '';
}

function schemeOf(address: string): string | null {
    return /^([a-z][a-z0-9+.-]*):/i.exec(withoutControls(address))?.[1] ?? null;
}

/** A relative address has no scheme; an address with one is allowed only when the scheme is in the list. */
function isAllowed(scheme: string | null): boolean {
    return scheme === null || SCHEMES.includes(scheme.toLowerCase());
}

/** Whether an address may be the target of a link. Anything that is not a filled text is not an address. */
export function isSafeUrl(address: unknown): boolean {
    return isFilledText(address) && isAllowed(schemeOf(address));
}
