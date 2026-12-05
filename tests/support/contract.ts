/// <reference types="vite/client" />
import { mount } from '@vue/test-utils';
import { defineComponent, type Component } from 'vue';
import specificationData from '../../vendor/studeo/ui-spec/components.json';
import tokenData from '../../vendor/studeo/ui-spec/tokens.json';
import { indexFixtures, renderFixture, specificationName, type Fixture, type FixtureData, type SlotValue } from '../../gallery/fixture';

// Reads the contract of the specification for the data-driven tests. A component is implemented when its file exists.

export interface PropSpec {
    name: string;
    type: string;
    values?: string[];
}

export interface ComponentSpec {
    name: string;
    props: PropSpec[];
    slots: Array<{ name: string }>;
    attributes: { root: string; parts: Array<{ name: string; states?: string[] }>; states: string[] };
    attributesTarget: string;
    accessibility: { role: string | null };
    tokens: string[];
    composes: string[];
    messages?: string[];
    variables?: Array<{ name: string }>;
    fixtures: FixtureData[];
}

export interface MessageSpec {
    key: string;
    text: string;
    plural?: { by: string; one: string };
}

/** The prop (or, with `slot`, the slot) that sets a state, with a value that sets it; `absent` for a state that a missing prop sets. */
export interface StateProp {
    name: string;
    value: unknown;
    slot?: true;
    absent?: true;
}

const specification = specificationData as unknown as { components: ComponentSpec[]; icons: Array<{ name: string }>; messages: MessageSpec[] };
const modules = import.meta.glob<{ default: Component }>('../../components/*.vue', { eager: true });
const sources = import.meta.glob<string>('../../components/*.vue', { query: '?raw', import: 'default', eager: true });
const helpers = import.meta.glob<string>('../../components/*.ts', { query: '?raw', import: 'default', eager: true });

export const all: Record<string, ComponentSpec> = Object.fromEntries(specification.components.map((component) => [component.name, component]));
export const registry: Record<string, Component> = Object.fromEntries(Object.entries(modules).map(([file, module]) => [specificationName(file), module.default]));
const helperOf: Record<string, string> = Object.fromEntries(Object.entries(helpers).map(([file, source]) => [file.replace(/^.*\/|\.ts$/g, ''), source]));
const sourceOf: Record<string, string> = Object.fromEntries(Object.entries(sources).map(([file, source]) => [specificationName(file), withHelpers(source)]));

/** A component may keep what it shares with others in a module next to it: the source of the component is its file and the modules it imports from `./`. */
export function withHelpers(source: string, modules: Record<string, string> = helperOf): string {
    const names = [...source.matchAll(/from '\.\/([A-Za-z0-9]+)'/g)].map((match) => match[1]);

    return [source, ...[...new Set(names)].flatMap((name) => (name in modules ? [modules[name]] : []))].join('\n');
}

/** The messages of the specification: the words that the components write themselves. */
export function messages(): MessageSpec[] {
    return specification.messages;
}

/** The names of the CSS variables that the components of the specification set for their own classes (they are not tokens). */
export function variables(): string[] {
    return specification.components.flatMap((component) => (component.variables ?? []).map((variable) => variable.name));
}

export function implemented(): Record<string, ComponentSpec> {
    return Object.fromEntries(Object.keys(registry).map((name) => [name, all[name]]));
}

/** The states that only a script sets, because the user's pointer sets them: no prop stands for them, and a page that is rendered never carries them. */
export function scriptStates(): string[] {
    return ['data-studeo-dragging'];
}

/** The names of the tokens of the specification (`color-accent`, without `--studeo-`). */
export function tokenNames(): string[] {
    return tokenData.tokens.map((token) => token.name);
}

/** The names of the tokens (without `--studeo-`) that a source writes, leaving out the variables of a component. */
export function tokensOfSource(source: string, own: string[] = variables()): string[] {
    const ownNames = own.map((variable) => variable.slice('--studeo-'.length));
    const names = [...source.matchAll(/--studeo-([a-z0-9-]+)/g)].map((match) => match[1]);

    return [...new Set(names)].filter((name) => !ownNames.includes(name)).sort();
}

export function tokensOfComponent(name: string): string[] {
    return tokensOfSource(sourceOf[name]);
}

/** Every declared value of every enum prop, and every icon for a prop of the type icon, of the implemented components. */
export function valuesToRender(): Array<[string, string, string]> {
    return Object.entries(implemented()).flatMap(([name, component]) => component.props.flatMap((prop) => valuesOf(prop).map((value): [string, string, string] => [name, prop.name, value])));
}

function valuesOf(prop: PropSpec): string[] {
    if (prop.type === 'icon') {
        return specification.icons.map((icon) => icon.name);
    }

    return prop.type === 'enum' ? (prop.values ?? []) : [];
}

/** The fixtures of the implemented components, as `[name, component]`. */
export function implementedFixtures(): Array<[string, ComponentSpec]> {
    return Object.entries(implemented()).flatMap(([name, component]) => component.fixtures.map((fixture): [string, ComponentSpec] => [`${name}.${fixture.name}`, component]));
}

export function fixtureData(fixture: string): FixtureData {
    const [name, label] = fixture.split(/\.(.+)/);
    const data = all[name]?.fixtures.find((candidate) => candidate.name === label);

    if (data === undefined) {
        throw new Error(`The fixture [${fixture}] does not exist.`);
    }

    return data;
}

