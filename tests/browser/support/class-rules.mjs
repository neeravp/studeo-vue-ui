import fs from 'node:fs';

/**
 * The class rules of the package, applied to a compiled stylesheet. Tailwind decides what a class
 * means, so no component is read: the utility rules of the compiled output are the evidence.
 *
 * A block list. A class is a problem only when one of its declarations sets a property of a token
 * family (colour, radius, font family) to a value that does not read a token of that family, which
 * refuses a colour of the Tailwind palette and a literal colour; every other utility is free (a
 * length, a font size or a shadow is a utility class, never a token). A `--studeo-*` variable that
 * a class reads must exist in the tokens of the specification or be a variable that a component
 * declares. The type hint is required for the utilities that take one (`bg-(color:...)`), and the
 * variants are a block list (`dark` and the arbitrary variants).
 */

/** Variables of a component that are not tokens: set by the component, read by its classes. The specification declares them. */
export const COMPONENT_VARIABLES = new Set(
    JSON.parse(fs.readFileSync(new URL('../../../vendor/studeo/ui-spec/components.json', import.meta.url), 'utf8')).components.flatMap((component) => (component.variables ?? []).map((variable) => variable.name)),
);

const FAMILIES = [
    {
        name: 'colour',
        props: /^(?:color|(?:[a-z]+-)+color|fill|stroke|--tw-(?:gradient-(?:from|via|to)|ring-color|inset-ring-color|shadow-color|inset-shadow-color))$/,
        token: /^--studeo-color-/,
        keywords: /^(?:transparent|currentcolor|inherit|none)$/i,
    },
    { name: 'radius', props: /^border(?:-[a-z]+)*-radius$/, token: /^--studeo-radius-/, keywords: /^0$/ },
    { name: 'font family', props: /^font-family$/, token: /^--studeo-font-family-/ },
];

