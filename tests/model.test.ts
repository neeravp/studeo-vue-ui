import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref, type Component } from 'vue';
import { describe, expect, test, vi } from 'vitest';
import { StudeoCheckbox, StudeoInput, StudeoSelect, StudeoSwitch } from '../index';

const OPTIONS = [{ value: 'admin', label: 'Administrator' }, { value: 'editor', label: 'Editor' }, 'Viewer'];

/** A parent that binds the component the way a page does: `v-model="state"`. */
function bound<T>(component: Component, state: ReturnType<typeof ref<T>>, props: Record<string, unknown> = {}) {
    const parent = defineComponent({ render: () => h(component, { ...props, modelValue: state.value, 'onUpdate:modelValue': (next: T) => (state.value = next) }) });

    return mount(parent);
}

describe('the input', () => {
    const input = (props: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => mount(StudeoInput, { props: { label: 'Email', ...props }, ...extra });
    const field = (wrapper: ReturnType<typeof input>) => wrapper.find('[data-studeo-input-control]');
    const valueOf = (wrapper: ReturnType<typeof input>) => (field(wrapper).element as HTMLInputElement).value;

    test('the value that the host binds is the value of the control', () => {
        expect(valueOf(input({ modelValue: 'a@b.c' }))).toBe('a@b.c');
        expect(valueOf(input({ modelValue: '' }))).toBe('');
    });

    test('without a bound value the value of the author is the value of the control, and the bound value wins over it', () => {
        expect(valueOf(input({}, { attrs: { value: 'x' } }))).toBe('x');
        expect(valueOf(input({ modelValue: 'y' }, { attrs: { value: 'x' } }))).toBe('y');
    });

    test('what the user types is reported with update:modelValue', async () => {
        const wrapper = input();

        await field(wrapper).setValue('abc');

        expect(wrapper.emitted('update:modelValue')).toEqual([['abc']]);
    });

    test('a bound value that changes later changes the control', async () => {
        const wrapper = input({ modelValue: 'a' });

        await wrapper.setProps({ modelValue: 'ab' });

        expect(valueOf(wrapper)).toBe('ab');
    });

    test('nothing is reported while an input method composes, and the end of the composition reports the value', () => {
        const wrapper = input();
        const element = field(wrapper).element as HTMLInputElement;

        element.value = 'n';
        element.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));

        expect(wrapper.emitted('update:modelValue')).toBeUndefined();

        element.dispatchEvent(new Event('compositionend', { bubbles: true }));

        expect(wrapper.emitted('update:modelValue')).toEqual([['n']]);
    });

    test('a listener of the author is still called when the value is bound', async () => {
        const listener = vi.fn();
        const wrapper = input({ modelValue: '' }, { attrs: { onInput: listener } });

        await field(wrapper).setValue('1');

        expect(listener).toHaveBeenCalledTimes(1);
        expect(wrapper.emitted('update:modelValue')).toEqual([['1']]);
    });

    test('a parent that binds it with v-model follows what is typed, and can clear it', async () => {
        const state = ref('');
        const wrapper = bound(StudeoInput, state, { label: 'Email' });

        await wrapper.find('[data-studeo-input-control]').setValue('x@y.z');

        expect(state.value).toBe('x@y.z');

        state.value = '';
        await nextTick();

        expect((wrapper.find('[data-studeo-input-control]').element as HTMLInputElement).value).toBe('');
    });

    test('the password that is revealed keeps the bound value', async () => {
        const state = ref('secret');
        const wrapper = bound(StudeoInput, state, { label: 'Password', type: 'password', viewable: true });

        await wrapper.find('[data-studeo-input-reveal]').trigger('click');

        expect((wrapper.find('[data-studeo-input-control]').element as HTMLInputElement).value).toBe('secret');
        expect(wrapper.find('[data-studeo-input-control]').attributes('type')).toBe('text');
    });
});

