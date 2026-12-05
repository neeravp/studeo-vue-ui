import { h, type Component, type VNode } from 'vue';

/** A slot of a fixture: a string (shown as text), a fixture of another component, or a list of such fixtures. */
export type SlotValue = string | { fixture: string } | Array<{ fixture: string }>;

export interface FixtureData {
    name: string;
    props: Record<string, unknown>;
    slots: Record<string, SlotValue>;
    in?: { fixture: string; slot: string };
}

export interface ComponentData {
    name: string;
    fixtures: FixtureData[];
}

export interface Fixture extends FixtureData {
    component: string;
}

export const MAX_DEPTH = 5;

/**
 * The name that the specification gives a component, from the file of its component:
 * `components/StudeoCodeInput.vue` is `code-input`.
 */
export function specificationName(file: string): string {
    const base = file.slice(file.lastIndexOf('/') + 1).replace(/\.vue$/, '').replace(/^Studeo/, '');

    return base.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function addFixtures(fixtures: Map<string, Fixture>, component: ComponentData): void {
    for (const fixture of component.fixtures) {
        fixtures.set(`${component.name}.${fixture.name}`, { ...fixture, component: component.name });
    }
}

/** The fixtures of the implemented components, by their name `<component>.<fixture>`. */
export function indexFixtures(components: ComponentData[], implemented: string[]): Map<string, Fixture> {
    const fixtures = new Map<string, Fixture>();

    for (const component of components.filter((candidate) => implemented.includes(candidate.name))) {
        addFixtures(fixtures, component);
    }

    return fixtures;
}

function addHost(chain: Fixture[], slots: string[], name: string, fixtures: Map<string, Fixture>): void {
    if (chain.length > MAX_DEPTH) {
        fail(`The fixtures are nested deeper than ${MAX_DEPTH} levels.`);
    }

    const held = chain[chain.length - 1].in!;

    slots.push(held.slot);
    chain.push(fixtures.get(held.fixture) ?? fail(`The fixture [${name}] is held by the fixture [${held.fixture}], which does not exist or belongs to a component that is not implemented.`));
}

/** The fixture, then the fixture that holds it, and so on; and the slot each host shows the one inside it in. */
function holdingChain(name: string, fixtures: Map<string, Fixture>): { chain: Fixture[]; slots: string[] } {
    const chain = [fixtures.get(name) ?? fail(`The fixture [${name}] does not exist or belongs to a component that is not implemented.`)];
    const slots: string[] = [];

    while (chain[chain.length - 1].in !== undefined) {
        addHost(chain, slots, name, fixtures);
    }

    return { chain, slots };
}

function renderHost(host: Fixture, inner: VNode, slot: string, fixtures: Map<string, Fixture>, registry: Record<string, Component>): VNode {
    return renderAt(host, host.slots, fixtures, registry, 0, { [slot]: () => [inner] });
}

/**
 * Renders a fixture as its page shows it: by itself, or inside the fixture that holds it (`in`),
 * which may itself be held by another one. A slot is a string, shown as text; the fixture of
 * another component, rendered first and put in the slot; or a list of such fixtures, shown in order.
 */
export function renderFixture(name: string, fixtures: Map<string, Fixture>, registry: Record<string, Component>): VNode {
    const { chain, slots } = holdingChain(name, fixtures);
    let node = renderAt(chain[0], chain[0].slots, fixtures, registry, 0);

    for (const [level, host] of chain.slice(1).entries()) {
        node = renderHost(host, node, slots[level], fixtures, registry);
    }

    return node;
}

function renderAt(fixture: Fixture, slots: Record<string, SlotValue>, fixtures: Map<string, Fixture>, registry: Record<string, Component>, depth: number, extra: Record<string, () => VNode[]> = {}): VNode {
    const component = registry[fixture.component] ?? fail(`The component [${fixture.component}] is not implemented.`);
    const content: Record<string, () => Array<string | VNode>> = {};

    for (const [slot, value] of Object.entries(slots)) {
        content[slot] = () => slotContent(fixture.component, slot, value, fixtures, registry, depth);
    }

    // The slot that holds the inner fixture wins over a slot of the host's own fixture of the same name.
    return h(component, fixture.props, { ...content, ...extra });
}

function isList(value: SlotValue): value is Array<{ fixture: string }> {
    return Array.isArray(value) && value.length > 0;
}

function slotContent(component: string, slot: string, value: SlotValue, fixtures: Map<string, Fixture>, registry: Record<string, Component>, depth: number): Array<string | VNode> {
    if (typeof value === 'string') {
        return [value];
    }

    const items = isList(value) ? value : [value];

    return items.map((item) => heldFixture(component, slot, item, fixtures, registry, depth));
}

function isFixtureReference(item: unknown): item is { fixture: string } {
    return typeof item === 'object' && item !== null && Object.keys(item).join() === 'fixture' && typeof (item as { fixture: unknown }).fixture === 'string';
}

function heldFixture(component: string, slot: string, item: unknown, fixtures: Map<string, Fixture>, registry: Record<string, Component>, depth: number): VNode {
    if (!isFixtureReference(item)) {
        return fail(`The slot [${slot}] of [${component}] is neither a string nor a fixture.`);
    }

    if (depth >= MAX_DEPTH) {
        return fail(`The fixtures are nested deeper than ${MAX_DEPTH} levels.`);
    }

    const held = fixtures.get(item.fixture) ?? fail(`The slot [${slot}] of [${component}] holds the fixture [${item.fixture}], which does not exist or belongs to a component that is not implemented.`);

    return renderAt(held, held.slots, fixtures, registry, depth + 1);
}

function fail(message: string): never {
    throw new Error(message);
}
