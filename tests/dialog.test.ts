import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { afterEach, expect, test } from 'vitest';
import { StudeoDialog, messagesKey } from '../index';
import { icons } from '../components/icons';

const mounted: VueWrapper[] = [];

afterEach(() => {
    for (const wrapper of mounted.splice(0)) {
        wrapper.unmount();
    }
});

const slotsOf = (footer?: string) => ({ title: 'Delete account', default: 'This cannot be undone.', ...(footer === undefined ? {} : { footer }) });

/** The same slots as functions, for a dialog that is made with `h`, which warns about a slot that is a plain text. */
const slotFunctions = () => Object.fromEntries(Object.entries(slotsOf()).map(([name, text]) => [name, () => text]));

/** A dialog in the document, so that the browser rules for a modal apply to it. */
const dialog = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = slotsOf(), extra: Record<string, unknown> = {}) => {
    const wrapper = mount(StudeoDialog, { props, slots: slots as Record<string, string>, attachTo: document.body, ...extra });

    mounted.push(wrapper);

    return wrapper;
};

test('a dialog is one native dialog element that holds the title, the body and the close button', () => {
    const wrapper = dialog();

    expect(wrapper.element.tagName).toBe('DIALOG');
    expect(wrapper.attributes('data-studeo-dialog')).toBe('');
    expect(wrapper.attributes('role')).toBeUndefined();
    expect(wrapper.find('[data-studeo-dialog-title]').text()).toBe('Delete account');
    expect(wrapper.find('[data-studeo-dialog-body]').text()).toBe('This cannot be undone.');
    expect(wrapper.findAll('[data-studeo-dialog-close]')).toHaveLength(1);
});

test('the dialog is named by its title', () => {
    const wrapper = dialog();
    const title = wrapper.find('[data-studeo-dialog-title]');

    expect(title.attributes('id')).not.toBe('');
    expect(wrapper.attributes('aria-labelledby')).toBe(title.attributes('id'));
});

test('the identifier of the author is the identifier of the root, and names the title, and is written once', () => {
    const wrapper = dialog({}, slotsOf(), { attrs: { id: 'confirm' } });

    expect(wrapper.attributes('id')).toBe('confirm');
    expect(wrapper.attributes('aria-labelledby')).toBe('confirm-title');
    expect(wrapper.find('[data-studeo-dialog-title]').attributes('id')).toBe('confirm-title');
    expect(wrapper.html().split(' id="confirm"')).toHaveLength(2);
});

test('two dialogs in one page get two different identifiers', () => {
    const page = mount(defineComponent({ render: () => h('div', [h(StudeoDialog, null, slotFunctions()), h(StudeoDialog, null, slotFunctions())]) }), { attachTo: document.body });

    mounted.push(page as unknown as VueWrapper);

    const [first, second] = page.findAll('dialog');

    expect(first.attributes('id')).not.toBe(second.attributes('id'));
    expect(first.find('[data-studeo-dialog-title]').attributes('id')).not.toBe(second.find('[data-studeo-dialog-title]').attributes('id'));
});

test('a dialog is closed unless it is open, and says so', () => {
    const closed = dialog();

    expect((closed.element as HTMLDialogElement).open).toBe(false);
    expect(closed.attributes('data-studeo-open')).toBeUndefined();
    expect(closed.attributes('aria-modal')).toBeUndefined();
});

test('a dialog that is open is open as a modal, and says so', () => {
    const open = dialog({ open: true });

    expect((open.element as HTMLDialogElement).open).toBe(true);
    expect(open.attributes('data-studeo-open')).toBe('');
    expect(open.attributes('aria-modal')).toBe('true');
});

test('the prop opens and closes the dialog while it is mounted', async () => {
    const wrapper = dialog();
    const element = wrapper.element as HTMLDialogElement;

    await wrapper.setProps({ open: true });

    expect(element.open).toBe(true);
    expect(wrapper.attributes('aria-modal')).toBe('true');
    expect(wrapper.attributes('data-studeo-open')).toBe('');

    await wrapper.setProps({ open: false });

    expect(element.open).toBe(false);
    expect(wrapper.attributes('aria-modal')).toBeUndefined();
    expect(wrapper.attributes('data-studeo-open')).toBeUndefined();
});

test('the dialog can be opened again after it was closed', async () => {
    const wrapper = dialog({ open: true });

    await wrapper.setProps({ open: false });
    await wrapper.setProps({ open: true });

    expect((wrapper.element as HTMLDialogElement).open).toBe(true);
});

test('when the platform closes the dialog, the prop and the author are told once, and the state is removed', async () => {
    const wrapper = dialog({ open: true });

    (wrapper.element as HTMLDialogElement).close();
    await flushPromises();

    expect(wrapper.emitted('update:open')).toEqual([[false]]);
    expect(wrapper.emitted('close')).toHaveLength(1);
    expect(wrapper.attributes('aria-modal')).toBeUndefined();
    expect(wrapper.attributes('data-studeo-open')).toBeUndefined();
});

test('a dialog that the prop closes tells the author that it closed, because the platform does', async () => {
    const wrapper = dialog({ open: true });

    await wrapper.setProps({ open: false });
    await flushPromises();

    expect(wrapper.emitted('close')).toHaveLength(1);
});

