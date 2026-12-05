// What the rules call a routine: a declared function or a method. Any other function is a closure.
const FUNCTIONS = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);

export function isFunction(node) {
    return FUNCTIONS.has(node.type);
}

function isMethod(node) {
    const parent = node.parent;

    return (parent.type === 'MethodDefinition' && parent.value === node) || (parent.type === 'Property' && parent.method === true);
}

export function isClosure(node) {
    return node.type !== 'FunctionDeclaration' && !isMethod(node);
}

export function hasBlockBody(node) {
    return node.body.type === 'BlockStatement';
}

/** The statements of the body of a function, without empty ones. */
export function statementsOf(node) {
    return node.body.body.filter((statement) => statement.type !== 'EmptyStatement');
}

function keyName(key) {
    return key.type === 'Identifier' ? key.name : String(key.value);
}

function isBoundToVariable(parent) {
    return parent.type === 'VariableDeclarator' && parent.id.type === 'Identifier';
}

function isKeyed(parent) {
    return ['MethodDefinition', 'Property', 'PropertyDefinition'].includes(parent.type) && !parent.computed;
}

/** The name a function is known by, or null: its own, its key, or the variable it is bound to. */
export function nameOf(node) {
    if (node.type === 'FunctionDeclaration') {
        return node.id?.name ?? null;
    }

    if (isBoundToVariable(node.parent)) {
        return node.parent.id.name;
    }

    return isKeyed(node.parent) ? keyName(node.parent.key) : null;
}

/** What a message calls a function. */
export function subjectOf(node) {
    const name = nameOf(node);

    if (isClosure(node)) {
        return name === null ? '<closure>' : `${name}{closure}`;
    }

    return `${name ?? '<anonymous>'}()`;
}

/** The functions that contain a node, from the inside out. */
export function* enclosingFunctions(node) {
    for (let parent = node.parent; parent !== null && parent !== undefined; parent = parent.parent) {
        if (isFunction(parent)) {
            yield parent;
        }
    }
}

/**
 * The routine that owns a node: the nearest function that is not a closure; for code that sits only
 * in closures, the outermost closure; null for code outside every function.
 */
export function ownerOf(node) {
    let owner = null;

    for (const candidate of enclosingFunctions(node)) {
        owner = candidate;

        if (!isClosure(candidate)) {
            return candidate;
        }
    }

    return owner;
}
