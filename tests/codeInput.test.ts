import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { expect, test, vi } from 'vitest';
import { StudeoCodeInput, StudeoField } from '../index';
import { WIRING } from '../components/fieldControl';

const code = (props: Record<string, unknown> = { label: 'Authentication code' }, extra: Record<string, unknown> = {}) => mount(StudeoCodeInput, { props, ...extra });
const control = (props: Record<string, unknown> = { label: 'Authentication code' }, extra: Record<string, unknown> = {}) => code(props, extra).find('[data-studeo-code-input-control]');

test('a code input is one native text control inside a root element', () => {
    const wrapper = code();
    const field = wrapper.find('[data-studeo-code-input-control]');

    expect(field.element.tagName).toBe('INPUT');
    expect(field.attributes('type')).toBe('text');
    expect(wrapper.findAll('[data-studeo-code-input-control]')).toHaveLength(1);
    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.attributes('data-studeo-code-input')).toBe('');
});

test('a code input is named by its label, which belongs to the control, and writes no label without one', () => {
    const wrapper = code();
    const label = wrapper.find('[data-studeo-label]');
    const id = wrapper.find('[data-studeo-code-input-control]').attributes('id') ?? '';

    expect(label.text()).toBe('Authentication code');
    expect(id).not.toBe('');
    expect(label.attributes('for')).toBe(id);
    expect(code({}).findAll('[data-studeo-label]')).toHaveLength(0);
});

test('the identifier of the author is the identifier of the control, and the root has none', () => {
    const wrapper = code({ label: 'Code' }, { attrs: { id: 'otp' } });

    expect(wrapper.find('[data-studeo-code-input-control]').attributes('id')).toBe('otp');
    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe('otp');
    expect(wrapper.attributes('id')).toBeUndefined();
});

test('a code of six digits is the default, and the browser is told so', () => {
    const field = control();

    expect(field.attributes('maxlength')).toBe('6');
    expect(field.attributes('size')).toBe('6');
    expect(field.attributes('inputmode')).toBe('numeric');
    expect(field.attributes('pattern')).toBe('[0-9]*');
    expect(field.attributes('autocomplete')).toBe('one-time-code');
    expect(field.attributes('spellcheck')).toBe('false');
});

test('the length that it is given is the length of the code, and at least one', () => {
    expect(control({ length: 10 }).attributes('maxlength')).toBe('10');
    expect(control({ length: 10 }).attributes('size')).toBe('10');
    expect(control({ length: 0 }).attributes('maxlength')).toBe('1');
    expect(control({ length: 2.9 }).attributes('maxlength')).toBe('2');
});

test('the alphanumeric kind takes letters and digits, with no pattern of digits', () => {
    const field = control({ kind: 'alphanumeric' });

    expect(field.attributes('inputmode')).toBe('text');
    expect(field.attributes('pattern')).toBeUndefined();
});

test('a kind that it does not know takes digits', () => {
    expect(control({ kind: 'roman' }).attributes('inputmode')).toBe('numeric');
});

test('a code input shows its hint and the control is described by it', () => {
    const wrapper = code({ label: 'Code', hint: 'Six digits.' });
    const field = wrapper.find('[data-studeo-code-input-control]');
    const id = field.attributes('id');

    expect(wrapper.find(`[id="${id}-hint"]`).text()).toBe('Six digits.');
    expect(field.attributes('aria-describedby')).toBe(`${id}-hint`);
});

test('a code input with an error is invalid, shows the error, carries the state and the control is described by it', () => {
    const wrapper = code({ label: 'Code', error: 'Not valid.' });
    const field = wrapper.find('[data-studeo-code-input-control]');
    const error = wrapper.find('[data-studeo-code-input-error]');

    expect(error.find('[data-studeo-error]').text()).toBe('Not valid.');
    expect(error.find('[data-studeo-error]').attributes('role')).toBe('alert');
    expect(error.attributes('id')).toBe(`${field.attributes('id')}-error`);
    expect(field.attributes('aria-invalid')).toBe('true');
    expect(field.attributes('aria-describedby')).toBe(`${field.attributes('id')}-error`);
    expect(wrapper.attributes('data-studeo-invalid')).toBe('');
});

test('the control is described by the hint and the error together', () => {
    const field = code({ label: 'Code', hint: 'H.', error: 'E.' }).find('[data-studeo-code-input-control]');
    const id = field.attributes('id');

    expect(field.attributes('aria-describedby')).toBe(`${id}-hint ${id}-error`);
});

test('a valid code input has no error part, is not invalid and is described by nothing', () => {
    const wrapper = code();
    const field = wrapper.find('[data-studeo-code-input-control]');

    expect(wrapper.find('[data-studeo-code-input-error]').exists()).toBe(false);
    expect(field.attributes('aria-invalid')).toBeUndefined();
    expect(field.attributes('aria-describedby')).toBeUndefined();
    expect(wrapper.attributes('data-studeo-invalid')).toBeUndefined();
});

