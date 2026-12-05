import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { expect, test } from 'vitest';
import { StudeoField, StudeoSelect } from '../index';
import { WIRING } from '../components/fieldControl';
import { icons } from '../components/icons';

const OPTIONS = ['Administrator', 'Editor'];
const select = (props: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => mount(StudeoSelect, { props: { label: 'Role', options: OPTIONS, ...props }, ...extra });
const control = (props: Record<string, unknown> = {}) => select(props).find('[data-studeo-select-control]');

/** The options of a select as [value, label, selected, disabled, hidden]. */
function optionsOf(props: Record<string, unknown>): Array<[string, string, boolean, boolean, boolean]> {
    const element = control(props).element as HTMLSelectElement;

    return [...element.options].map((option) => [option.value, option.text.trim(), option.selected, option.disabled, option.hasAttribute('hidden')]);
}

test('a select is one native select inside a root element, with the chevron after it', () => {
    const wrapper = select();

    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.attributes('data-studeo-select')).toBe('');
    expect(wrapper.findAll('[data-studeo-select-control]')).toHaveLength(1);
    expect(wrapper.find('[data-studeo-select-control]').element.tagName).toBe('SELECT');
    expect(wrapper.findAll('[data-studeo-select-chevron]')).toHaveLength(1);
    expect(wrapper.find('[data-studeo-select-chevron]').findAll('svg')).toHaveLength(1);
});

test('the chevron is drawn with the icon that points down', () => {
    const path = select().find('[data-studeo-select-chevron] path').attributes('d');

    expect(icons['chevron-down'][0]).not.toBe('');
    expect(path).toBe(icons['chevron-down'][0]);
});

test('the options are plain texts, whole numbers, or objects with a value and a label', () => {
    expect(optionsOf({ options: ['Administrator', 'Editor'] }).map((option) => option.slice(0, 2))).toEqual([['Administrator', 'Administrator'], ['Editor', 'Editor']]);
    expect(optionsOf({ options: [10, 25, 50] }).map((option) => option.slice(0, 2))).toEqual([['10', '10'], ['25', '25'], ['50', '50']]);
    expect(optionsOf({ options: [{ value: 'admin', label: 'Administrator' }, 'Viewer', { value: 7, label: 'Seven' }] }).map((option) => option.slice(0, 2)))
        .toEqual([['admin', 'Administrator'], ['Viewer', 'Viewer'], ['7', 'Seven']]);
});

test('no options write no option, and the value and the label of an option are text, never markup', () => {
    expect(optionsOf({ options: [] })).toEqual([]);

    const wrapper = select({ options: [{ value: 'a&b<c>', label: '<b>Bold</b>' }] });
    const option = wrapper.find('option');

    expect((option.element as HTMLOptionElement).value).toBe('a&b<c>');
    expect(option.text()).toBe('<b>Bold</b>');
    expect(wrapper.findAll('select b')).toHaveLength(0);
});

test('the option of the value is chosen, by its value and not by its label', () => {
    const shown = (props: Record<string, unknown>) => (control(props).element as HTMLSelectElement).value;
    const options = [{ value: 'admin', label: 'Administrator' }, { value: 'editor', label: 'Editor' }];

    expect(shown({ options, value: 'editor' })).toBe('editor');
    expect(shown({ options, value: 'Editor' })).toBe('admin');
    expect(shown({ options: [10, 25], value: 25 })).toBe('25');
    expect(shown({ options: [10, 25], value: '25' })).toBe('25');
    expect(shown({ options: [1, 0], value: 0 })).toBe('0');
});

test('a placeholder is a first option that cannot be chosen, and is shown while no value is given', () => {
    const [placeholder, ...others] = optionsOf({ options: ['A', 'B'], placeholder: 'Choose a role' });

    expect(placeholder).toEqual(['', 'Choose a role', true, true, true]);
    expect(others.map((option) => option.slice(0, 2))).toEqual([['A', 'A'], ['B', 'B']]);
    expect(optionsOf({ options: ['A'] }).map((option) => option[0])).toEqual(['A']);
    expect(optionsOf({ options: ['A'], placeholder: '' }).map((option) => option[0])).toEqual(['A']);
});

