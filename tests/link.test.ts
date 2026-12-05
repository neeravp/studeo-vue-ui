import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoLink, messagesKey } from '../index';

const link = (props: Record<string, unknown> = { href: '/settings' }, extra: Record<string, unknown> = {}) => mount(StudeoLink, { props, slots: { default: 'Settings' }, ...extra });
const hasClass = (wrapper: ReturnType<typeof link>, name: string) => wrapper.classes().includes(name);

test('a link is an anchor with the address and its text', () => {
    const wrapper = link();

    expect(wrapper.element.tagName).toBe('A');
    expect(wrapper.attributes('data-studeo-link')).toBe('');
    expect(wrapper.attributes('href')).toBe('/settings');
    expect(wrapper.text()).toBe('Settings');
});

test('the address and the text are written as text, never as markup', () => {
    expect(link({ href: '/a?b="c"&d=<e>' }).attributes('href')).toBe('/a?b="c"&d=<e>');
    expect(link({ href: '/a?b="c"&d=<e>' }).html()).toContain('href="/a?b=&quot;c&quot;&amp;d=<e>"');

    const wrapper = mount(StudeoLink, { props: { href: '/x' }, slots: { default: () => '<script>x</script>' } });

    expect(wrapper.findAll('script')).toHaveLength(0);
});

test('the default link is underlined and in the accent text colour, and the subtle one is in the colour of the text and underlined under the mouse only', () => {
    const plain = link();
    const subtle = link({ href: '/settings', variant: 'subtle' });

    expect(hasClass(plain, 'text-(color:--studeo-color-accent-text)')).toBe(true);
    expect(hasClass(plain, 'underline')).toBe(true);
    expect(hasClass(subtle, 'text-(color:--studeo-color-text)')).toBe(true);
    expect(hasClass(subtle, 'hover:underline')).toBe(true);
    expect(hasClass(subtle, 'underline')).toBe(false);
    expect(subtle.classes().join(' ')).not.toContain('accent-text');
});

test('the keyboard focus shows an outline in the colour of the focus ring', () => {
    expect(link().classes()).toEqual(expect.arrayContaining(['focus-visible:outline-(color:--studeo-color-focus-ring)', 'rounded-(--studeo-radius-control)']));
});

test('the current place is marked for assistive technology, and only then', () => {
    const current = link({ href: '/settings', current: true });
    const other = link();

    expect(current.attributes('aria-current')).toBe('page');
    expect(current.attributes('data-studeo-current')).toBe('');
    expect(other.attributes('aria-current')).toBeUndefined();
    expect(other.attributes('data-studeo-current')).toBeUndefined();
});

test('a link is medium in weight only while it is the current place', () => {
    expect(hasClass(link({ href: '/settings', current: true }), 'font-medium')).toBe(true);
    expect(link().classes().some((name) => name.startsWith('font-(weight:'))).toBe(false);
});

test('an external address opens in a new tab without giving the new page its opener, and says so', () => {
    const wrapper = link({ href: 'https://example.com/help', external: true });
    const part = wrapper.findAll('[data-studeo-link-external]');

    expect(wrapper.attributes('target')).toBe('_blank');
    expect((wrapper.attributes('rel') ?? '').split(' ')).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
    expect(part).toHaveLength(1);
    expect(part[0].text()).toBe('Opens in a new tab');
    expect(part[0].classes()).toContain('sr-only');
    expect(wrapper.text()).toBe('SettingsOpens in a new tab');
});

test('an address that opens in the same place has no target, no relation and no part', () => {
    const wrapper = link();

    expect(wrapper.attributes('target')).toBeUndefined();
    expect(wrapper.attributes('rel')).toBeUndefined();
    expect(wrapper.findAll('[data-studeo-link-external]')).toHaveLength(0);
});

test('the words for assistive technology come from the messages of the host, in English by default', () => {
    const dutch = mount(StudeoLink, {
        props: { href: 'https://example.com', external: true },
        slots: { default: 'Help' },
        global: { provide: { [messagesKey as symbol]: { 'link.external': 'Opent in een nieuw tabblad' } } },
    });

    expect(dutch.find('[data-studeo-link-external]').text()).toBe('Opent in een nieuw tabblad');
    expect(link({ href: 'https://example.com', external: true }).find('[data-studeo-link-external]').text()).toBe('Opens in a new tab');
});

test('an address that can run a script is not written, and the text still shows', () => {
    for (const href of ['javascript:alert(1)', 'data:text/html,x', 'java\tscript:alert(1)']) {
        const wrapper = link({ href });

        expect(wrapper.attributes('href'), href).toBeUndefined();
        expect(wrapper.text()).toBe('Settings');
    }
});

test('a link with no address, or an empty one, writes no address', () => {
    expect(link({}).attributes('href')).toBeUndefined();
    expect(link({ href: '' }).attributes('href')).toBeUndefined();
});

test('a link with no address that is used is a disabled link: not a link, marked disabled, subdued and out of reach of the pointer', () => {
    for (const props of [{}, { href: 'javascript:alert(1)' }, { href: '' }]) {
        const wrapper = link(props);

        expect(wrapper.attributes('href')).toBeUndefined();
        expect(wrapper.attributes('aria-disabled')).toBe('true');
        expect(wrapper.attributes('data-studeo-disabled')).toBe('');
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['pointer-events-none', 'text-(color:--studeo-color-text-muted)']));
    }
});

test('a link with an address is not disabled', () => {
    const wrapper = link();

    expect(wrapper.attributes('aria-disabled')).toBeUndefined();
    expect(wrapper.attributes('data-studeo-disabled')).toBeUndefined();
    expect(hasClass(wrapper, 'pointer-events-none')).toBe(false);
});

test('a link drawn like a button has a border, the colour of the surface, the height of a control and the padding of a button', () => {
    const wrapper = link({ href: '/settings', variant: 'button' });

    expect(wrapper.classes()).toEqual(expect.arrayContaining([
        'border-(color:--studeo-color-border-strong)', 'bg-(color:--studeo-color-surface)', 'text-(color:--studeo-color-text)',
        'hover:bg-(color:--studeo-color-accent-subtle)', 'h-9', 'px-3',
        'text-sm', 'font-medium',
    ]));
    expect(hasClass(wrapper, 'underline')).toBe(false);
});

test('a disabled link that looks like a button is drawn in the subdued colours of a disabled button', () => {
    const wrapper = link({ variant: 'button' });

    expect(wrapper.classes()).toEqual(expect.arrayContaining(['border-(color:--studeo-color-border)', 'bg-(color:--studeo-color-border)', 'text-(color:--studeo-color-text-muted)']));
    expect(hasClass(wrapper, 'hover:bg-(color:--studeo-color-accent-subtle)')).toBe(false);
    expect(hasClass(wrapper, 'border-(color:--studeo-color-border-strong)')).toBe(false);
});

test('a variant that it does not know gives no variant class, and the link still renders', () => {
    const wrapper = link({ href: '/settings', variant: 'loud' });

    expect(wrapper.classes().join(' ')).not.toContain('text-(color:');
    expect(hasClass(wrapper, 'underline')).toBe(false);
    expect(wrapper.text()).toBe('Settings');
});

test('the attributes of the author are on the anchor, and its own classes are kept', () => {
    const wrapper = link({ href: '/settings' }, { attrs: { id: 'settings-link', class: 'extra' } });

    expect(wrapper.attributes('id')).toBe('settings-link');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['extra', 'rounded-(--studeo-radius-control)']));
});
