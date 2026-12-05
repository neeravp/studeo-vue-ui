import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { expect, test } from 'vitest';
import { StudeoMenu, StudeoMenuItem, StudeoMenuSeparator } from '../index';

const menu = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}, extra: Record<string, unknown> = {}) =>
    mount(StudeoMenu, { props: { triggerLabel: 'Account', ...props }, slots: { trigger: 'Ada', ...slots }, ...extra });
const part = (wrapper: ReturnType<typeof menu>, name: string) => wrapper.find(`[data-studeo-menu-${name}]`);
const item = (props: Record<string, unknown> = {}) => mount(StudeoMenuItem, { props, slots: { default: 'Go' } });

test('a menu is a button that opens a popover list, named by the label and tied to the list by its id', () => {
    const wrapper = menu({ triggerId: 't', panelId: 'p' });
    const trigger = part(wrapper, 'trigger');
    const panel = part(wrapper, 'panel');

    expect(trigger.element.tagName).toBe('BUTTON');
    expect(trigger.attributes('id')).toBe('t');
    expect(trigger.attributes('aria-label')).toBe('Account');
    expect(trigger.attributes('aria-haspopup')).toBe('menu');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    expect(trigger.attributes('popovertarget')).toBe('p');
    expect(panel.attributes('id')).toBe('p');
    expect(panel.attributes('popover')).toBeDefined();
    expect(panel.attributes('role')).toBe('menu');
    expect(panel.attributes('aria-labelledby')).toBe('t');
});

test('a menu makes an id for the button and for the list when the author gives none, different for every menu on a page', () => {
    const page = mount(defineComponent({
        render: () => h('div', [h(StudeoMenu, { triggerLabel: 'One' }, { trigger: () => 'a' }), h(StudeoMenu, { triggerLabel: 'Two' }, { trigger: () => 'b' })]),
    }));
    const panels = page.findAll('[data-studeo-menu-panel]');
    const triggers = page.findAll('[data-studeo-menu-trigger]');

    expect(panels[0].attributes('id')).toMatch(/^studeo-menu-panel-/u);
    expect(triggers[0].attributes('popovertarget')).toBe(panels[0].attributes('id'));
    expect(triggers[1].attributes('popovertarget')).toBe(panels[1].attributes('id'));
    expect(panels[0].attributes('id')).not.toBe(panels[1].attributes('id'));
});

test('a menu shares one anchor name between every menu and scopes it to each menu', () => {
    const wrapper = menu();

    expect(wrapper.classes()).toContain('[anchor-scope:--menu]');
    expect(part(wrapper, 'trigger').classes()).toContain('[anchor-name:--menu]');
    expect(part(wrapper, 'panel').classes()).toContain('[position-anchor:--menu]');
});

test('a menu leaves the heading out when there is none and shows it above the items when there is', () => {
    expect(part(menu(), 'heading').exists()).toBe(false);
    expect(part(menu({}, { heading: 'Ada Lovelace' }), 'heading').text()).toBe('Ada Lovelace');
});

test('a menu is a dropdown on every width by default and a sheet below the medium width with the sheet prop', () => {
    const dropdown = part(menu(), 'panel').classes();
    const sheet = part(menu({ sheet: 'phone' }), 'panel').classes();

    expect(dropdown).toContain('[position-area:bottom_span-left]');
    expect(dropdown.some((name) => name.startsWith('max-md:'))).toBe(false);
    expect(sheet).toContain('md:[position-area:bottom_span-left]');
    expect(sheet).toContain('max-md:inset-x-0');
    expect(sheet).toContain('max-md:top-[anchor(bottom)]');
});

test('a menu merges the classes of the author into the button, the list and the root', () => {
    const wrapper = menu({ triggerClass: 't-1', panelClass: 'p-1 max-md:mt-3' }, {}, { attrs: { class: 'r-1' } });

    expect(wrapper.classes()).toContain('r-1');
    expect(part(wrapper, 'trigger').classes()).toContain('t-1');
    expect(part(wrapper, 'panel').classes()).toEqual(expect.arrayContaining(['p-1', 'max-md:mt-3']));
});

test('a menu item is a link of a safe address, current or not, and a button of anything else', () => {
    const link = item({ href: '/profile' });
    const current = item({ href: '/profile', current: true });
    const unsafe = item({ href: 'javascript:alert(1)' });
    const submit = item({ type: 'submit' });
    const disabled = item({ href: '/profile', disabled: true });

    expect(link.element.tagName).toBe('A');
    expect(link.attributes('role')).toBe('menuitem');
    expect(link.attributes('href')).toBe('/profile');
    expect(link.attributes('aria-current')).toBeUndefined();
    expect(current.attributes('aria-current')).toBe('page');
    expect(unsafe.element.tagName).toBe('BUTTON');
    expect(submit.element.tagName).toBe('BUTTON');
    expect(submit.attributes('type')).toBe('submit');
    expect(disabled.element.tagName).toBe('BUTTON');
    expect(disabled.attributes('aria-disabled')).toBe('true');
    expect(disabled.attributes('disabled')).toBeDefined();
    expect(disabled.attributes('href')).toBeUndefined();
});

test('a menu separator is a line with the role separator', () => {
    const wrapper = mount(StudeoMenuSeparator);

    expect(wrapper.element.tagName).toBe('HR');
    expect(wrapper.attributes('role')).toBe('separator');
    expect(wrapper.attributes('data-studeo-menu-separator')).toBeDefined();
});
