import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { expect, test } from 'vitest';
import { StudeoCheckbox } from '../index';

const checkbox = (props: Record<string, unknown> = { label: 'Remember me' }, extra: Record<string, unknown> = {}) => mount(StudeoCheckbox, { props, ...extra });
const control = (props: Record<string, unknown> = { label: 'Remember me' }) => checkbox(props).find('[data-studeo-checkbox-control]');

test('a checkbox is one native checkbox inside a root element, with a drawn box', () => {
    const wrapper = checkbox();
    const field = wrapper.find('[data-studeo-checkbox-control]');

    expect(field.element.tagName).toBe('INPUT');
    expect(field.attributes('type')).toBe('checkbox');
    expect(field.attributes('role')).toBeUndefined();
    expect(wrapper.findAll('[data-studeo-checkbox-control]')).toHaveLength(1);
    expect(wrapper.attributes('data-studeo-checkbox')).toBe('');
    expect(wrapper.find('[data-studeo-checkbox-box]').attributes('aria-hidden')).toBe('true');
});

test('the box follows the control, so that the classes that read the state of the control reach it', () => {
    const box = checkbox().find('[data-studeo-checkbox-box]').element;

    expect(box.previousElementSibling?.hasAttribute('data-studeo-checkbox-control')).toBe(true);
});

test('a checkbox is named by its label, which belongs to the control', () => {
    const wrapper = checkbox({ label: 'Email me' });
    const label = wrapper.find('[data-studeo-label]');
    const id = wrapper.find('[data-studeo-checkbox-control]').attributes('id') ?? '';

    expect(label.text()).toBe('Email me');
    expect(wrapper.find('[data-studeo-checkbox-label]').text()).toContain('Email me');
    expect(label.attributes('for')).toBe(id);
    expect(id).not.toBe('');
});

test('the text of the label comes from the slot when there is no label prop, and the prop wins when both are given', () => {
    const fromSlot = checkbox({}, { slots: { default: 'I accept the <b>terms</b>' } });
    const both = checkbox({ label: 'Prop' }, { slots: { default: 'Slot' } });

    expect(fromSlot.find('[data-studeo-label]').text()).toBe('I accept the terms');
    expect(both.find('[data-studeo-label]').text()).toBe('Prop');
});

test('the state attributes are written on the root only while the props are set', () => {
    const root = (props: Record<string, unknown>) => checkbox({ label: 'A', ...props });

    expect(root({}).attributes('data-studeo-checked')).toBeUndefined();
    expect(root({ checked: true }).attributes('data-studeo-checked')).toBe('');
    expect(root({ indeterminate: true }).attributes('data-studeo-indeterminate')).toBe('');
    expect(root({ disabled: true }).attributes('data-studeo-disabled')).toBe('');
    expect(root({ error: 'No' }).attributes('data-studeo-invalid')).toBe('');
    expect(root({}).attributes('data-studeo-invalid')).toBeUndefined();
});

test('the native control is checked and disabled by the props', () => {
    const on = control({ label: 'A', checked: true }).element as HTMLInputElement;
    const off = control().element as HTMLInputElement;
    const disabled = control({ label: 'A', disabled: true }).element as HTMLInputElement;

    expect(on.checked).toBe(true);
    expect(off.checked).toBe(false);
    expect(disabled.disabled).toBe(true);
    expect(off.disabled).toBe(false);
});

test('an indeterminate checkbox says mixed and is mixed in the element itself, and is not otherwise', () => {
    const mixed = control({ label: 'A', indeterminate: true });
    const plain = control();

    expect(mixed.attributes('aria-checked')).toBe('mixed');
    expect((mixed.element as HTMLInputElement).indeterminate).toBe(true);
    expect(plain.attributes('aria-checked')).toBeUndefined();
    expect((plain.element as HTMLInputElement).indeterminate).toBe(false);
});

test('an aria-checked of the author is ignored, because the state is the control and the prop', () => {
    expect(control({ label: 'A', 'aria-checked': 'true' }).attributes('aria-checked')).toBeUndefined();
});

test('a checkbox with an error is invalid, shows the error, and the control is described by it', () => {
    const wrapper = checkbox({ label: 'Terms', error: 'You must accept.' });
    const field = wrapper.find('[data-studeo-checkbox-control]');
    const error = wrapper.find('[data-studeo-checkbox-error]');

    expect(field.attributes('aria-invalid')).toBe('true');
    expect(field.attributes('aria-describedby')).toBe(error.attributes('id'));
    expect(error.text()).toContain('You must accept.');
    expect(error.find('[data-studeo-error]').attributes('role')).toBe('alert');
});

