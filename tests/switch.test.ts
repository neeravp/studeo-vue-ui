import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { expect, test } from 'vitest';
import { StudeoSwitch } from '../index';

const toggle = (props: Record<string, unknown> = { label: 'Notifications' }, extra: Record<string, unknown> = {}) => mount(StudeoSwitch, { props, ...extra });
const control = (props: Record<string, unknown> = { label: 'Notifications' }) => toggle(props).find('[data-studeo-switch-control]');

/** A click that can be cancelled; the answer is whether the component let it through. */
function clickIsAllowed(element: Element): boolean {
    return element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
}

test('a switch is one native checkbox with the role of a switch inside a root element', () => {
    const wrapper = toggle();
    const field = wrapper.find('[data-studeo-switch-control]');

    expect(field.element.tagName).toBe('INPUT');
    expect(field.attributes('type')).toBe('checkbox');
    expect(field.attributes('role')).toBe('switch');
    expect(wrapper.findAll('[data-studeo-switch-control]')).toHaveLength(1);
    expect(wrapper.attributes('data-studeo-switch')).toBe('');
});

test('a switch is named by its label, which belongs to the control', () => {
    const wrapper = toggle({ label: 'Alerts' });
    const id = wrapper.find('[data-studeo-switch-control]').attributes('id') ?? '';

    expect(wrapper.find('[data-studeo-label]').text()).toBe('Alerts');
    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe(id);
    expect(id).not.toBe('');
});

test('the text of the label comes from the slot when there is no label prop, and the prop wins when both are given', () => {
    const fromSlot = toggle({}, { slots: { default: 'Turn on <b>alerts</b>' } });
    const both = toggle({ label: 'Prop' }, { slots: { default: 'Slot' } });

    expect(fromSlot.find('[data-studeo-label]').text()).toBe('Turn on alerts');
    expect(both.find('[data-studeo-label]').text()).toBe('Prop');
});

test('the identifier of the author is the identifier of the control, and the label is tied to it', () => {
    const wrapper = toggle({ label: 'A' }, { attrs: { id: 'alerts' } });

    expect(wrapper.find('[data-studeo-switch-control]').attributes('id')).toBe('alerts');
    expect(wrapper.find('[data-studeo-label]').attributes('for')).toBe('alerts');
});

test('the track and the thumb are drawn, and no assistive technology reads them', () => {
    const wrapper = toggle();

    expect(wrapper.find('[data-studeo-switch-track]').attributes('aria-hidden')).toBe('true');
    expect(wrapper.find('[data-studeo-switch-thumb]').attributes('aria-hidden')).toBe('true');
});

test('the control comes before the track and the thumb, so that the classes that read its state reach them', () => {
    const wrapper = toggle();
    const track = wrapper.find('[data-studeo-switch-track]').element;
    const thumb = wrapper.find('[data-studeo-switch-thumb]').element;

    expect(track.previousElementSibling?.hasAttribute('data-studeo-switch-control')).toBe(true);
    expect(thumb.previousElementSibling).toBe(track);
});

test('a switch is off by default, and on while checked, in the control and on the root', () => {
    const off = toggle();
    const on = toggle({ label: 'A', checked: true });

    expect(off.attributes('data-studeo-checked')).toBeUndefined();
    expect((off.find('[data-studeo-switch-control]').element as HTMLInputElement).checked).toBe(false);
    expect(on.attributes('data-studeo-checked')).toBe('');
    expect((on.find('[data-studeo-switch-control]').element as HTMLInputElement).checked).toBe(true);
});

test('a switch shows its hint with its label in one part, and the control is described by it', () => {
    const wrapper = toggle({ label: 'A', hint: 'Sent by email.' });
    const id = wrapper.find('[data-studeo-switch-control]').attributes('id');

    expect(wrapper.find(`[id="${id}-hint"]`).text()).toBe('Sent by email.');
    expect(wrapper.find('[data-studeo-switch-control]').attributes('aria-describedby')).toBe(`${id}-hint`);
    expect(wrapper.find('[data-studeo-switch-label]').text()).toContain('Sent by email.');
});

test('a switch with an error is invalid, carries the state, shows the error and the control is described by it', () => {
    const wrapper = toggle({ label: 'A', error: 'Turn this on.' });
    const field = wrapper.find('[data-studeo-switch-control]');
    const error = wrapper.find('[data-studeo-switch-error]');

    expect(field.attributes('aria-invalid')).toBe('true');
    expect(wrapper.attributes('data-studeo-invalid')).toBe('');
    expect(field.attributes('aria-describedby')).toBe(error.attributes('id'));
    expect(error.text()).toContain('Turn this on.');
    expect(error.find('[data-studeo-error]').attributes('role')).toBe('alert');
});

test('the control is described by the hint and the error together', () => {
    const wrapper = toggle({ label: 'A', hint: 'H.', error: 'E.' });
    const id = wrapper.find('[data-studeo-switch-control]').attributes('id');

    expect(wrapper.find('[data-studeo-switch-control]').attributes('aria-describedby')).toBe(`${id}-hint ${id}-error`);
});

test('a valid switch has no error part, is not invalid and is described by nothing', () => {
    const wrapper = toggle();

    expect(wrapper.find('[data-studeo-switch-error]').exists()).toBe(false);
    expect(wrapper.attributes('data-studeo-invalid')).toBeUndefined();
    expect(wrapper.find('[data-studeo-switch-control]').attributes('aria-invalid')).toBeUndefined();
    expect(wrapper.find('[data-studeo-switch-control]').attributes('aria-describedby')).toBeUndefined();
});

