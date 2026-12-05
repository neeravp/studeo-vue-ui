import { hasBlockBody, isClosure, ownerOf, statementsOf, subjectOf } from './routines.mjs';

const OPERATORS = ['&&', '||'];

function isOnlyReturn(statements) {
    return statements.length === 1 && statements[0].type === 'ReturnStatement';
}

/** A routine, not a closure, whose whole body is one `return`: it is the named condition. */
function isNamedCondition(routine) {
    return routine !== null && !isClosure(routine) && hasBlockBody(routine) && isOnlyReturn(statementsOf(routine));
}

function needsExtraction(node, owner) {
    return OPERATORS.includes(node.operator) && !isNamedCondition(owner);
}

/** `&&` and `||` appear only in a routine whose whole body is one `return`; closures and arrows are not exempt. */
export const conditionExtraction = {
    meta: {
        type: 'suggestion',
        schema: [],
        messages: { extract: '{{subject}} uses {{operator}} outside a helper whose whole body is one return: name the condition.' },
    },
    create(context) {
        return {
            LogicalExpression(node) {
                const owner = ownerOf(node);

                if (needsExtraction(node, owner)) {
                    context.report({ node, messageId: 'extract', data: { subject: owner === null ? '<module>' : subjectOf(owner), operator: node.operator } });
                }
            },
        };
    },
};
