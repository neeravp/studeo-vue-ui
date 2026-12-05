import { hasBlockBody, statementsOf, subjectOf } from './routines.mjs';

/** At most `max` top-level statements in the body of a routine or closure (an arrow with an expression is not counted). */
export const stepCount = {
    meta: {
        type: 'problem',
        schema: [{ type: 'object', properties: { max: { type: 'integer', minimum: 0 } }, additionalProperties: false }],
        messages: { tooMany: '{{subject}} has {{steps}} statements, at most {{max}} are allowed.' },
    },
    create(context) {
        const max = context.options[0]?.max ?? 8;

        function check(node) {
            const steps = hasBlockBody(node) ? statementsOf(node).length : 0;

            if (steps > max) {
                context.report({ node, messageId: 'tooMany', data: { subject: subjectOf(node), steps, max } });
            }
        }

        return { FunctionDeclaration: check, FunctionExpression: check, ArrowFunctionExpression: check };
    },
};
