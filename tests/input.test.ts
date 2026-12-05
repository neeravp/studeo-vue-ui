import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { expect, test } from 'vitest';
import { StudeoInput, messagesKey } from '../index';
import { WIRING } from '../components/fieldControl';

const input = (props: Record<string, unknown> = { label: 'Email' }, extra: Record<string, unknown> = {}) => mount(StudeoInput, { props, ...extra });
const control = (props: Record<string, unknown> = { label: 'Email' }) => input(props).find('[data-studeo-input-control]');

test('an input is one native input inside a root element', () => {
    const wrapper = input();
    const field = wrapper.find('[data-studeo-input-control]');

    expect(field.element.tagName).toBe('INPUT');
    expect(field.attributes('type')).toBe('text');
    expect(field.attributes('role')).toBeUndefined();
    expect(wrapper.findAll('[data-studeo-input-control]')).toHaveLength(1);
    expect(wrapper.attributes('data-studeo-input')).toBe('');
});

test('an input takes its kind from the type prop', () => {
    for (const type of ['text', 'email', 'password', 'search', 'tel', 'url', 'number']) {
        expect(control({ label: 'A', type }).attributes('type'), type).toBe(type);
    }
});

test('an input is named by its label, which belongs to the control', () => {
    const wrapper = input();
    const label = wrapper.find('[data-studeo-label]');

    expect(label.text()).toBe('Email');
    expect(label.attributes('for')).toBe(wrapper.find('[data-studeo-input-control]').attributes('id'));
    expect(label.attributes('for')).not.toBe('');
});

test('an input writes no label when it has no label prop, and keeps the control', () => {
    const wrapper = input({});

    expect(wrapper.findAll('[data-studeo-label]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-input-control]')).toHaveLength(1);
});

test('the state attributes are written on the root only while the props are set', () => {
    expect(input().attributes('data-studeo-invalid')).toBeUndefined();
    expect(input({ label: 'A', error: 'No' }).attributes('data-studeo-invalid')).toBe('');
    expect(input({ label: 'A', disabled: true }).attributes('data-studeo-disabled')).toBe('');
    expect(input({ label: 'A', readonly: true }).attributes('data-studeo-readonly')).toBe('');
    expect(input({ label: 'A', loading: true }).attributes('data-studeo-loading')).toBe('');

    for (const name of ['data-studeo-disabled', 'data-studeo-readonly', 'data-studeo-loading']) {
        expect(input().attributes(name), name).toBeUndefined();
    }
});

test('the native control is disabled, and read only while it is read only or loading', () => {
    expect(control({ label: 'A', disabled: true }).attributes('disabled')).toBeDefined();
    expect(control({ label: 'A', readonly: true }).attributes('readonly')).toBeDefined();
    expect(control({ label: 'A', loading: true }).attributes('readonly')).toBeDefined();
    expect(control().attributes('readonly')).toBeUndefined();
    expect(control().attributes('disabled')).toBeUndefined();
});

test('an input is busy while it is loading, and not otherwise', () => {
    expect(control({ label: 'A', loading: true }).attributes('aria-busy')).toBe('true');
    expect(control().attributes('aria-busy')).toBeUndefined();
});

test('an input is invalid and described by its error, which it shows', () => {
    const wrapper = input({ label: 'Email', error: 'Enter a valid email address.' });
    const field = wrapper.find('[data-studeo-input-control]');
    const error = wrapper.find('[data-studeo-input-error]');

    expect(field.attributes('aria-invalid')).toBe('true');
    expect(field.attributes('aria-describedby')).toBe(error.attributes('id'));
    expect(error.text()).toContain('Enter a valid email address.');
    expect(error.find('[data-studeo-error]').attributes('role')).toBe('alert');
});

test('an input is described by its hint, and by the hint and the error together', () => {
    const wrapper = input({ label: 'A', hint: 'Why.', error: 'No.' });
    const field = wrapper.find('[data-studeo-input-control]');
    const id = field.attributes('id');

    expect(field.attributes('aria-describedby')).toBe(`${id}-hint ${id}-error`);
    expect(wrapper.find(`[id="${id}-hint"]`).text()).toBe('Why.');
    expect(wrapper.find(`[id="${id}-error"]`).exists()).toBe(true);
    expect(control({ label: 'A' }).attributes('aria-describedby')).toBeUndefined();
});

