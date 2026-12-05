import { nameOf, subjectOf } from './routines.mjs';

const BANNED = ['process', 'processData', 'handleData', 'doStuff', 'doWork'];

/** No function, method or bound closure carries a name that says nothing about the domain. */
export const methodNaming = {
    meta: {
        type: 'suggestion',
        schema: [{ type: 'object', properties: { banned: { type: 'array', items: { type: 'string' } } }, additionalProperties: false }],
        messages: { banned: '{{subject}} has a name that says nothing about the domain.' },
    },
    create(context) {
        const banned = context.options[0]?.banned ?? BANNED;

        function check(node) {
            if (banned.includes(nameOf(node))) {
                context.report({ node, messageId: 'banned', data: { subject: subjectOf(node) } });
            }
        }

        return { FunctionDeclaration: check, FunctionExpression: check, ArrowFunctionExpression: check };
    },
};
