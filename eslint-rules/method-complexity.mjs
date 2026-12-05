import { ownerOf, subjectOf } from './routines.mjs';

function isOverLimit(owner, count, max) {
    return owner !== null && count > max;
}

function reportIfOver(context, owner, count, max) {
    if (isOverLimit(owner, count, max)) {
        context.report({ node: owner, messageId: 'tooMany', data: { subject: subjectOf(owner), count, max } });
    }
}

/** At most `max` conditional branches (`if` and `else if`) in a routine, closures included. */
export const methodComplexity = {
    meta: {
        type: 'problem',
        schema: [{ type: 'object', properties: { max: { type: 'integer', minimum: 0 } }, additionalProperties: false }],
        messages: { tooMany: '{{subject}} has {{count}} conditional branches, at most {{max}} are allowed.' },
    },
    create(context) {
        const max = context.options[0]?.max ?? 2;
        const counts = new Map();

        return {
            IfStatement(node) {
                const owner = ownerOf(node);

                counts.set(owner, (counts.get(owner) ?? 0) + 1);
            },
            'Program:exit'() {
                for (const [owner, count] of counts) {
                    reportIfOver(context, owner, count, max);
                }
            },
        };
    },
};