test('a select is named by its label, which belongs to the control', () => {
    const wrapper = select();
    const field = wrapper.find('[data-studeo-select-control]');

    expect(wrapper.find('[data-studeo-label]').text()).toBe('Role');
    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe(field.attributes('id'));
    expect(field.attributes('id')).not.toBe('');
    expect(select({ label: undefined }).findAll('[data-studeo-label]')).toHaveLength(0);
});

test('the state attributes are written on the root only while the props are set', () => {
    expect(select().attributes('data-studeo-invalid')).toBeUndefined();
    expect(select({ error: 'No' }).attributes('data-studeo-invalid')).toBe('');
    expect(select({ disabled: true }).attributes('data-studeo-disabled')).toBe('');
    expect(select({ loading: true }).attributes('data-studeo-loading')).toBe('');
    expect(select().attributes('data-studeo-disabled')).toBeUndefined();
    expect(select().attributes('data-studeo-loading')).toBeUndefined();
});

test('the native control is disabled, and busy while it is loading', () => {
    const element = control({ disabled: true }).element as HTMLSelectElement;

    expect(element.disabled).toBe(true);
    expect(control({ loading: true }).attributes('aria-busy')).toBe('true');
    expect(control().attributes('aria-busy')).toBeUndefined();
    expect((control().element as HTMLSelectElement).disabled).toBe(false);
});

test('a select with an error is invalid, shows the error, and the control is described by it', () => {
    const wrapper = select({ error: 'Choose a role.' });
    const field = wrapper.find('[data-studeo-select-control]');
    const error = wrapper.find('[data-studeo-select-error]');

    expect(field.attributes('aria-invalid')).toBe('true');
    expect(field.attributes('aria-describedby')).toBe(error.attributes('id'));
    expect(error.find('[data-studeo-error]').text()).toBe('Choose a role.');
    expect(error.find('[data-studeo-error]').attributes('role')).toBe('alert');
    expect(control().attributes('aria-invalid')).toBeUndefined();
    expect(select().find('[data-studeo-select-error]').exists()).toBe(false);
});

test('a select is described by its hint, and by the hint and the error together', () => {
    const wrapper = select({ hint: 'What the person may do.', error: 'No.' });
    const id = wrapper.find('[data-studeo-select-control]').attributes('id');

    expect(wrapper.find('[data-studeo-select-control]').attributes('aria-describedby')).toBe(`${id}-hint ${id}-error`);
    expect(wrapper.find(`[id="${id}-hint"]`).text()).toBe('What the person may do.');
    expect(control().attributes('aria-describedby')).toBeUndefined();
});

test('an aria attribute of the author that the state decides is not passed on', () => {
    const field = (attrs: Record<string, unknown>) => select({}, { attrs }).find('[data-studeo-select-control]');

    expect(field({ 'aria-busy': 'true' }).attributes('aria-busy')).toBeUndefined();
    expect(field({ 'aria-invalid': 'true' }).attributes('aria-invalid')).toBeUndefined();
    expect(field({ 'aria-describedby': 'x' }).attributes('aria-describedby')).toBeUndefined();
});

test('the identifier of the author is the identifier of the control, and the label is tied to it', () => {
    const wrapper = select({}, { attrs: { id: 'role' } });

    expect(wrapper.find('[data-studeo-select-control]').attributes('id')).toBe('role');
    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe('role');
});

test('the attributes of the author go to the control, the class to the root, and the control class to the control', () => {
    const wrapper = select({ controlClass: 'ring-1' }, { attrs: { name: 'role', class: 'mt-4' } });
    const field = wrapper.find('[data-studeo-select-control]');

    expect(field.attributes('name')).toBe('role');
    expect(field.classes()).toContain('ring-1');
    expect(field.classes()).not.toContain('mt-4');
    expect(wrapper.classes()).toContain('mt-4');
});

test('an outlined control is filled with the field fill, darkens its border on hover and thickens it while the value is refused', () => {
    const outlined = control().classes();
    const filled = control({ variant: 'filled' }).classes();

    expect(outlined).toContain('bg-(color:--studeo-color-field)');
    expect(outlined).not.toContain('bg-transparent');
    expect(outlined).toContain('hover:border-(color:--studeo-color-text-muted)');
    expect(outlined).toContain('aria-invalid:border-2');
    expect(filled).toContain('bg-(color:--studeo-color-surface)');
    expect(filled).not.toContain('bg-(color:--studeo-color-field)');
});

