import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { expect, test } from 'vitest';
import { StudeoField, StudeoInput } from '../index';

const field = (slots: Record<string, string>, attrs: Record<string, unknown> = {}) => mount(StudeoField, { slots, attrs });
const withControl = (control = '<input name="email">', extra: Record<string, string> = {}, attrs: Record<string, unknown> = {}) => field({ default: control, ...extra }, attrs);

test('a field is one root element that holds the label, the control, the hint and the error in that order', () => {
    const wrapper = withControl('<input name="email">', { label: 'Email', hint: 'We never share it.', error: 'Enter a valid email address.' });
    const order = [...wrapper.element.children].map((child) => child.tagName.toLowerCase());

    expect(wrapper.findAll('[data-studeo-field]')).toHaveLength(1);
    expect(wrapper.attributes('data-studeo-field')).toBe('');
    expect(order).toEqual(['label', 'input', 'p', 'div']);
});

test('the label is tied to the control by the identifier of the control', () => {
    const wrapper = withControl('<input id="email" name="email">', { label: 'Email' });
    const label = wrapper.find('[data-studeo-label]');

    expect(label.attributes('for')).toBe('email');
    expect(label.text()).toBe('Email');
});

test('a control without an identifier gets one, and the label, the hint and the error are tied to it', () => {
    const wrapper = withControl('<input name="email">', { label: 'Email', hint: 'Why.', error: 'No.' });
    const id = wrapper.find('input').attributes('id') ?? '';

    expect(id).not.toBe('');
    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe(id);
    expect(wrapper.find(`[id="${id}-hint"]`).text()).toBe('Why.');
    expect(wrapper.find(`[id="${id}-error"]`).exists()).toBe(true);
    expect(wrapper.find('input').attributes('aria-describedby')).toBe(`${id}-hint ${id}-error`);
});

test('the control is described by the hint that shows, and is not invalid without an error', () => {
    const wrapper = withControl('<input id="email">', { hint: 'We never share it.' });

    expect(wrapper.find('input').attributes('aria-describedby')).toBe('email-hint');
    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();
    expect(wrapper.attributes('data-studeo-invalid')).toBeUndefined();
});

test('the field and the control are invalid while the error shows, and the error is shown', () => {
    const wrapper = withControl('<input id="email">', { error: 'Enter a valid email address.' });

    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('email-error');
    expect(wrapper.attributes('data-studeo-invalid')).toBe('');
    expect(wrapper.find('[data-studeo-error]').text()).toContain('Enter a valid email address.');
    expect(wrapper.find('[data-studeo-error]').attributes('role')).toBe('alert');
});

test('nothing is written for a label, a hint or an error that was not given', () => {
    const wrapper = withControl('<input id="email">');

    expect(wrapper.findAll('[data-studeo-label]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-error]')).toHaveLength(0);
    expect(wrapper.findAll('p')).toHaveLength(0);
    expect(wrapper.find('input').attributes('aria-describedby')).toBeUndefined();
});

test('a control of the package that sits in the slot is wired', () => {
    const wrapper = mount(StudeoField, { slots: { default: () => h(StudeoInput, { type: 'email' }), label: 'Email', hint: 'Why.' } });
    const control = wrapper.find('[data-studeo-input-control]');

    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe(control.attributes('id'));
    expect(control.attributes('aria-describedby')).toBe(`${control.attributes('id')}-hint`);
    expect(wrapper.find('[data-studeo-input]').attributes('studeowiring')).toBeUndefined();
});

test('the names that the control already has are kept', () => {
    const wrapper = withControl('<input id="email" aria-describedby="note">', { hint: 'Why.' });

    expect(wrapper.find('input').attributes('aria-describedby')).toBe('note email-hint');
});

test('a select and a text area are wired as an input is', () => {
    for (const [control, tag] of [['<select name="s"><option>1</option></select>', 'select'], ['<textarea name="t"></textarea>', 'textarea']]) {
        const wrapper = withControl(control, { label: 'L', error: 'No.' });
        const element = wrapper.find(tag);

        expect(wrapper.find('[data-studeo-label]').attributes('for'), tag).toBe(element.attributes('id'));
        expect(element.attributes('aria-invalid'), tag).toBe('true');
    }
});

test('the label has no target, and the hint and the error no identifiers, when the slot holds no control', () => {
    const wrapper = withControl('<p>No control.</p>', { label: 'L', hint: 'H', error: 'E' });

    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBeUndefined();
    expect(wrapper.findAll('[id]')).toHaveLength(0);
});

test('nothing is written for a slot that is there but empty', () => {
    const wrapper = withControl('<input id="email">', { label: '', hint: '', error: '' });

    expect(wrapper.findAll('[data-studeo-label]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-error]')).toHaveLength(0);
    expect(wrapper.findAll('p')).toHaveLength(0);
    expect(wrapper.find('input').attributes('aria-describedby')).toBeUndefined();
    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();
    expect(wrapper.attributes('data-studeo-invalid')).toBeUndefined();
});

test('a hidden input is not the control of the field', () => {
    const wrapper = withControl('<input type="hidden" name="token"><input id="visible" type="text">', { label: 'L' });

    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe('visible');
    expect(wrapper.find('input[type="hidden"]').attributes('id')).toBeUndefined();
});

test('the class and the attributes of the host go to the root', () => {
    const wrapper = withControl('<input id="e">', {}, { class: 'mt-4', 'data-x': '1' });

    expect(wrapper.classes()).toContain('mt-4');
    expect(wrapper.classes()).toContain('flex');
    expect(wrapper.attributes('data-x')).toBe('1');
});

test('only the first control is wired', () => {
    const wrapper = withControl('<input id="a"><input id="b">', { hint: 'H' });

    expect(wrapper.find('#a').attributes('aria-describedby')).toBe('a-hint');
    expect(wrapper.find('#b').attributes('aria-describedby')).toBeUndefined();
});

test('the wiring follows a hint and an error that appear and disappear', async () => {
    const error = ref<string | null>(null);
    const wrapper = mount(defineComponent({ render: () => h(StudeoField, null, { default: () => h('input', { id: 'email' }), ...(error.value === null ? {} : { error: () => error.value }) }) }));

    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();

    error.value = 'No.';
    await nextTick();

    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
    expect(wrapper.find('[data-studeo-field]').attributes('data-studeo-invalid')).toBe('');

    error.value = null;
    await nextTick();

    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();
    expect(wrapper.find('[data-studeo-field]').attributes('data-studeo-invalid')).toBeUndefined();
});

test('two fields in one page that give no identifier get different ones', () => {
    const both = defineComponent({ render: () => h('div', [h(StudeoField, null, { default: () => h('input', { name: 'a' }) }), h(StudeoField, null, { default: () => h('input', { name: 'b' }) })]) });
    const [first, second] = mount(both).findAll('input');

    expect(first.attributes('id')).not.toBe('');
    expect(first.attributes('id')).not.toBe(second.attributes('id'));
});