test('a disabled switch is switched off: the control is disabled and the root carries the state', () => {
    const wrapper = toggle({ label: 'A', disabled: true });

    expect((wrapper.find('[data-studeo-switch-control]').element as HTMLInputElement).disabled).toBe(true);
    expect(wrapper.attributes('data-studeo-disabled')).toBe('');
    expect(toggle().attributes('data-studeo-disabled')).toBeUndefined();
});

test('a loading switch is busy and can still be focused, carries the state and ignores the mouse', () => {
    const wrapper = toggle({ label: 'A', loading: true });
    const field = wrapper.find('[data-studeo-switch-control]');

    expect(field.attributes('aria-busy')).toBe('true');
    expect((field.element as HTMLInputElement).disabled).toBe(false);
    expect(wrapper.attributes('data-studeo-loading')).toBe('');
    expect(field.classes()).toContain('pointer-events-none');
    expect(control().attributes('aria-busy')).toBeUndefined();
    expect(control().classes()).not.toContain('pointer-events-none');
});

test('a loading switch cancels a click, which is what the Space key makes, and reports nothing', () => {
    const loading = toggle({ label: 'A', loading: true });
    const idle = toggle({ label: 'A' }, { attachTo: document.body });

    expect(clickIsAllowed(loading.find('[data-studeo-switch-control]').element)).toBe(false);
    expect(loading.emitted('update:checked')).toBeUndefined();
    expect(clickIsAllowed(idle.find('[data-studeo-switch-control]').element)).toBe(true);

    idle.unmount();
});

test('the attributes of the author go to the control and the class to the root', () => {
    const wrapper = toggle({ label: 'A' }, { attrs: { name: 'notify', value: '1', class: 'mt-4' } });
    const field = wrapper.find('[data-studeo-switch-control]');

    expect(field.attributes('name')).toBe('notify');
    expect(field.attributes('value')).toBe('1');
    expect(field.classes()).not.toContain('mt-4');
    expect(wrapper.classes()).toContain('mt-4');
});

test('the control class is merged after the classes of the control', () => {
    const classes = control({ label: 'A', controlClass: 'ring-1' }).classes();

    expect(classes).toContain('ring-1');
    expect(classes.indexOf('ring-1')).toBeGreaterThan(classes.indexOf('peer'));
});

test('an aria attribute of the author that the state decides is not passed on', () => {
    const field = control({ label: 'A', hint: 'H' });

    expect(toggle({ label: 'A' }, { attrs: { 'aria-busy': 'true', 'aria-invalid': 'true', 'aria-describedby': 'x' } }).find('[data-studeo-switch-control]').attributes('aria-busy')).toBeUndefined();
    expect(toggle({ label: 'A' }, { attrs: { 'aria-invalid': 'true' } }).find('[data-studeo-switch-control]').attributes('aria-invalid')).toBeUndefined();
    expect(toggle({ label: 'A' }, { attrs: { 'aria-describedby': 'x' } }).find('[data-studeo-switch-control]').attributes('aria-describedby')).toBeUndefined();
    expect(field.attributes('aria-describedby')).toContain('-hint');
});

test('the user turns it on and off: the root follows, and the new value is reported', async () => {
    const wrapper = toggle();
    const field = wrapper.find('[data-studeo-switch-control]');

    await field.setValue(true);

    expect(wrapper.attributes('data-studeo-checked')).toBe('');
    expect(wrapper.emitted('update:checked')).toEqual([[true]]);

    await field.setValue(false);

    expect(wrapper.attributes('data-studeo-checked')).toBeUndefined();
    expect(wrapper.emitted('update:checked')).toEqual([[true], [false]]);
});

test('the prop that changes later changes the switch', async () => {
    const wrapper = toggle();

    await wrapper.setProps({ checked: true });

    expect(wrapper.attributes('data-studeo-checked')).toBe('');
    expect((wrapper.find('[data-studeo-switch-control]').element as HTMLInputElement).checked).toBe(true);

    await wrapper.setProps({ checked: false });

    expect(wrapper.attributes('data-studeo-checked')).toBeUndefined();
});

test('two of them in one page that give no identifier get different ones, tied to their labels', () => {
    const both = defineComponent({ render: () => h('div', [h(StudeoSwitch, { label: 'A' }), h(StudeoSwitch, { label: 'B' })]) });
    const wrapper = mount(both);
    const [first, second] = wrapper.findAll('[data-studeo-switch-control]');
    const [one, two] = wrapper.findAll('[data-studeo-label]');

    expect(first.attributes('id')).not.toBe('');
    expect(first.attributes('id')).not.toBe(second.attributes('id'));
    expect(one.attributes('for')).toBe(first.attributes('id'));
    expect(two.attributes('for')).toBe(second.attributes('id'));
});

test('the hint is drawn in the muted colour, from a token', () => {
    const classes = toggle({ label: 'A', hint: 'Why.' }).find('p').classes();

    expect(classes).toContain('text-(color:--studeo-color-text-muted)');
    expect(classes).toContain('text-sm');
});

test('an invalid switch outlines its track in the colour of an error, and a valid one does not', () => {
    const track = (props: Record<string, unknown>) => toggle(props).find('[data-studeo-switch-track]').classes();

    expect(track({ label: 'A', error: 'No' })).toContain('outline-(color:--studeo-color-danger-text)');
    expect(track({ label: 'A' })).not.toContain('outline-(color:--studeo-color-danger-text)');
});
