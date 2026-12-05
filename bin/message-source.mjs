/** The text of a string in a source file in single quotes: a backslash and a quote are written with a backslash. */
function quoted(text) {
    return `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

/** The entries of one message: a text that depends on a count is two entries, the form for exactly one under the key with `-one` first. */
function entries(message) {
    const own = `    '${message.key}': ${quoted(message.text)},`;

    return message.plural === undefined ? [own] : [`    '${message.key}-one': ${quoted(message.plural.one)},`, own];
}

/** The source of `components/messageWords.ts` made from the messages of the specification, in their order. */
export function generate(messages) {
    return [
        '// Generated from the messages of the specification by bin/build-messages.mjs: do not edit.',
        '/** The English text of every message of the specification. A text that depends on a count has two keys: the form for exactly one is under the key with `-one`. */',
        'export const messageWords = {',
        ...messages.flatMap(entries),
        '} as const;',
        '',
    ].join('\n');
}