test('a checkbox is described by its hint, and by the hint and the error together, and by nothing without them', () => {
    const wrapper = checkbox({ label: 'A', hint: 'Why.', error: 'No.' });
    const field = wrapper.find('[data-studeo-checkbox-control]');
    const id = field.attributes('id');

    expect(field.attributes('aria-describedby')).toBe(`${id}-hint ${id}-error`);
    expect(wrapper.find(`[id="${id}-hint"]`).text()).toBe('Why.');
    expect(wrapper.find(`[id="${id}-error"]`).exists()).toBe(true);
    expect(wrapper.find('[data-studeo-checkbox-label]').text()).toContain('Why.');
    expect(control().attributes('aria-describedby')).toBeUndefined();
    expect(control().attributes('aria-invalid')).toBeUndefined();
    expect(checkbox().find('[data-studeo-checkbox-error]').exists()).toBe(false);
});

test('the identifier of the author is the identifier of the control, and the label is tied to it', () => {
    const wrapper = checkbox({ label: 'A' }, { attrs: { id: 'terms' } });

    expect(wrapper.find('[data-studeo-checkbox-control]').attributes('id')).toBe('terms');
    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe('terms');
});

test('the attributes of the author go to the control, the class to the root, and the control class to the control', () => {
    const wrapper = checkbox({ label: 'A', controlClass: 'ring-1' }, { attrs: { name: 'remember', value: '1', class: 'mt-4' } });
    const field = wrapper.find('[data-studeo-checkbox-control]');

    expect(field.attributes('name')).toBe('remember');
    expect(field.attributes('value')).toBe('1');
    expect(field.classes()).toContain('ring-1');
    expect(field.classes()).not.toContain('mt-4');
    expect(wrapper.classes()).toContain('mt-4');
});

test('the user turns it on and off: the root follows, and the new value is reported', async () => {
    const wrapper = checkbox();
    const field = wrapper.find('[data-studeo-checkbox-control]');

    await field.setValue(true);

    expect(wrapper.attributes('data-studeo-checked')).toBe('');
    expect(wrapper.emitted('update:checked')).toEqual([[true]]);

    await field.setValue(false);

    expect(wrapper.attributes('data-studeo-checked')).toBeUndefined();
    expect(wrapper.emitted('update:checked')).toEqual([[true], [false]]);
});

test('a change by the user ends the indeterminate state, in the root, in aria-checked and in the element', async () => {
    const wrapper = checkbox({ label: 'A', indeterminate: true });
    const field = wrapper.find('[data-studeo-checkbox-control]');

    await field.setValue(true);

    expect(wrapper.attributes('data-studeo-indeterminate')).toBeUndefined();
    expect(field.attributes('aria-checked')).toBeUndefined();
    expect((field.element as HTMLInputElement).indeterminate).toBe(false);
    expect(wrapper.emitted('update:indeterminate')).toEqual([[false]]);
});

test('the props that change later change the checkbox', async () => {
    const wrapper = checkbox();
    const field = wrapper.find('[data-studeo-checkbox-control]');

    await wrapper.setProps({ checked: true, indeterminate: true });

    expect(wrapper.attributes('data-studeo-checked')).toBe('');
    expect((field.element as HTMLInputElement).checked).toBe(true);
    expect((field.element as HTMLInputElement).indeterminate).toBe(true);
    expect(field.attributes('aria-checked')).toBe('mixed');

    await wrapper.setProps({ checked: false, indeterminate: false });

    expect(wrapper.attributes('data-studeo-checked')).toBeUndefined();
    expect((field.element as HTMLInputElement).indeterminate).toBe(false);
});

test('the check and the minus are two icons that the control state shows, and the box is drawn from tokens', () => {
    const wrapper = checkbox();
    const icons = wrapper.findAll('[data-studeo-icon]');

    expect(icons).toHaveLength(2);
    expect(icons[0].classes()).toContain('peer-checked:visible');
    expect(icons[1].classes()).toContain('peer-indeterminate:visible');
    expect(wrapper.find('[data-studeo-checkbox-box]').classes()).toContain('rounded-(--studeo-radius-control)');
});

test('an invalid checkbox draws its box in the colour of an error', () => {
    expect(checkbox({ label: 'A', error: 'No' }).find('[data-studeo-checkbox-box]').classes()).toContain('border-(color:--studeo-color-danger-text)');
    expect(checkbox().find('[data-studeo-checkbox-box]').classes()).not.toContain('border-(color:--studeo-color-danger-text)');
});

test('two of them in one page that give no identifier get different ones, tied to their labels', () => {
    const both = defineComponent({ render: () => h('div', [h(StudeoCheckbox, { label: 'A' }), h(StudeoCheckbox, { label: 'B' })]) });
    const wrapper = mount(both);
    const [first, second] = wrapper.findAll('[data-studeo-checkbox-control]');
    const [one, two] = wrapper.findAll('[data-studeo-label]');

    expect(first.attributes('id')).not.toBe('');
    expect(first.attributes('id')).not.toBe(second.attributes('id'));
    expect(one.attributes('for')).toBe(first.attributes('id'));
    expect(two.attributes('for')).toBe(second.attributes('id'));
});

test('the hint is drawn in the muted colour, from a token', () => {
    const classes = checkbox({ label: 'A', hint: 'Why.' }).find('p').classes();

    expect(classes).toContain('text-(color:--studeo-color-text-muted)');
    expect(classes).toContain('text-sm');
});