test('a disabled code input is switched off: the control is disabled and the root carries the state', () => {
    const wrapper = code({ label: 'Code', disabled: true });

    expect((wrapper.find('[data-studeo-code-input-control]').element as HTMLInputElement).disabled).toBe(true);
    expect(wrapper.attributes('data-studeo-disabled')).toBe('');
    expect((control().element as HTMLInputElement).disabled).toBe(false);
    expect(code().attributes('data-studeo-disabled')).toBeUndefined();
});

test('a loading code input is busy, keeps its code and can still be focused', () => {
    const wrapper = code({ label: 'Code', loading: true });
    const field = wrapper.find('[data-studeo-code-input-control]').element as HTMLInputElement;

    expect(field.getAttribute('aria-busy')).toBe('true');
    expect(field.readOnly).toBe(true);
    expect(field.disabled).toBe(false);
    expect(wrapper.attributes('data-studeo-loading')).toBe('');
    expect(control().attributes('aria-busy')).toBeUndefined();
    expect((control().element as HTMLInputElement).readOnly).toBe(false);
    expect(code().attributes('data-studeo-loading')).toBeUndefined();
});

test('the attributes of the author go to the control, the class to the root', () => {
    const wrapper = code({ label: 'Code' }, { attrs: { name: 'otp', class: 'extra' } });

    expect(wrapper.find('[data-studeo-code-input-control]').attributes('name')).toBe('otp');
    expect(wrapper.attributes('name')).toBeUndefined();
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['extra', 'flex']));
    expect(wrapper.find('[data-studeo-code-input-control]').classes()).not.toContain('extra');
});

test('an attribute of the author replaces a default of the control, but not one that the contract sets', () => {
    const field = control({ label: 'Code' }, { attrs: { autocomplete: 'off', 'aria-invalid': 'true', 'aria-busy': 'true', 'aria-describedby': 'x' } });

    expect(field.attributes('autocomplete')).toBe('off');
    expect(field.attributes('aria-invalid')).toBeUndefined();
    expect(field.attributes('aria-busy')).toBeUndefined();
    expect(field.attributes('aria-describedby')).toBeUndefined();
});

test('a listener of the author is on the control, and receives what is typed', async () => {
    const listener = vi.fn();
    const field = control({ label: 'Code' }, { attrs: { onInput: listener } });

    await field.setValue('123456');

    expect(listener).toHaveBeenCalledTimes(1);
    expect((field.element as HTMLInputElement).value).toBe('123456');
});

test('the control class of the author is on the control, after its own classes, and not on the root', () => {
    const wrapper = code({ label: 'Code', controlClass: 'extra' });
    const classes = wrapper.find('[data-studeo-code-input-control]').classes();

    expect(classes).toEqual(expect.arrayContaining(['extra', 'h-11']));
    expect(wrapper.classes()).not.toContain('extra');
});

test('the control is a large control drawn as a line under each character', () => {
    const classes = control().classes();

    expect(classes).toEqual(expect.arrayContaining([
        'h-11', 'rounded-(--studeo-radius-control)', 'self-start', 'px-3', 'py-0', 'border-0',
        'bg-(color:--studeo-color-field)', 'text-(color:--studeo-color-text)',
        'font-(family-name:--studeo-font-family-mono)', 'text-lg', 'tracking-[1ch]',
        'bg-size-[2ch_2px]', 'bg-left-bottom', 'bg-repeat-x', 'bg-origin-content', 'bg-clip-content',
        'focus-visible:outline-(color:--studeo-color-focus-ring)',
    ]));
    expect(classes).not.toContain('bg-(color:--studeo-color-surface)');
    expect(classes).not.toContain('text-center');
});

test('the width comes from the length of the code, through the variable that the root sets', () => {
    const variable = (props: Record<string, unknown>) => (code(props).element as HTMLElement).style.getPropertyValue('--studeo-code-length');

    expect(control().classes()).toContain('w-[calc(var(--studeo-code-length,6)*2ch+--spacing(6))]');
    expect(variable({})).toBe('6');
    expect(variable({ length: 10 })).toBe('10');
    expect(variable({ length: 0 })).toBe('1');
});

test('the lines are drawn in the colour of an error while it is invalid, and in the strong border colour otherwise', () => {
    const invalid = control({ label: 'Code', error: 'No' }).classes().join(' ');
    const valid = control().classes().join(' ');

    expect(invalid).toContain('var(--studeo-color-danger-text)_0_1ch');
    expect(invalid).not.toContain('var(--studeo-color-border-strong)_0_1ch');
    expect(valid).toContain('var(--studeo-color-border-strong)_0_1ch');
    expect(valid).not.toContain('var(--studeo-color-danger-text)_0_1ch');
});

