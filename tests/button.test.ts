import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoButton } from '../index';

const label = { default: 'Save' };
const button = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = label) => mount(StudeoButton, { props, slots: slots as Record<string, string> });

test('a button is a button of the type button, secondary and medium, named by its content', () => {
    const wrapper = button();

    expect(wrapper.element.tagName).toBe('BUTTON');
    expect(wrapper.text()).toBe('Save');
    expect(wrapper.attributes('type')).toBe('button');
    expect(wrapper.classes()).toContain('bg-(color:--studeo-color-surface)');
    expect(wrapper.classes()).toContain('h-9');

    for (const name of ['disabled', 'aria-busy', 'aria-disabled', 'data-studeo-loading', 'data-studeo-disabled']) {
        expect(wrapper.attributes(name), name).toBeUndefined();
    }
});

test('an idle button passes its type', () => {
    for (const type of ['button', 'submit', 'reset']) {
        expect(button({ type }).attributes('type'), type).toBe(type);
    }
});

test('a button looks as its variant says and is as high as its size says', () => {
    expect(button({ variant: 'primary' }).classes()).toContain('bg-(color:--studeo-color-accent)');
    expect(button({ variant: 'danger' }).classes()).toContain('bg-(color:--studeo-color-danger)');
    expect(button({ variant: 'ghost' }).classes()).toContain('hover:bg-(color:--studeo-color-accent-subtle)');
    expect(button({ size: 'sm' }).classes()).toContain('h-7');
    expect(button({ size: 'lg' }).classes()).toContain('h-11');
});

test('a variant or a size that it does not know gives no look, and the button still renders', () => {
    const wrapper = button({ variant: 'neon', size: 'huge' });

    expect(wrapper.classes()).not.toContain('h-7');
    expect(wrapper.classes()).not.toContain('h-9');
    expect(wrapper.classes()).not.toContain('h-11');
    expect(wrapper.classes()).not.toContain('bg-(color:--studeo-color-accent)');
    expect(wrapper.attributes('data-studeo-button')).toBe('');
});

test('a disabled button is switched off natively and carries the disabled state', () => {
    const wrapper = button({ disabled: true });

    expect(wrapper.attributes('disabled')).toBeDefined();
    expect(wrapper.attributes('data-studeo-disabled')).toBe('');

    for (const name of ['aria-busy', 'aria-disabled', 'data-studeo-loading']) {
        expect(wrapper.attributes(name), name).toBeUndefined();
    }
});

test('a loading button stays focusable, says that it is busy and that it ignores activation', () => {
    const wrapper = button({ loading: true });

    expect(wrapper.attributes('data-studeo-loading')).toBe('');
    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(wrapper.attributes('aria-disabled')).toBe('true');
    expect(wrapper.attributes('disabled')).toBeUndefined();
    expect(wrapper.classes()).toContain('pointer-events-none');
});

test('a loading button does not submit a form, whatever its type', () => {
    for (const type of ['submit', 'reset']) {
        expect(button({ type, loading: true }).attributes('type'), type).toBe('button');
    }
});

test('a button shows its icon before and after the label, each in its own part, at the size of the button', () => {
    const wrapper = button({ size: 'lg', icon: 'check', 'icon-trailing': 'close' });
    const parts = [...wrapper.element.children].map((child) => child.getAttribute('data-studeo-button-icon') ?? child.getAttribute('data-studeo-button-icon-trailing'));

    expect(wrapper.findAll('[data-studeo-button-icon]')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-button-icon-trailing]')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-icon]')).toHaveLength(2);
    expect(wrapper.findAll('.size-5')).toHaveLength(2);
    expect(wrapper.element.firstElementChild?.hasAttribute('data-studeo-button-icon')).toBe(true);
    expect(wrapper.element.lastElementChild?.hasAttribute('data-studeo-button-icon-trailing')).toBe(true);
    expect(parts).toHaveLength(2);
});

test('a button has no part for an icon that is not given', () => {
    const wrapper = button();

    expect(wrapper.findAll('[data-studeo-button-icon]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-button-icon-trailing]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-icon]')).toHaveLength(0);
});

test('an empty icon name is no icon', () => {
    const wrapper = button({ icon: '', 'icon-trailing': '' });

    expect(wrapper.findAll('[data-studeo-button-icon]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-button-icon-trailing]')).toHaveLength(0);
});

test('a slot of an icon is an icon even without a prop, and gets its own part', () => {
    const wrapper = button({}, { default: 'Save', icon: '<b data-before>Before</b>', 'icon-trailing': '<b data-after>After</b>' });

    expect(wrapper.find('[data-studeo-button-icon] [data-before]').exists()).toBe(true);
    expect(wrapper.find('[data-studeo-button-icon-trailing] [data-after]').exists()).toBe(true);
});

test('the content of a slot takes the place of the icon of the same name', () => {
    const wrapper = button({ icon: 'check', 'icon-trailing': 'close' }, { default: 'Save', icon: '<b data-before>Before</b>', 'icon-trailing': '<b data-after>After</b>' });

    expect(wrapper.findAll('[data-before]')).toHaveLength(1);
    expect(wrapper.findAll('[data-after]')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-icon]')).toHaveLength(0);
});

test('attributes, classes and listeners of the host fall through to the root and keep ours', async () => {
    let clicked = 0;
    const wrapper = mount(StudeoButton, { attrs: { class: 'extra', 'aria-label': 'Save the draft', 'data-x': '1', onClick: () => clicked++ }, slots: label });

    await wrapper.trigger('click');

    expect(wrapper.classes()).toContain('extra');
    expect(wrapper.classes()).toContain('inline-flex');
    expect(wrapper.attributes('aria-label')).toBe('Save the draft');
    expect(wrapper.attributes('data-x')).toBe('1');
    expect(wrapper.attributes('data-studeo-button')).toBe('');
    expect(clicked).toBe(1);
});

test('the label of a button is written as text, never as markup', () => {
    const wrapper = mount(StudeoButton, { slots: { default: () => '<script>alert(1)</script>' } });

    expect(wrapper.html()).toContain('&lt;script&gt;');
    expect(wrapper.find('script').exists()).toBe(false);
});

test('a loading button shows a spinner before the label, in its own part, at the size of the button', () => {
    const wrapper = button({ loading: true, size: 'lg' });

    expect(wrapper.findAll('[data-studeo-button-spinner]')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-spinner]')).toHaveLength(1);
    expect(wrapper.find('[data-studeo-spinner]').classes()).toContain('size-5');
    expect(wrapper.element.firstElementChild?.hasAttribute('data-studeo-button-spinner')).toBe(true);
});

test('the spinner takes the place of the icon and of the slot of the icon while the button loads', () => {
    const wrapper = button({ loading: true, icon: 'check' }, { default: 'Save', icon: '<b data-before>Before</b>' });

    expect(wrapper.findAll('[data-studeo-button-spinner]')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-button-icon]')).toHaveLength(0);
    expect(wrapper.findAll('[data-before]')).toHaveLength(0);
});

test('an idle button shows no spinner', () => {
    const wrapper = button({ icon: 'check' });

    expect(wrapper.findAll('[data-studeo-button-spinner]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-spinner]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-button-icon]')).toHaveLength(1);
});