test('the control is drawn for the size and the variant, without the arrow of the platform', () => {
    expect(control({ size: 'sm' }).classes()).toContain('h-7');
    expect(control().classes()).toContain('h-9');
    expect(control({ size: 'lg' }).classes()).toContain('h-11');
    expect(control().classes()).toContain('border-(color:--studeo-color-border-strong)');
    expect(control({ variant: 'filled' }).classes()).toContain('bg-(color:--studeo-color-surface)');
    expect(control().classes()).toContain('appearance-none');
});

test('the control leaves room for the chevron, and the chevron is where the pointer does not reach it', () => {
    const wrapper = select();

    expect(wrapper.find('[data-studeo-select-control]').classes()).toContain('pr-10');
    expect(wrapper.find('[data-studeo-select-chevron]').classes()).toEqual(expect.arrayContaining(['pointer-events-none', 'right-3']));
});

test('the keyboard focus shows an outline in the colour of the focus ring, and the invalid border and the muted text are drawn', () => {
    const classes = control({ error: 'No' }).classes();

    expect(classes).toContain('focus-visible:outline-(color:--studeo-color-focus-ring)');
    expect(classes).toContain('aria-invalid:border-(color:--studeo-color-danger-text)');
    expect(classes).toContain('disabled:text-(color:--studeo-color-text-muted)');
    expect(control({ loading: true }).classes()).toContain('cursor-progress');
    expect(control().classes()).not.toContain('cursor-progress');
});

test('the user chooses an option: the new value is reported, and the choice stays', async () => {
    const wrapper = select();
    const field = wrapper.find('[data-studeo-select-control]');

    await field.setValue('Editor');

    expect(wrapper.emitted('update:value')).toEqual([['Editor']]);
    expect((field.element as HTMLSelectElement).value).toBe('Editor');
});

test('the value that changes later changes the choice', async () => {
    const wrapper = select({ value: 'Administrator' });

    await wrapper.setProps({ value: 'Editor' });

    expect((wrapper.find('[data-studeo-select-control]').element as HTMLSelectElement).value).toBe('Editor');
});

test('a select in a field takes the identifier, the names and the invalid state of the field, after its own', () => {
    const wiring = { id: 'from-field', describedBy: ['from-field-hint', 'from-field-error'], invalid: true };
    const field = select({ label: undefined, hint: 'Own.' }, { attrs: { [WIRING]: wiring } }).find('[data-studeo-select-control]');

    expect(field.attributes('id')).toBe('from-field');
    expect(field.attributes('aria-describedby')).toBe('from-field-hint from-field-error');
    expect(field.attributes('aria-invalid')).toBe('true');
    expect(field.attributes(WIRING.toLowerCase())).toBeUndefined();
});

test('a field ties its label, its hint and its error to a select in its slot', () => {
    const wrapper = mount(StudeoField, { slots: { default: () => h(StudeoSelect, { options: OPTIONS }), label: 'Role', hint: 'Why.', error: 'No.' } });
    const field = wrapper.find('[data-studeo-select-control]');
    const id = field.attributes('id');

    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe(id);
    expect(field.attributes('aria-describedby')).toBe(`${id}-hint ${id}-error`);
    expect(field.attributes('aria-invalid')).toBe('true');
});

test('two of them in one page that give no identifier get different ones, tied to their labels', () => {
    const both = defineComponent({ render: () => h('div', [h(StudeoSelect, { label: 'A', options: OPTIONS }), h(StudeoSelect, { label: 'B', options: OPTIONS })]) });
    const wrapper = mount(both);
    const [first, second] = wrapper.findAll('[data-studeo-select-control]');
    const [one, two] = wrapper.findAll('[data-studeo-label]');

    expect(first.attributes('id')).not.toBe('');
    expect(first.attributes('id')).not.toBe(second.attributes('id'));
    expect(one.attributes('for')).toBe(first.attributes('id'));
    expect(two.attributes('for')).toBe(second.attributes('id'));
});