test('a dialog that is not in the document stays closed, does not throw, and does not say that it is open', async () => {
    const wrapper = mount(StudeoDialog, { props: { open: true }, slots: slotsOf() as Record<string, string> });

    await flushPromises();

    expect((wrapper.element as HTMLDialogElement).open).toBe(false);
    expect(wrapper.attributes('data-studeo-open')).toBeUndefined();
    expect(wrapper.attributes('aria-modal')).toBeUndefined();

    wrapper.unmount();
});

test('a dialog that is open can be removed from the page', () => {
    const wrapper = dialog({ open: true });

    expect(() => wrapper.unmount()).not.toThrow();
    mounted.splice(0);
});

test('the width of its size is drawn, and the medium width for a size that it does not know', () => {
    expect(dialog({ size: 'sm' }).classes()).toContain('max-w-md');
    expect(dialog().classes()).toContain('max-w-xl');
    expect(dialog({ size: 'lg' }).classes()).toContain('max-w-3xl');
    expect(dialog({ size: 'huge' }).classes()).toContain('max-w-xl');
});

test('the dialog is drawn with the surface, the border, the radius, the shadow and the overlay of the tokens', () => {
    expect(dialog().classes()).toEqual(expect.arrayContaining([
        'm-auto', 'w-full', 'max-h-[85vh]', 'overflow-auto', 'p-0', 'border', 'border-(color:--studeo-color-border)', 'rounded-(--studeo-radius-container)',
        'bg-(color:--studeo-color-surface)', 'text-(color:--studeo-color-text)', 'shadow-lg', 'backdrop:bg-(color:--studeo-color-overlay)',
        'focus-visible:outline-2', 'focus-visible:outline-(color:--studeo-color-focus-ring)',
    ]));
});

test('the title is drawn large and semibold', () => {
    expect(dialog().find('[data-studeo-dialog-title]').classes()).toEqual(expect.arrayContaining(['font-semibold', 'text-lg']));
});

test('the close button is a submit button of a form that closes the dialog, named Close, with the close icon', () => {
    const button = dialog().find('[data-studeo-dialog-close]');
    const form = button.element.parentElement as HTMLElement;

    expect(button.element.tagName).toBe('BUTTON');
    expect(button.attributes('type')).toBe('submit');
    expect(button.attributes('aria-label')).toBe('Close');
    expect(form.tagName).toBe('FORM');
    expect(form.getAttribute('method')).toBe('dialog');
    expect(button.findAll('svg')).toHaveLength(1);
    expect(button.findAll('path').map((path) => path.attributes('d'))).toEqual(icons.close);
});

test('the name of the close button comes from the messages of the host, in English by default', () => {
    const dutch = dialog({}, slotsOf(), { global: { provide: { [messagesKey as symbol]: { 'dialog.close': 'Sluiten' } } } });

    expect(dutch.find('[data-studeo-dialog-close]').attributes('aria-label')).toBe('Sluiten');
});

test('the footer is written only while it has content', () => {
    expect(dialog().findAll('[data-studeo-dialog-footer]')).toHaveLength(0);
    expect(dialog({}, { ...slotsOf(), footer: '  ' }).findAll('[data-studeo-dialog-footer]')).toHaveLength(0);
    expect(dialog({}, slotsOf('Cancel or delete')).find('[data-studeo-dialog-footer]').text()).toBe('Cancel or delete');
});

test('the footer comes after the body', () => {
    const footer = dialog({}, slotsOf('Cancel or delete')).find('[data-studeo-dialog-footer]').element;

    expect(footer.previousElementSibling?.hasAttribute('data-studeo-dialog-body')).toBe(true);
});

test('the attributes and the class of the author are on the root', () => {
    const wrapper = dialog({}, slotsOf(), { attrs: { 'data-test': 'x', class: 'mt-4' } });

    expect(wrapper.attributes('data-test')).toBe('x');
    expect(wrapper.classes()).toContain('mt-4');
});

test('the title, the body and the footer are text, never markup', () => {
    const wrapper = dialog({}, { title: () => '<script>t</script>', default: () => '<script>b</script>', footer: () => '<script>f</script>' });

    expect(wrapper.findAll('script')).toHaveLength(0);
    expect(wrapper.html()).toContain('&lt;script&gt;');
});

test('a dialog does not blur the page behind it unless it is asked to, and blurs it by the value that it is given', () => {
    const blurred = (props: Record<string, unknown>) => dialog(props).classes().filter((name) => name.includes('backdrop-blur'));

    expect(blurred({})).toEqual([]);
    expect(blurred({ blur: 'none' })).toEqual([]);
    expect(blurred({ blur: 'sm' })).toEqual(['backdrop:backdrop-blur-sm']);
    expect(blurred({ blur: 'md' })).toEqual(['backdrop:backdrop-blur-md']);
    expect(blurred({ blur: 'huge' })).toEqual([]);
    expect(dialog({ blur: 'md' }).classes()).toContain('backdrop:bg-(color:--studeo-color-overlay)');
});
