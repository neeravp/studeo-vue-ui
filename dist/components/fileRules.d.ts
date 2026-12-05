/**
 * The two rules of a file input that need no browser: how a size is written in the words of a refusal, and whether a file is of a kind that an
 * `accept` list allows.
 */
/** One rule for the size in the words of a refusal: megabytes with one decimal, rounded up, or whole kilobytes below a megabyte. */
export declare function sizeText(bytes: number): string;
/** Whether a file is of a kind that an `accept` list allows: a type, a group of types (image/*) or an extension (.pdf). */
export declare function isAccepted(file: File, accept: string): boolean;
