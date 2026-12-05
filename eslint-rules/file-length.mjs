/** The number of lines of a file: the newlines, plus one when the file does not end with a newline; 0 when empty. */
export function lineCount(text) {
    if (text === '') {
        return 0;
    }

    const newlines = text.split('\n').length - 1;

    return text.endsWith('\n') ? newlines : newlines + 1;
}

function isOverTarget(lines, target, hard) {
    return lines > target && lines <= hard;
}

function isOverHard(lines, target, hard) {
    return lines > hard;
}

function lengthRule(isReported, messageId, message) {
    return {
        meta: {
            type: 'suggestion',
            schema: [{ type: 'object', properties: { target: { type: 'integer' }, hard: { type: 'integer' } }, additionalProperties: false }],
            messages: { [messageId]: message },
        },
        create(context) {
            const target = context.options[0]?.target ?? 230;
            const hard = context.options[0]?.hard ?? 300;

            return {
                'Program:exit'(node) {
                    const lines = lineCount(context.sourceCode.text);

                    if (isReported(lines, target, hard)) {
                        context.report({ node, loc: { line: 1, column: 0 }, messageId, data: { lines, target, hard } });
                    }
                },
            };
        },
    };
}

/** The advisory finding: over the target and not over the hard cap (configure it as a warning). */
export const fileLengthTarget = lengthRule(isOverTarget, 'overTarget', 'The file has {{lines}} lines, the target is {{target}}.');

/** The hard cap (configure it as an error). */
export const fileLengthHard = lengthRule(isOverHard, 'overHard', 'The file has {{lines}} lines, the hard cap is {{hard}}.');
