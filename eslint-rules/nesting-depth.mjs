import { hasBlockBody, statementsOf, subjectOf } from './routines.mjs';

/** The statement lists inside a control block; the branches of an `else if` chain are siblings, not levels. */
function listsOf(node) {
    switch (node.type) {
        case 'IfStatement':
            return ifBranches(node);
        case 'TryStatement':
            return [node.block.body, node.handler?.body.body ?? [], node.finalizer?.body ?? []];
        case 'SwitchStatement':
            return node.cases.map((branch) => branch.consequent);
        case 'ForStatement':
        case 'ForInStatement':
        case 'ForOfStatement':
        case 'WhileStatement':
        case 'DoWhileStatement':
            return [asList(node.body)];
        default:
            return null;
    }
}

function asList(statement) {
    return statement.type === 'BlockStatement' ? statement.body : [statement];
}

function ifBranches(node) {
    const alternate = node.alternate;

    if (alternate === null) {
        return [asList(node.consequent)];
    }

    return [asList(node.consequent), ...(alternate.type === 'IfStatement' ? ifBranches(alternate) : [asList(alternate)])];
}

/** The deepest nesting of control blocks in a list of statements. */
function depthOf(statements) {
    return Math.max(0, ...statements.map(depthOfStatement));
}

function depthOfStatement(statement) {
    const lists = listsOf(statement);

    if (lists !== null) {
        return 1 + Math.max(0, ...lists.map(depthOf));
    }

    return statement.type === 'BlockStatement' ? depthOf(statement.body) : 0;
}

/** At most `max` levels of control blocks in a routine or closure; closures start again at zero. */
export const nestingDepth = {
    meta: {
        type: 'problem',
        schema: [{ type: 'object', properties: { max: { type: 'integer', minimum: 0 } }, additionalProperties: false }],
        messages: { tooDeep: '{{subject}} nests control blocks {{depth}} levels deep, at most {{max}} are allowed.' },
    },
    create(context) {
        const max = context.options[0]?.max ?? 1;

        function check(node) {
            const depth = hasBlockBody(node) ? depthOf(statementsOf(node)) : 0;

            if (depth > max) {
                context.report({ node, messageId: 'tooDeep', data: { subject: subjectOf(node), depth, max } });
            }
        }

        return { FunctionDeclaration: check, FunctionExpression: check, ArrowFunctionExpression: check };
    },
};