describe.each([['the checkbox', StudeoCheckbox, 'data-studeo-checkbox'], ['the switch', StudeoSwitch, 'data-studeo-switch']] as Array<[string, Component, string]>)('%s', (_name, component, root) => {
    const toggle = (props: Record<string, unknown> = {}) => mount(component, { props: { label: 'A', ...props } });
    const control = (wrapper: ReturnType<typeof toggle>) => wrapper.find(`[${root}-control]`);
    const checked = (wrapper: ReturnType<typeof toggle>) => (control(wrapper).element as HTMLInputElement).checked;

    test('the value that the host binds is the state, in the control and on the root', () => {
        const on = toggle({ modelValue: true });
        const off = toggle({ modelValue: false });

        expect(checked(on)).toBe(true);
        expect(on.attributes('data-studeo-checked')).toBe('');
        expect(checked(off)).toBe(false);
        expect(off.attributes('data-studeo-checked')).toBeUndefined();
    });

    test('the bound value wins over the prop checked, and without it the prop checked is the start', () => {
        expect(checked(toggle({ modelValue: false, checked: true }))).toBe(false);
        expect(checked(toggle({ modelValue: true, checked: false }))).toBe(true);
        expect(checked(toggle({ checked: true }))).toBe(true);
    });

    test('the user turns it on and off: the new value is reported with update:modelValue and with update:checked', async () => {
        const wrapper = toggle();

        await control(wrapper).setValue(true);
        await control(wrapper).setValue(false);

        expect(wrapper.emitted('update:modelValue')).toEqual([[true], [false]]);
        expect(wrapper.emitted('update:checked')).toEqual([[true], [false]]);
    });

    test('a bound value that changes later changes the state', async () => {
        const wrapper = toggle({ modelValue: false });

        await wrapper.setProps({ modelValue: true });

        expect(checked(wrapper)).toBe(true);
        expect(wrapper.attributes('data-studeo-checked')).toBe('');

        await wrapper.setProps({ modelValue: false });

        expect(checked(wrapper)).toBe(false);
        expect(wrapper.attributes('data-studeo-checked')).toBeUndefined();
    });

    test('a bound value that goes away leaves the state as it is', async () => {
        const wrapper = toggle({ modelValue: true });

        await wrapper.setProps({ modelValue: undefined });

        expect(checked(wrapper)).toBe(true);
    });

    test('a parent that binds it with v-model follows the user, and can turn it off', async () => {
        const state = ref(false);
        const wrapper = bound(component, state, { label: 'A' });

        await wrapper.find(`[${root}-control]`).setValue(true);

        expect(state.value).toBe(true);

        state.value = false;
        await nextTick();

        expect((wrapper.find(`[${root}-control]`).element as HTMLInputElement).checked).toBe(false);
        expect(wrapper.find(`[${root}]`).attributes('data-studeo-checked')).toBeUndefined();
    });
});

test('a bound indeterminate checkbox ends its mixed state when the user changes it, and the value is reported', async () => {
    const state = ref(false);
    const wrapper = bound(StudeoCheckbox, state, { label: 'A', indeterminate: true });

    await wrapper.find('[data-studeo-checkbox-control]').setValue(true);

    expect(state.value).toBe(true);
    expect(wrapper.find('[data-studeo-checkbox]').attributes('data-studeo-indeterminate')).toBeUndefined();
});

describe('the select', () => {
    const select = (props: Record<string, unknown> = {}) => mount(StudeoSelect, { props: { label: 'Role', options: OPTIONS, ...props } });
    const control = (wrapper: ReturnType<typeof select>) => wrapper.find('[data-studeo-select-control]');
    const valueOf = (wrapper: ReturnType<typeof select>) => (control(wrapper).element as HTMLSelectElement).value;

    test('the value that the host binds is the chosen option, by its value, as a text or a number', () => {
        expect(valueOf(select({ modelValue: 'editor' }))).toBe('editor');
        expect(valueOf(select({ options: [10, 25, 50], modelValue: 25 }))).toBe('25');
        expect(valueOf(select({ options: [1, 0], modelValue: 0 }))).toBe('0');
    });

    test('the bound value wins over the prop value, and without it the prop value is the start', () => {
        expect(valueOf(select({ modelValue: 'editor', value: 'admin' }))).toBe('editor');
        expect(valueOf(select({ value: 'editor' }))).toBe('editor');
    });

    test('the user chooses an option: the new value is reported with update:modelValue and with update:value', async () => {
        const wrapper = select();

        await control(wrapper).setValue('editor');

        expect(wrapper.emitted('update:modelValue')).toEqual([['editor']]);
        expect(wrapper.emitted('update:value')).toEqual([['editor']]);
    });

    test('a bound value that changes later changes the choice', async () => {
        const wrapper = select({ modelValue: 'admin' });

        await wrapper.setProps({ modelValue: 'editor' });

        expect(valueOf(wrapper)).toBe('editor');
    });

    test('a bound value that goes away leaves the choice as it is', async () => {
        const wrapper = select({ modelValue: 'editor' });

        await wrapper.setProps({ modelValue: undefined });

        expect(valueOf(wrapper)).toBe('editor');
    });

    test('a parent that binds it with v-model follows the choice, and can change it', async () => {
        const state = ref<string>('admin');
        const wrapper = bound(StudeoSelect, state, { label: 'Role', options: OPTIONS });

        await wrapper.find('[data-studeo-select-control]').setValue('Viewer');

        expect(state.value).toBe('Viewer');

        state.value = 'editor';
        await nextTick();

        expect((wrapper.find('[data-studeo-select-control]').element as HTMLSelectElement).value).toBe('editor');
    });
});
