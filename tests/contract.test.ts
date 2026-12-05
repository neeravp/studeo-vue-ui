import { describe, expect, test } from 'vitest';
import type { FixtureData, SlotValue } from '../gallery/fixture';
import {
    all, allowedAttributes, composedAttributes, dataStudeoAttributes, declaredAttributes, elements, implemented, implementedFixtures,
    pageOfFixture, pageOfProps, propOfState, scriptStates, target, tokenNames, tokensOfComponent, tokensOfSource, valuesToRender, withHelpers,
} from './support/contract';

// The contract of the specification, checked for every implemented component. Nothing here names a component: the data decides.

const fixtures = implementedFixtures();
const components = Object.entries(implemented());

test('finds at least one implemented component, so that these tests are not empty', () => {
    expect(components.length).toBeGreaterThan(0);
    expect(fixtures.length).toBeGreaterThan(0);
});

describe('the page of a fixture', () => {
    test.each(fixtures)('has exactly one element with the root attribute: %s', (fixture, component) => {
        expect(elements(pageOfFixture(fixture), component.attributes.root)).toHaveLength(1);
    });

    test.each(fixtures)('declares no role other than the role of the contract: %s', (fixture, component) => {
        const role = target(pageOfFixture(fixture), component).getAttribute('role');

        expect(role === null || role === component.accessibility.role).toBe(true);
    });

    test.each(fixtures)('writes no data-studeo attribute that the component does not declare: %s', (fixture, component) => {
        const allowed = allowedAttributes(fixture, component);

        for (const name of dataStudeoAttributes(pageOfFixture(fixture))) {
            expect(allowed, name).toContain(name);
        }
    });
});

describe('the states of a component', () => {
    test.each(components)('are written only while their prop or their slot is set: %s', (name, component) => {
        const base = component.fixtures[0];

        for (const state of component.attributes.states.filter((candidate) => !scriptStates().includes(candidate))) {
            const prop = propOfState(component, state) ?? fail(`The state [${state}] of [${name}] has no prop that sets it.`);
            const set = pageOfProps(name, ...withState(base, prop, true));
            const unset = pageOfProps(name, ...withState(base, prop, false));

            expect(dataStudeoAttributes(set), state).toContain(state);
            expect(dataStudeoAttributes(unset), state).not.toContain(state);
        }
    });
});

describe('a state that only a script sets', () => {
    test('is never rendered, whatever the props are', () => {
        const found = components.flatMap(([name, component]) => component.attributes.states.filter((state) => scriptStates().includes(state)).map((state) => [name, component, state] as const));

        expect(found.length).toBeGreaterThan(0);

        for (const [name, component, state] of found) {
            for (const fixture of component.fixtures) {
                expect(dataStudeoAttributes(pageOfProps(name, fixture.props, fixture.slots)), `${name}.${fixture.name}`).not.toContain(state);
            }
        }
    });
});

describe('the values of a prop', () => {
    test.each(valuesToRender())('render with one root, for every enum value and every icon: %s %s=%s', (name, prop, value) => {
        const component = all[name];
        const base = component.fixtures[0];

        expect(elements(pageOfProps(name, { ...base.props, [prop]: value }, base.slots), component.attributes.root)).toHaveLength(1);
    });
});

describe('the tokens of a component', () => {
    test.each(components)('are all read by its source, and only tokens of the specification are read: %s', (name, component) => {
        const read = tokensOfComponent(name);

        expect(component.tokens.filter((token) => !read.includes(token))).toEqual([]);
        expect(read.filter((token) => !tokenNames().includes(token))).toEqual([]);
    });
});

test('shows a fixture that says where it is held inside the fixture that holds it', () => {
    for (const [fixture, component, hostRoot] of fixtures.flatMap(([name, spec]) => withHost(name, spec))) {
        expect(pageOfFixture(fixture).querySelectorAll(`[${hostRoot}] [${component.attributes.root}]`), fixture).toHaveLength(1);
    }
});