test('the hint is drawn in the muted colour, from a token', () => {
    const classes = code({ label: 'Code', hint: 'H.' }).find('p').classes();

    expect(classes).toContain('text-(color:--studeo-color-text-muted)');
    expect(classes).toContain('text-sm');
});

test('a label, a hint and an error are text, never markup', () => {
    const wrapper = code({ label: '<script>x</script>', hint: '<b>h</b>', error: '<i>e</i>' });

    expect(wrapper.findAll('script, b, i')).toHaveLength(0);
    expect(wrapper.html()).toContain('&lt;script&gt;');
});

test('a code input in a field takes the identifier, the names and the invalid state of the field, after its own', () => {
    const wiring = { id: 'from-field', describedBy: ['from-field-hint', 'from-field-error'], invalid: true };
    const field = control({ hint: 'Own.' }, { attrs: { [WIRING]: wiring } });

    expect(field.attributes('id')).toBe('from-field');
    expect(field.attributes('aria-describedby')).toBe('from-field-hint from-field-error');
    expect(field.attributes('aria-invalid')).toBe('true');
    expect(field.classes().join(' ')).toContain('var(--studeo-color-danger-text)_0_1ch');
    expect(field.attributes(WIRING.toLowerCase())).toBeUndefined();
});

test('a field ties its label, its hint and its error to a code input in its slot', () => {
    const wrapper = mount(StudeoField, { slots: { default: () => h(StudeoCodeInput), label: 'Code', hint: 'Why.', error: 'No.' } });
    const field = wrapper.find('[data-studeo-code-input-control]');
    const id = field.attributes('id');

    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe(id);
    expect(field.attributes('aria-describedby')).toBe(`${id}-hint ${id}-error`);
    expect(field.attributes('aria-invalid')).toBe('true');
});

test('two of them in one page that give no identifier get different ones, tied to their labels', () => {
    const both = defineComponent({ render: () => h('div', [h(StudeoCodeInput, { label: 'A' }), h(StudeoCodeInput, { label: 'B' })]) });
    const wrapper = mount(both);
    const [first, second] = wrapper.findAll('[data-studeo-code-input-control]');
    const [one, two] = wrapper.findAll('[data-studeo-label]');

    expect(first.attributes('id')).not.toBe('');
    expect(first.attributes('id')).not.toBe(second.attributes('id'));
    expect(one.attributes('for')).toBe(first.attributes('id'));
    expect(two.attributes('for')).toBe(second.attributes('id'));
});

const element = (wrapper: ReturnType<typeof code>) => wrapper.find('[data-studeo-code-input-control]').element as HTMLInputElement;

test('the value that the host binds is the value of the control', () => {
    expect(element(code({ modelValue: '123' })).value).toBe('123');
    expect(element(code({ modelValue: '' })).value).toBe('');
});

test('without a bound value the value of the author is the value of the control, and the bound value wins over it', () => {
    expect(element(code({}, { attrs: { value: '999' } })).value).toBe('999');
    expect(element(code({ modelValue: '123' }, { attrs: { value: '999' } })).value).toBe('123');
});

test('what the user types is reported with update:modelValue', async () => {
    const wrapper = code();

    await wrapper.find('[data-studeo-code-input-control]').setValue('123456');

    expect(wrapper.emitted('update:modelValue')).toEqual([['123456']]);
});

test('a bound value that changes later changes the control', async () => {
    const wrapper = code({ modelValue: '1' });

    await wrapper.setProps({ modelValue: '12' });

    expect(element(wrapper).value).toBe('12');
});

test('nothing is reported while an input method composes, and the end of the composition reports the value', () => {
    const wrapper = code();
    const field = element(wrapper);

    field.value = 'a';
    field.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    field.dispatchEvent(new Event('compositionend', { bubbles: true }));

    expect(wrapper.emitted('update:modelValue')).toEqual([['a']]);
});

test('a listener of the author is still called when the value is bound', async () => {
    const listener = vi.fn();
    const wrapper = code({ modelValue: '' }, { attrs: { onInput: listener } });

    await wrapper.find('[data-studeo-code-input-control]').setValue('1');

    expect(listener).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('update:modelValue')).toEqual([['1']]);
});

test('a parent that binds it with v-model follows what is typed, and can clear it', async () => {
    const value = ref('');
    const parent = defineComponent({ render: () => h(StudeoCodeInput, { modelValue: value.value, 'onUpdate:modelValue': (next: string) => (value.value = next) }) });
    const wrapper = mount(parent);
    const field = wrapper.find('[data-studeo-code-input-control]');

    await field.setValue('42');

    expect(value.value).toBe('42');

    value.value = '';
    await nextTick();

    expect((field.element as HTMLInputElement).value).toBe('');
});
