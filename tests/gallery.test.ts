import { mount } from '@vue/test-utils';
import { defineComponent, h, type Component } from 'vue';
import { expect, test } from 'vitest';
import { indexFixtures, renderFixture, specificationName, type ComponentData } from '../gallery/fixture';

// Stand-ins for components: a host with a default slot and a head slot, and a leaf that shows its props.
const Host = defineComponent({
    props: { flag: Boolean },
    setup: (props, { slots }) => () => h('section', { 'data-host': '', 'data-flag': String(props.flag) }, [h('header', slots.head?.()), h('div', slots.default?.())]),
});
const Leaf = defineComponent({
    props: { label: String },
    setup: (props, { slots }) => () => h('span', { 'data-leaf': props.label ?? '' }, slots.default?.()),
});
const registry: Record<string, Component> = { host: Host, leaf: Leaf };

const components: ComponentData[] = [
    {
        name: 'host',
        fixtures: [
            { name: 'text', props: { flag: true }, slots: { default: 'Hello <b>there</b>' } },
            { name: 'headed', props: { flag: true }, slots: { default: 'Body', head: 'Own head' } },
            { name: 'one', props: {}, slots: { default: { fixture: 'leaf.plain' } } },
            { name: 'list', props: {}, slots: { default: [{ fixture: 'leaf.plain' }, { fixture: 'leaf.named' }], head: 'Title' } },
            { name: 'bad-slot', props: {}, slots: { default: { other: 'x' } as never } },
            { name: 'bad-extra', props: {}, slots: { default: { fixture: 'leaf.plain', extra: 1 } as never } },
            { name: 'missing', props: {}, slots: { default: { fixture: 'leaf.nothing' } } },
            { name: 'foreign', props: {}, slots: { default: { fixture: 'gone.plain' } } },
            { name: 'loop', props: {}, slots: { default: { fixture: 'host.loop' } } },
        ],
    },
    {
        name: 'leaf',
        fixtures: [
            { name: 'plain', props: {}, slots: { default: 'plain' } },
            { name: 'named', props: { label: 'Name' }, slots: { default: 'named' } },
            { name: 'held', props: { label: 'Held' }, slots: {}, in: { fixture: 'host.headed', slot: 'head' } },
            { name: 'held-twice', props: {}, slots: {}, in: { fixture: 'leaf.held', slot: 'default' } },
            { name: 'orphan', props: {}, slots: {}, in: { fixture: 'host.nothing', slot: 'default' } },
            { name: 'cycle', props: {}, slots: {}, in: { fixture: 'leaf.cycle', slot: 'default' } },
        ],
    },
    { name: 'gone', fixtures: [{ name: 'plain', props: {}, slots: {} }] },
];

const fixtures = indexFixtures(components, ['host', 'leaf']);
const page = (name: string) => mount(defineComponent({ render: () => renderFixture(name, fixtures, registry) }));

test('a prop is passed as its own type and a string slot is shown as text, not as markup', () => {
    const wrapper = page('host.text');

    expect(wrapper.find('[data-host]').attributes('data-flag')).toBe('true');
    expect(wrapper.find('div').text()).toBe('Hello <b>there</b>');
    expect(wrapper.find('b').exists()).toBe(false);
});

test('a slot that holds a fixture shows that fixture rendered', () => {
    expect(page('host.one').find('[data-host] div [data-leaf]').text()).toBe('plain');
});

test('a slot that holds a list shows the fixtures in order, next to a named slot', () => {
    const wrapper = page('host.list');

    expect(wrapper.findAll('[data-leaf]').map((leaf) => leaf.text())).toEqual(['plain', 'named']);
    expect(wrapper.find('header').text()).toBe('Title');
});

test('a fixture that says where it is held is shown inside its host, however deep', () => {
    const held = page('leaf.held');

    expect(held.find('[data-host]').attributes('data-flag')).toBe('true');
    expect(held.find('[data-host] header [data-leaf]').attributes('data-leaf')).toBe('Held');
    expect(held.find('[data-host] header').text()).toBe('');
    expect(held.find('[data-host] div').text()).toBe('Body');

    const twice = page('leaf.held-twice');

    expect(twice.findAll('[data-host] header [data-leaf]')).toHaveLength(2);
    expect(twice.find('[data-host] header [data-leaf] [data-leaf]').attributes('data-leaf')).toBe('');
});

test('a fixture that does not exist, or whose component is not implemented, is refused', () => {
    expect(() => page('nothing.here')).toThrow(/does not exist or belongs to a component that is not implemented/);
    expect(() => page('gone.plain')).toThrow(/does not exist or belongs to a component that is not implemented/);
});

test('a slot that holds a fixture that is not there, or that is not a string or a fixture, is refused', () => {
    expect(() => page('host.missing')).toThrow(/holds the fixture \[leaf\.nothing\]/);
    expect(() => page('host.foreign')).toThrow(/holds the fixture \[gone\.plain\]/);
    expect(() => page('host.bad-slot')).toThrow(/neither a string nor a fixture/);
    expect(() => page('host.bad-extra')).toThrow(/neither a string nor a fixture/);
});

test('a host that is not there is refused', () => {
    expect(() => page('leaf.orphan')).toThrow(/is held by the fixture \[host\.nothing\]/);
});

test('fixtures that hold themselves are refused instead of looping', () => {
    expect(() => page('host.loop')).toThrow(/nested deeper than 5 levels/);
    expect(() => page('leaf.cycle')).toThrow(/nested deeper than 5 levels/);
});

test('a component without an entry in the registry is refused', () => {
    expect(() => mount(defineComponent({ render: () => renderFixture('host.text', fixtures, {}) }))).toThrow(/The component \[host\] is not implemented/);
});

test('only the fixtures of the implemented components are indexed', () => {
    expect([...fixtures.keys()]).not.toContain('gone.plain');
    expect([...fixtures.keys()]).toContain('leaf.named');
    expect([...indexFixtures(components, []).keys()]).toEqual([]);
});

test('the specification name of a component comes from its file', () => {
    expect(specificationName('../components/StudeoButton.vue')).toBe('button');
    expect(specificationName('../components/StudeoCodeInput.vue')).toBe('code-input');
    expect(specificationName('../components/StudeoToastRegion.vue')).toBe('toast-region');
    expect(specificationName('StudeoDataTable.vue')).toBe('data-table');
});