test('an aria attribute of the author that the state decides is ignored', () => {
    const field = mount(StudeoInput, { props: { label: 'A' }, attrs: { 'aria-invalid': 'true', 'aria-describedby': 'x', 'aria-busy': 'true' } }).find('[data-studeo-input-control]');

    expect(field.attributes('aria-invalid')).toBeUndefined();
    expect(field.attributes('aria-describedby')).toBeUndefined();
    expect(field.attributes('aria-busy')).toBeUndefined();
});

test('the identifier of the author is the identifier of the control, and the label is tied to it', () => {
    const wrapper = mount(StudeoInput, { props: { label: 'A' }, attrs: { id: 'email' } });

    expect(wrapper.find('[data-studeo-input-control]').attributes('id')).toBe('email');
    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe('email');
});

test('the attributes of the author go to the control, the class to the root, and the control class to the control', () => {
    const wrapper = mount(StudeoInput, { props: { label: 'A', controlClass: 'ring-1' }, attrs: { name: 'email', placeholder: 'you@example.test', autocomplete: 'email', class: 'mt-4' } });
    const field = wrapper.find('[data-studeo-input-control]');

    expect(field.attributes('name')).toBe('email');
    expect(field.attributes('placeholder')).toBe('you@example.test');
    expect(field.attributes('autocomplete')).toBe('email');
    expect(field.classes()).toContain('ring-1');
    expect(wrapper.classes()).toContain('mt-4');
    expect(field.classes()).not.toContain('mt-4');
    expect(wrapper.attributes('name')).toBeUndefined();
});

test('the control is drawn for the size and the variant', () => {
    expect(control({ label: 'A', size: 'sm' }).classes()).toContain('h-7');
    expect(control().classes()).toContain('h-9');
    expect(control({ label: 'A', size: 'lg' }).classes()).toContain('h-11');
    expect(control().classes()).toContain('border-(color:--studeo-color-border-strong)');
    expect(control({ label: 'A', variant: 'filled' }).classes()).toContain('bg-(color:--studeo-color-surface)');
});

test('an outlined control is filled with the field fill, darkens its border on hover and thickens it while the value is refused', () => {
    const outlined = control({ label: 'A' }).classes();
    const filled = control({ label: 'A', variant: 'filled' }).classes();

    expect(outlined).toContain('bg-(color:--studeo-color-field)');
    expect(outlined).not.toContain('bg-transparent');
    expect(outlined).toContain('hover:border-(color:--studeo-color-text-muted)');
    expect(outlined).toContain('aria-invalid:border-2');
    expect(filled).toContain('bg-(color:--studeo-color-surface)');
    expect(filled).not.toContain('bg-(color:--studeo-color-field)');
});

test('the icon is shown before the text, from the prop or from the slot, and the trailing icon after it', () => {
    const wrapper = input({ label: 'Search', icon: 'search', 'icon-trailing': 'info' });

    expect(wrapper.findAll('[data-studeo-icon]')).toHaveLength(2);
    expect(wrapper.find('[data-studeo-input-icon] svg').exists()).toBe(true);
    expect(wrapper.find('[data-studeo-input-icon-trailing] svg').exists()).toBe(true);

    const slotted = mount(StudeoInput, { props: { label: 'A' }, slots: { icon: '<b>!</b>' } });

    expect(slotted.find('[data-studeo-input-icon]').text()).toContain('!');
    expect(input().findAll('[data-studeo-input-icon]')).toHaveLength(0);
});

test('an empty icon name is no icon', () => {
    const wrapper = input({ label: 'A', icon: '', 'icon-trailing': '' });

    expect(wrapper.findAll('[data-studeo-input-icon]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-input-icon-trailing]')).toHaveLength(0);
});

test('the reveal button is added only to a viewable password', () => {
    expect(input({ label: 'P', type: 'password', viewable: true }).findAll('[data-studeo-input-reveal]')).toHaveLength(1);
    expect(input({ label: 'P', type: 'password' }).findAll('[data-studeo-input-reveal]')).toHaveLength(0);
    expect(input({ label: 'P', type: 'text', viewable: true }).findAll('[data-studeo-input-reveal]')).toHaveLength(0);
});