const UNTYPED = /^(?:bg|text|border|outline|font|accent)-\(--/;

/**
 * The variants that are refused (a block list, decision 42): `dark` because the dark values belong to
 * the tokens and a class never chooses between modes, and an arbitrary variant that writes a selector
 * (`[&_p]:`, `[@media(...)]:`), which reaches into elements that a component does not own. Every other
 * variant of Tailwind (a breakpoint, `focus`, `has-*`, `group-*`, `aria-*`, `data-*`) is free.
 */
const BLOCKED_VARIANTS = [
    { form: /^dark$/, reason: 'the dark values belong to the tokens' },
    { form: /^\[.*\]$/, reason: 'an arbitrary variant writes a selector or a query of its own' },
];

/** The black veil of a Tailwind shadow is part of the shadow utility, not a colour that a view chooses. */
const SHADOW_VEIL = /^--tw-(?:inset-)?shadow\s*:/;

const LITERAL_COLOUR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|lab|lch|oklab|oklch)\(/;

/** The text of the block that follows the first `@layer utilities {`, without the braces around it. */
function utilitiesBlock(css) {
    const start = css.indexOf('@layer utilities {');

    if (start === -1) {
        return '';
    }

    let depth = 0;
    const open = css.indexOf('{', start);

    for (let index = open; index < css.length; index++) {
        if (css[index] === '\\') {
            index++;
        } else if (css[index] === '{') {
            depth++;
        } else if (css[index] === '}' && --depth === 0) {
            return css.slice(open + 1, index);
        }
    }

    throw new Error('the block of @layer utilities is not closed');
}

/** The rules (prelude and body) and the declarations that stand directly in a block. */
function scan(block) {
    const items = [];
    let start = 0;
    let depth = 0;
    let open = 0;

    for (let index = 0; index < block.length; index++) {
        const character = block[index];

        if (character === '\\') {
            index++;
        } else if (character === '"' || character === "'") {
            index = block.indexOf(character, index + 1);

            if (index === -1) {
                throw new Error('a string of the stylesheet is not closed');
            }
        } else if (character === '{') {
            if (depth++ === 0) {
                open = index;
            }
        } else if (character === '}') {
            if (--depth === 0) {
                items.push({ rule: true, prelude: block.slice(start, open).trim(), body: block.slice(open + 1, index) });
                start = index + 1;
            }
        } else if (character === ';' && depth === 0) {
            items.push({ rule: false, text: block.slice(start, index).trim() });
            start = index + 1;
        }
    }

    const rest = block.slice(start).trim();

    if (rest !== '' && depth === 0) {
        items.push({ rule: false, text: rest });
    }

    return items;
}

/** The marker classes of the `peer-*` and `group-*` variants: they stand in the selector of a rule but are no utility of their own. */
const MARKERS = new Set(['peer', 'group']);

function classNames(prelude) {
    const names = new Set();

    for (const match of prelude.matchAll(/\.((?:\\.|[A-Za-z0-9_-])+)/g)) {
        const name = match[1].replace(/\\(.)/g, '$1');

        if (!MARKERS.has(name)) {
            names.add(name);
        }
    }

    return [...names];
}

function walk(items, inherited, rules) {
    for (const item of items) {
        if (!item.rule) {
            continue;
        }

        const atRule = item.prelude.startsWith('@');
        const classes = atRule || item.prelude.startsWith('&') ? inherited : classNames(item.prelude);
        const children = scan(item.body);
        const declarations = children.filter((child) => !child.rule).map((child) => child.text);

        if (declarations.length > 0 && classes.length > 0) {
            rules.push({ classes, declarations });
        }

        walk(children, classes, rules);
    }
}

/**
 * Walks the block and returns the class names of its selectors (unescaped), its declarations, and
 * its rules: each rule with the classes it is made for and the declarations that belong to them,
 * also the ones in a nested block (`&:hover`, `@media`).
 *
 * @returns {{classes: string[], declarations: string[], rules: {classes: string[], declarations: string[]}[]}}
 */
export function utilityRules(css) {
    const block = utilitiesBlock(css);
    const classes = new Set();
    const declarations = [];
    const rules = [];

    const collect = (items) => {
        for (const item of items) {
            if (item.rule) {
                if (!item.prelude.startsWith('@') && !item.prelude.startsWith('&')) {
                    classNames(item.prelude).forEach((name) => classes.add(name));
                }

                collect(scan(item.body));
            } else {
                declarations.push(item.text);
            }
        }
    };

    const top = scan(block);

    collect(top);
    walk(top, [], rules);

    return { classes: [...classes].sort(), declarations, rules };
}

/** Splits `hover:bg-(color:--x)` at the colons that are outside brackets and parentheses. */
function splitVariants(name) {
    const parts = [];
    let depth = 0;
    let current = '';

    for (const character of name) {
        if ('(['.includes(character)) {
            depth++;
        } else if (')]'.includes(character)) {
            depth--;
        }

        if (character === ':' && depth === 0) {
            parts.push(current);
            current = '';
        } else {
            current += character;
        }
    }

    parts.push(current);

    return { variants: parts.slice(0, -1), base: parts.at(-1) };
}

/** Why a class is refused by its name alone (a variant that is not allowed, a type hint that is missing), or null. */
export function nameRefusal(name) {
    const { variants, base } = splitVariants(name);

    for (const variant of variants) {
        const blocked = BLOCKED_VARIANTS.find((candidate) => candidate.form.test(variant));

        if (blocked !== undefined) {
            return `the variant "${variant}" is not allowed: ${blocked.reason}`;
        }
    }

    if (UNTYPED.test(base)) {
        return 'a variable needs its type hint (color:, length:, weight:, family-name:)';
    }

    return null;
}

/** Why a declaration is a problem, or null. */
export function declarationRefusal(declaration, tokenNames) {
    const colon = declaration.indexOf(':');

    if (colon === -1) {
        return null;
    }

    const property = declaration.slice(0, colon).trim();
    const value = declaration.slice(colon + 1).trim().replace(/\s*!important$/, '');
    const variables = [...value.matchAll(/var\(\s*(--[a-zA-Z0-9-]+)/g)].map((match) => match[1]);

    for (const used of variables) {
        if (used.startsWith('--studeo-') && !tokenNames.has(used) && !COMPONENT_VARIABLES.has(used)) {
            return `${used} is not a token of the specification`;
        }
    }

    const family = FAMILIES.find((candidate) => candidate.props.test(property));

    if (family === undefined || family.keywords?.test(value)) {
        return null;
    }

    const reads = variables.filter((used) => !used.startsWith('--tw-'));
    const own = (used) => family.token.test(used);

    if (reads.length === 0 || !reads.every(own)) {
        return `${property} must read a ${family.name} token`;
    }

    return null;
}

/**
 * The problems of the utility rules of a compiled stylesheet: a class that is refused by its name,
 * a class with a declaration that is not allowed, and a declaration that writes a literal colour.
 * An empty list is right.
 *
 * @param {string} css
 * @param {Set<string>} tokenNames the names of the variables of tokens.json
 * @returns {string[]}
 */
export function classProblems(css, tokenNames) {
    const { classes, declarations, rules } = utilityRules(css);
    const problems = [];
    const refused = new Set();

    for (const name of classes) {
        const reason = nameRefusal(name);

        if (reason !== null) {
            refused.add(name);
            problems.push(`${name}: ${reason}`);
        }
    }

    for (const rule of rules) {
        for (const declaration of rule.declarations) {
            const reason = declarationRefusal(declaration, tokenNames);

            if (reason !== null) {
                for (const name of rule.classes.filter((candidate) => !refused.has(candidate))) {
                    refused.add(name);
                    problems.push(`${name}: ${reason}`);
                }
            }
        }
    }

    for (const declaration of declarations) {
        if (LITERAL_COLOUR.test(declaration) && !SHADOW_VEIL.test(declaration)) {
            problems.push(`declaration "${declaration}" writes a literal colour`);
        }
    }

    return problems;
}
