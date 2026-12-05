/**
 * The two rules of a file input that need no browser: how a size is written in the words of a refusal, and whether a file is of a kind that an
 * `accept` list allows.
 */
/** One rule for the size in the words of a refusal: megabytes with one decimal, rounded up, or whole kilobytes below a megabyte. */
export function sizeText(bytes: number): string {
    const megabyte = 1048576;

    if (bytes >= megabyte) {
        const megabytes = Math.ceil((bytes / megabyte) * 10) / 10;

        return `${Number.isInteger(megabytes) ? megabytes.toFixed(0) : megabytes.toFixed(1)} MB`;
    }

    return `${Math.ceil(bytes / 1024)} KB`;
}

/** Whether a file is of a kind that an `accept` list allows: a type, a group of types (image/*) or an extension (.pdf). */
export function isAccepted(file: File, accept: string): boolean {
    const allowed = accept.toLowerCase().split(',').map((kind) => kind.trim()).filter((kind) => kind !== '');

    if (allowed.length === 0) {
        return true;
    }

    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();

    return allowed.some((kind) => (kind.startsWith('.') ? name.endsWith(kind) : kind.endsWith('/*') ? type.startsWith(kind.slice(0, -1)) : type === kind));
}