test('the reveal button is a plain button named Show password that is not pressed', () => {
    const button = input({ label: 'P', type: 'password', viewable: true }).find('[data-studeo-input-reveal]');

    expect(button.element.tagName).toBe('BUTTON');
    expect(button.attributes('type')).toBe('button');
    expect(button.attributes('aria-pressed')).toBe('false');
    expect(button.attributes('aria-label')).toBe('Show password');
    expect(button.classes()).not.toContain('bg-(color:--studeo-color-surface)');
});

test('the name of the reveal button comes from the messages of the host, in English by default', () => {
    const wrapper = mount(StudeoInput, { props: { label: 'P', type: 'password', viewable: true }, global: { provide: { [messagesKey as symbol]: { 'input.show-password': 'Toon wachtwoord' } } } });

    expect(wrapper.find('[data-studeo-input-reveal]').attributes('aria-label')).toBe('Toon wachtwoord');
});

test('the reveal button shows the first of its two icons and hides the second, and swaps them when it is pressed', async () => {
    const wrapper = input({ label: 'P', type: 'password', viewable: true });
    const button = wrapper.find('[data-studeo-input-reveal]');
    const icons = () => button.findAll('svg').map((icon) => icon.attributes('hidden') !== undefined);

    expect(icons()).toEqual([false, true]);
    expect(wrapper.find('[data-studeo-input-control]').attributes('type')).toBe('password');

    await button.trigger('click');

    expect(icons()).toEqual([true, false]);
    expect(button.attributes('aria-pressed')).toBe('true');
    expect(wrapper.find('[data-studeo-input-control]').attributes('type')).toBe('text');

    await button.trigger('click');

    expect(button.attributes('aria-pressed')).toBe('false');
    expect(wrapper.find('[data-studeo-input-control]').attributes('type')).toBe('password');
});

test('the reveal button is disabled together with the control', () => {
    expect(input({ label: 'P', type: 'password', viewable: true, disabled: true }).find('[data-studeo-input-reveal]').attributes('disabled')).toBeDefined();
});

test('two inputs on one page get two identifiers', () => {
    const page = mount(defineComponent({ render: () => h('div', [h(StudeoInput, { label: 'A' }), h(StudeoInput, { label: 'B' })]) }));
    const [first, second] = page.findAll('[data-studeo-input-control]').map((field) => field.attributes('id'));

    expect(first).toBeDefined();
    expect(second).toBeDefined();
    expect(first).not.toBe(second);
});

test('an input in a field takes the identifier and the names of the field, after its own, and is invalid while the field shows an error', () => {
    const wiring = { id: 'from-field', describedBy: ['from-field-hint', 'from-field-error'], invalid: true };
    const wrapper = mount(StudeoInput, { props: { label: 'A', hint: 'Own.' }, attrs: { [WIRING]: wiring } });
    const field = wrapper.find('[data-studeo-input-control]');

    expect(field.attributes('id')).toBe('from-field')
    expect(field.attributes('aria-describedby')).toBe('from-field-hint from-field-error');
    expect(field.attributes('aria-invalid')).toBe('true');
    expect(wrapper.attributes('data-studeo-invalid')).toBeUndefined();
    expect(wrapper.attributes(WIRING.toLowerCase())).toBeUndefined();
    expect(field.attributes(WIRING.toLowerCase())).toBeUndefined();
});

test('an input in a field keeps its own hint first, names nothing twice, and keeps the identifier of the author', () => {
    const wiring = { id: 'from-field', describedBy: ['email-hint', 'email-error'], invalid: false };
    const field = mount(StudeoInput, { props: { label: 'A', hint: 'Own.', error: 'No.' }, attrs: { id: 'email', [WIRING]: wiring } }).find('[data-studeo-input-control]');

    expect(field.attributes('id')).toBe('email');
    expect(field.attributes('aria-describedby')).toBe('email-hint email-error');
    expect(field.attributes('aria-invalid')).toBe('true');
});

test('the hint is drawn in the muted colour, from a token', () => {
    const classes = input({ label: 'A', hint: 'Why.' }).find('p').classes();

    expect(classes).toContain('text-(color:--studeo-color-text-muted)');
    expect(classes).toContain('text-sm');
});
