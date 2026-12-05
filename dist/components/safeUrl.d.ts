/** The schemes that an address may have. Every other scheme (`javascript:`, `data:`, `vbscript:`, `file:`) is refused: a click on it can run a script in the page of the host. */
export declare const SCHEMES: string[];
/** Whether an address may be the target of a link. Anything that is not a filled text is not an address. */
export declare function isSafeUrl(address: unknown): boolean;
