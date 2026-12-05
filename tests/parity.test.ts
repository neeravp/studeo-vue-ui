import { expect, test } from 'vitest';
import { messagesKey } from '../index';
import { all, implemented, implementedFixtures, messages, pageOfFixture, variables, type ComponentSpec } from './support/contract';

// The package builds every component of the specification, writes only the words of the specification and writes all of them.

/** The components of the specification that this package does not build yet, with the reason. A component that the specification gains and that is neither built nor listed here makes the first test fail. */
const DEFERRED_COMPONENTS: string[] = [];

/**
 * The messages that no fixture of the specification makes its component write, with the reason. A message that a fixture draws and that is listed
 * here makes the fourth test fail. The list is empty: the words said only after an action are written into data attributes of the root, the way the other frontend does.
 */
const NOT_SHOWN_BY_A_FIXTURE: string[] = [];

const components = Object.entries(implemented());
const pluralKeys = messages().filter((message) => message.plural !== undefined).map((message) => message.key);
const sentinels = new Proxy({}, { get: (_target, key) => `KEY[${String(key)}]` });

/** The key of the specification of a key that the package writes: the form for one of a plural message is written under its own key. */
function specificationKey(key: string): string {
    return key.endsWith('-one') && pluralKeys.includes(key.slice(0, -4)) ? key.slice(0, -4) : key;
}

/** The keys of the messages that a component writes on the pages of its fixtures, every word given a text that names its key. */
function written(component: ComponentSpec): string[] {
    const fixtures = implementedFixtures().filter(([, owner]) => owner.name === component.name).map(([name]) => name);
    const found = fixtures.flatMap((fixture) => [...pageOfFixture(fixture, { [messagesKey as symbol]: sentinels }).innerHTML.matchAll(/KEY\[([a-z0-9.-]+)\]/g)].map((match) => specificationKey(match[1])));

    return [...new Set(found)].sort();
}

/** The messages that a component declares, and those of the components that it composes, on every level. */
function declared(name: string): string[] {
    return [...new Set([...(all[name].messages ?? []), ...all[name].composes.flatMap(declared)])];
}

test('builds every component of the specification, or lists it as deferred', () => {
    const missing = Object.keys(all).filter((name) => !(name in implemented()) && !DEFERRED_COMPONENTS.includes(name));

    expect(missing).toEqual([]);
});

test('lists as deferred only components that the specification has and that are not built', () => {
    const stale = DEFERRED_COMPONENTS.filter((name) => !(name in all) || name in implemented());

    expect(stale).toEqual([]);
});

test.each(components)('writes only the words of the specification, those of the component and of the components that it composes: %s', (name, component) => {
    expect(written(component).filter((key) => !declared(name).includes(key))).toEqual([]);
});

test.each(components.filter(([, component]) => (component.messages ?? []).length > 0))('writes every word that the specification gives the component, on the page of one of its fixtures, but the ones that are listed: %s', (_name, component) => {
    const unshown = (component.messages ?? []).filter((key) => !written(component).includes(key));

    expect(unshown).toEqual(NOT_SHOWN_BY_A_FIXTURE.filter((key) => (component.messages ?? []).includes(key)));
});

test('reads the variables that components set from the specification', () => {
    expect(variables()).toEqual(['--studeo-code-length']);
});
