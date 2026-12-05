import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoTextarea, messagesKey } from '../index';

function textarea(props: Record<string, unknown> = {}, slots: Record<string, string> = {}, extra: Record<string, unknown> = {}) {
    return mount(StudeoTextarea, { props, slots, ...extra });
}

const control = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) => textarea(props, slots).find('[data-studeo-textarea-control]');
const counter = (props: Record<string, unknown>, slots: Record<string, string> = {}) => textarea(props, slots).find('[data-studeo-textarea-counter]');

test('a textarea is a native textarea with the part attribute, three rows and the role of a multi-line textbox', () => {
    const element = control({ label: 'About you' });

    expect(element.element.tagName).toBe('TEXTAREA');
    expect(element.attributes('rows')).toBe('3');
    expect(element.attributes('aria-multiline')).toBe('true');
    expect(element.attributes('maxlength')).toBeUndefined();
    expect(element.classes()).toContain('resize-y');
});

test('a textarea is named by its label', () => {
    const wrapper = textarea({ label: 'About you' });
    const label = wrapper.find('label');

    expect(wrapper.findAll('label')).toHaveLength(1);
    expect(label.attributes('for')).toBe(wrapper.find('[data-studeo-textarea-control]').attributes('id'));
    expect(label.text()).toBe('About you');
});

test('a textarea takes the number of rows and the limit of the author, and holds the slot as its text', () => {
    const element = control({ rows: 6, maxlength: 200 }, { default: 'Writes about trains.' });

    expect(element.attributes('rows')).toBe('6');
    expect(element.attributes('maxlength')).toBe('200');
    expect((element.element as HTMLTextAreaElement).value).toBe('Writes about trains.');
});

test('a growing textarea grows with its text up to the number of rows that it is given, and does not resize by hand then', () => {
    const element = control({ grow: true, maxRows: 8 });

    expect(element.classes()).toEqual(expect.arrayContaining(['field-sizing-content', 'resize-none']));
    expect(element.classes()).not.toContain('resize-y');
    expect(element.attributes('style')).toContain('max-height: 8lh');
    expect(control().attributes('style')).toBeUndefined();
});

test('the counter counts the characters under the control, from the text that it holds, and is named in the description', () => {
    const wrapper = textarea({ label: 'About you', maxlength: 200, counter: true }, { default: 'Writes about trains.' });
    const element = wrapper.find('[data-studeo-textarea-control]');
    const count = wrapper.find('[data-studeo-textarea-counter]');

    expect(count.text()).toBe('20 of 200');
    expect(count.attributes('id')).toBeTruthy();
    expect(element.attributes('aria-describedby')).toContain(count.attributes('id'));
});

test('the counter follows what the user types, and says the limit when there is no text', async () => {
    const wrapper = textarea({ maxlength: 200, counter: true });
    const element = wrapper.find('[data-studeo-textarea-control]');

    expect(wrapper.find('[data-studeo-textarea-counter]').text()).toBe('At most 200 characters');

    await element.setValue('Hello');
    expect(wrapper.find('[data-studeo-textarea-counter]').text()).toBe('5 of 200');

    await element.setValue('');
    expect(wrapper.find('[data-studeo-textarea-counter]').text()).toBe('At most 200 characters');
});

test('the counter counts the characters the way the control does, not the bytes', () => {
    expect(counter({ maxlength: 200, counter: true }, { default: 'Café crème' }).text()).toBe('10 of 200');
});

test('the counter follows the value that the host binds', async () => {
    const wrapper = textarea({ maxlength: 200, counter: true, modelValue: 'abc' });

    expect(wrapper.find('[data-studeo-textarea-counter]').text()).toBe('3 of 200');

    await wrapper.setProps({ modelValue: 'abcdef' });
    expect(wrapper.find('[data-studeo-textarea-counter]').text()).toBe('6 of 200');
});

test('there is no counter without a limit, or when it is not asked for', () => {
    expect(counter({ counter: true }).exists()).toBe(false);
    expect(counter({ maxlength: 200 }).exists()).toBe(false);
});

test('what the user types is reported to the host', async () => {
    const wrapper = textarea({ modelValue: '' });

    await wrapper.find('[data-studeo-textarea-control]').setValue('Hello');

    expect(wrapper.emitted('update:modelValue')).toEqual([['Hello']]);
});

test('a textarea shows the hint and the error, marks the control invalid and describes it by both', () => {
    const wrapper = textarea({ label: 'About you', hint: 'A few words.', error: 'This is too long.' });
    const element = wrapper.find('[data-studeo-textarea-control]');
    const error = wrapper.find('[data-studeo-textarea-error]');

    expect(element.attributes('aria-invalid')).toBe('true');
    expect(wrapper.attributes('data-studeo-invalid')).toBe('');
    expect(error.text()).toContain('This is too long.');
    expect(element.attributes('aria-describedby')).toContain(error.attributes('id'));
    expect(element.attributes('aria-describedby')).toContain('-hint');
});

test('a textarea carries the disabled, read-only and loading states, and is busy while it loads', () => {
    expect(textarea({ disabled: true }).attributes('data-studeo-disabled')).toBe('');
    expect(control({ disabled: true }).attributes('disabled')).toBeDefined();
    expect(textarea({ readonly: true }).attributes('data-studeo-readonly')).toBe('');
    expect(control({ readonly: true }).attributes('readonly')).toBeDefined();
    expect(textarea({ loading: true }).attributes('data-studeo-loading')).toBe('');
    expect(control({ loading: true }).attributes('aria-busy')).toBe('true');
    expect(control().attributes('aria-busy')).toBeUndefined();
});

test('a textarea is outlined or filled, and takes the classes of the author for the control', () => {
    expect(control().classes()).toContain('bg-(color:--studeo-color-field)');
    expect(control({ variant: 'filled' }).classes()).toContain('bg-(color:--studeo-color-surface)');
    expect(control({ controlClass: 'min-h-40' }).classes()).toContain('min-h-40');
});

test('the identifier of the author is written once, the class goes to the root and the other attributes to the control', () => {
    const wrapper = textarea({}, {}, { attrs: { id: 'bio', name: 'bio', class: 'mt-4' } });

    expect(wrapper.find('[data-studeo-textarea-control]').attributes('id')).toBe('bio');
    expect(wrapper.html().split(' id="bio"').length - 1).toBe(1);
    expect(wrapper.find('[data-studeo-textarea-control]').attributes('name')).toBe('bio');
    expect(wrapper.classes()).toContain('mt-4');
});

test('the words of the counter come from the messages of the host', () => {
    const dutch = textarea({ maxlength: 200, counter: true }, { default: 'Treinen.' }, {
        global: { provide: { [messagesKey as symbol]: { 'textarea.counter': ':count van :max', 'textarea.limit': 'Hoogstens :max tekens' } } },
    });

    expect(dutch.find('[data-studeo-textarea-counter]').text()).toBe('8 van 200');
});