function componentOf(fixture: string): ComponentSpec {
    return all[fixture.split('.')[0]];
}

/** The `data-studeo-*` names that a component declares: its root, its parts with their states, its states and the roots of the components that it composes. */
export function declaredAttributes(component: Pick<ComponentSpec, 'attributes' | 'composes'>): string[] {
    const parts = component.attributes.parts.flatMap((part) => [part.name, ...(part.states ?? [])]);
    const composed = component.composes.map((name) => all[name].attributes.root);

    return [component.attributes.root, ...parts, ...component.attributes.states, ...composed];
}

/** The names that the components composed by a component declare, and those they compose in turn. */
export function composedAttributes(component: Pick<ComponentSpec, 'name' | 'composes'>, seen: string[] = []): string[] {
    return component.composes.filter((name) => !seen.includes(name)).flatMap((name) => {
        const data = all[name];
        const own = [data.attributes.root, ...data.attributes.parts.map((part) => part.name), ...data.attributes.states];

        return [...own, ...composedAttributes(data, [...seen, component.name])];
    });
}

function heldFixtures(slots: Record<string, SlotValue>): string[] {
    return Object.values(slots).flatMap((slot) => (typeof slot === 'string' ? [] : (Array.isArray(slot) ? slot : [slot]).map((held) => held.fixture)));
}

function heldAttributes(fixture: string, seen: string[]): string[] {
    return heldFixtures(fixtureData(fixture).slots).filter((held) => !seen.includes(held)).flatMap((held) => [
        ...declaredAttributes(componentOf(held)),
        ...heldAttributes(held, [...seen, held]),
    ]);
}

function hostAttributes(fixture: string): string[] {
    const names: string[] = [];

    for (let host = fixtureData(fixture).in, level = 0; host !== undefined && level < 5; level++) {
        names.push(...declaredAttributes(componentOf(host.fixture)));
        host = fixtureData(host.fixture).in;
    }

    return names;
}

/** What the page of a fixture may write: what its component declares, what the components held in its slots declare at every depth, and what the components that hold it declare. */
export function allowedAttributes(fixture: string, component: ComponentSpec): string[] {
    const allowed = [...declaredAttributes(component), ...composedAttributes(component), ...heldAttributes(fixture, [fixture]), ...hostAttributes(fixture)];

    return [...new Set(allowed)];
}

/** The prop or slot that sets a state, or null. The state `data-studeo-X` goes with the prop `X`; `data-studeo-invalid` with the prop or the slot `error`. */
export function propOfState(component: Pick<ComponentSpec, 'props' | 'slots'>, state: string): StateProp | null {
    const key = state.slice('data-studeo-'.length);
    const types = Object.fromEntries(component.props.map((prop) => [prop.name, prop.type]));

    if (types[key] === 'boolean') {
        return { name: key, value: true };
    }

    if (key === 'disabled' && types.href === 'url') {
        return { name: 'href', value: '/settings', absent: true };
    }

    if (key === 'loading' && types.progress === 'integer') {
        return { name: 'progress', value: 40 };
    }

    return propOfInvalid(component, key, types);
}

function propOfInvalid(component: Pick<ComponentSpec, 'slots'>, key: string, types: Record<string, string>): StateProp | null {
    if (key !== 'invalid') {
        return null;
    }

    if (types.error === 'string') {
        return { name: 'error', value: 'Refused' };
    }

    return component.slots.some((slot) => slot.name === 'error') ? { name: 'error', value: 'Refused', slot: true } : null;
}

function pageOf(fixtures: Map<string, Fixture>, name: string, provide: Record<symbol, unknown> = {}): HTMLElement {
    const page = document.createElement('div');

    mount(defineComponent({ render: () => renderFixture(name, fixtures, registry) }), { attachTo: page, global: { provide } });

    return page;
}

/** The page of a fixture of the specification, as the gallery shows it; `provide` is what the host provides to the components. */
export function pageOfFixture(fixture: string, provide: Record<symbol, unknown> = {}): HTMLElement {
    return pageOf(indexFixtures(specification.components, Object.keys(registry)), fixture, provide);
}

/** The page of a component made from props and slots of our own. */
export function pageOfProps(component: string, props: Record<string, unknown>, slots: Record<string, SlotValue>): HTMLElement {
    const fixtures = indexFixtures(specification.components, Object.keys(registry));

    fixtures.set('probe.case', { name: 'case', component, props, slots });

    return pageOf(fixtures, 'probe.case');
}

export function elements(page: HTMLElement, attribute: string): Element[] {
    return [...page.querySelectorAll(`[${attribute}]`)];
}

/** The element that carries the role of the component: the root, or the element named by `attributesTarget`. */
export function target(page: HTMLElement, component: ComponentSpec): Element {
    const attribute = component.attributesTarget === 'root' ? component.attributes.root : component.attributesTarget;

    return elements(page, attribute)[0] ?? fail(`No element with [${attribute}].`);
}

/** Every attribute name that starts with `data-studeo-` on the page. */
export function dataStudeoAttributes(page: HTMLElement): string[] {
    const names = [...page.querySelectorAll('*')].flatMap((element) => [...element.attributes].map((attribute) => attribute.name));

    return [...new Set(names.filter((name) => name.startsWith('data-studeo-')))];
}

function fail(message: string): never {
    throw new Error(message);
}