describe('the helpers of the contract, on the whole specification', () => {
    test('lets a state be set by a missing prop: a link with no address is disabled', () => {
        expect(propOfState(all.link, 'data-studeo-disabled')).toEqual({ name: 'href', value: '/settings', absent: true });
        expect(propOfState(all.button, 'data-studeo-disabled')).toEqual({ name: 'disabled', value: true });
    });

    test('sets the invalid state by the prop error or by the slot error, and no other state without a boolean prop', () => {
        expect(propOfState({ props: [{ name: 'error', type: 'string' }], slots: [] }, 'data-studeo-invalid')).toEqual({ name: 'error', value: 'Refused' });
        expect(propOfState({ props: [], slots: [{ name: 'error' }] }, 'data-studeo-invalid')).toEqual({ name: 'error', value: 'Refused', slot: true });
        expect(propOfState({ props: [], slots: [] }, 'data-studeo-invalid')).toBeNull();
        expect(propOfState({ props: [], slots: [] }, 'data-studeo-loading')).toBeNull();
    });

    test('declares the states of a part together with the part', () => {
        const component = {
            attributes: {
                root: 'data-studeo-x',
                parts: [{ name: 'data-studeo-x-part', states: ['data-studeo-x-state'] }, { name: 'data-studeo-x-other' }],
                states: ['data-studeo-x-root-state'],
            },
            composes: [],
        };

        expect(declaredAttributes(component)).toEqual(['data-studeo-x', 'data-studeo-x-part', 'data-studeo-x-state', 'data-studeo-x-other', 'data-studeo-x-root-state']);
    });

    test('allows a fixture the attributes of the fixtures held in its slots at every depth and of the fixtures that hold it', () => {
        const held = allowedAttributes('table.default', all.table);
        const inColumn = allowedAttributes('table-column.default', all['table-column']);
        const inCell = allowedAttributes('table-cell.default', all['table-cell']);

        expect(held).toContain('data-studeo-table-column-link');
        expect(inColumn).toEqual(expect.arrayContaining(['data-studeo-table', 'data-studeo-table-head', 'data-studeo-table-column-link']));
        expect(inCell).toEqual(expect.arrayContaining(['data-studeo-table-cell', 'data-studeo-table-row', 'data-studeo-table', 'data-studeo-table-body']));
        expect(inCell).not.toContain('data-studeo-table-column-link');
        expect(inCell).not.toContain('data-studeo-text');
    });

    test('allows the data table the attributes of the table that it holds, and of the rows and columns that the table holds in turn', () => {
        expect(allowedAttributes('data-table.default', all['data-table'])).toEqual(expect.arrayContaining([
            'data-studeo-table', 'data-studeo-table-head', 'data-studeo-table-column', 'data-studeo-table-body', 'data-studeo-table-row', 'data-studeo-table-cell', 'data-studeo-pagination-previous', 'data-studeo-disabled',
        ]));
    });

    test('allows a fixture the attributes of the components that its component composes, at every depth, and no others', () => {
        const allowed = allowedAttributes('toast-region.empty', all['toast-region']);

        expect(allowed).toEqual(expect.arrayContaining(['data-studeo-toast-region', 'data-studeo-toast', 'data-studeo-toast-icon', 'data-studeo-toast-title', 'data-studeo-toast-body', 'data-studeo-toast-dismiss', 'data-studeo-icon', 'data-studeo-button']));
        expect(allowed).not.toContain('data-studeo-card');
        expect(allowed).not.toContain('data-studeo-alert');
        expect(composedAttributes(all['toast-region'])).toContain('data-studeo-toast-dismiss');
    });

    test('allows a fixture the attributes of the components in its own slots, and no others', () => {
        const plain = allowedAttributes('card.default', all.card);
        const full = allowedAttributes('card.with-header-and-footer', all.card);

        expect(plain).toEqual(expect.arrayContaining(['data-studeo-card', 'data-studeo-card-body', 'data-studeo-text']));
        expect(plain).not.toContain('data-studeo-heading');
        expect(plain).not.toContain('data-studeo-link');
        expect(full).toEqual(expect.arrayContaining(['data-studeo-text', 'data-studeo-heading', 'data-studeo-link']));
    });

    test('reads the tokens of a source, leaves out each name once and sorted, and does not count a variable of a component', () => {
        expect(tokensOfSource('a --studeo-radius-control b --studeo-color-text c --studeo-radius-control d')).toEqual(['color-text', 'radius-control']);
        expect(tokensOfSource('var(--studeo-nothing-here)')).toEqual(['nothing-here']);
        expect(tokensOfSource('--studeo-own-thing --studeo-radius-control', ['--studeo-own-thing'])).toEqual(['radius-control']);
        expect(tokenNames()).toContain('color-accent');
    });

    test('reads the modules that a component imports from its own folder as part of its source, each once, and no others', () => {
        const modules = { shared: 'one --studeo-radius-pill', other: '--studeo-color-text' };
        const source = "import a from './shared';\nimport b from './shared';\nimport c from './missing';\nimport d from 'vue';";

        expect(withHelpers(source, modules)).toBe(`${source}\none --studeo-radius-pill`);
        expect(withHelpers('nothing', modules)).toBe('nothing');
    });

    test('finds the element that carries the role: the root, or the part that the component names', () => {
        const page = document.createElement('div');

        page.innerHTML = '<div data-studeo-a><span data-studeo-a-part></span></div>';

        const spec = (attributesTarget: string) => ({ attributes: { root: 'data-studeo-a' }, attributesTarget }) as unknown as Parameters<typeof target>[1];

        expect(target(page, spec('root')).tagName).toBe('DIV');
        expect(target(page, spec('data-studeo-a-part')).tagName).toBe('SPAN');
        expect(() => target(page, spec('data-studeo-missing'))).toThrow(/No element with/);
    });

    test('lists the data-studeo attribute names of a page, each once, and no other attribute', () => {
        const page = document.createElement('div');

        page.innerHTML = '<div data-studeo-a id="x" data-other="1"><p data-studeo-a data-studeo-b="y"></p></div>';

        expect(dataStudeoAttributes(page).sort()).toEqual(['data-studeo-a', 'data-studeo-b']);
    });
});

function withState(base: FixtureData, prop: NonNullable<ReturnType<typeof propOfState>>, on: boolean): [Record<string, unknown>, Record<string, SlotValue>] {
    const present = on !== (prop.absent === true);

    if (prop.slot === true) {
        return [base.props, present ? { ...base.slots, [prop.name]: prop.value as SlotValue } : omit(base.slots, prop.name)];
    }

    return [present ? { ...base.props, [prop.name]: prop.value } : omit(base.props, prop.name), base.slots];
}

function omit<T>(values: Record<string, T>, key: string): Record<string, T> {
    return Object.fromEntries(Object.entries(values).filter(([name]) => name !== key));
}

function withHost(fixture: string, component: (typeof components)[number][1]): Array<[string, typeof component, string]> {
    const data = component.fixtures.find((candidate) => `${component.name}.${candidate.name}` === fixture);
    const host = data?.in === undefined ? undefined : all[data.in.fixture.split('.')[0]];

    return host === undefined ? [] : [[fixture, component, host.attributes.root]];
}

function fail(message: string): never {
    throw new Error(message);
}
