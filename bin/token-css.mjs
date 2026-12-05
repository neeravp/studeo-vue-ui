/** The lines `name: value;` for the items, with the value of a mode (an item with one value, a token that is not a colour, keeps it in every mode). */
function declarations(items, mode) {
    return items.map((item) => `${item.css}: ${item[mode] ?? item.value};`);
}

/**
 * Turns the design tokens of the specification into the one stylesheet of the package.
 *
 * The inputs (the colours that a host sets), the constants, the knobs of the rules and every other
 * variable are defined on the root element with the value of the light mode; the colours that have a
 * dark value and the knobs are defined again under the class `dark`. A derived colour has no value:
 * its variable gets the rule of the specification, written as it stands, on the root element and on
 * every element that carries the scope attribute, so that a region that sets inputs of its own
 * computes the derived colours again from them. All of it sits in the `studeo` cascade layer, so
 * that any rule of a host that is not in a layer wins without a fight over specificity.
 */
export function generate(tokens, knobs, scopeAttribute) {
    const derived = tokens.filter((token) => token.kind === 'derived');
    const valued = tokens.filter((token) => token.kind !== 'derived');
    const indent = (lines) => lines.map((line) => `        ${line}`);

    return [
        '/* The design tokens of the specification as CSS variables. Generated: do not edit. */',
        '@layer studeo {',
        '    :root {',
        ...indent([...declarations(valued, 'light'), ...declarations(knobs, 'light')]),
        '    }',
        '',
        '    :root.dark {',
        ...indent([...declarations(valued.filter((token) => token.dark !== undefined), 'dark'), ...declarations(knobs, 'dark')]),
        '    }',
        '',
        `    :root, [${scopeAttribute}] {`,
        ...indent(derived.map((token) => `${token.css}: ${token.derive};`)),
        '    }',
        '}',
        '',
    ].join('\n');
}
