import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { StudeoToast, messagesKey } from '../index';
import { icons } from '../components/icons';

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

const toast = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = { default: 'Your changes were saved.' }, extra: Record<string, unknown> = {}) =>
    mount(StudeoToast, { props, slots: slots as Record<string, string>, ...extra });

const gone = (wrapper: ReturnType<typeof toast>) => !wrapper.find('[data-studeo-toast]').exists();

/** The paths of the icon that a toast shows before its message, to compare with the icons of the specification. */
const shown = (wrapper: ReturnType<typeof toast>) => wrapper.find('[data-studeo-toast-icon] svg').findAll('path').map((path) => path.attributes('d'));

test('a toast is one status element that holds an icon, the message and a dismiss button', () => {
    const wrapper = toast();

    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.attributes('data-studeo-toast')).toBe('');
    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.findAll('[data-studeo-toast-icon]')).toHaveLength(1);
    expect(wrapper.find('[data-studeo-toast-body]').text()).toBe('Your changes were saved.');
    expect(wrapper.findAll('[data-studeo-toast-dismiss]')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-toast-title]')).toHaveLength(0);
});

test('the title shows above the message while it has one, and an empty title is none', () => {
    const wrapper = toast({}, { default: 'Message.', title: 'Saved' });

    expect(wrapper.find('[data-studeo-toast-title]').text()).toBe('Saved');
    expect(wrapper.find('[data-studeo-toast-body]').element.previousElementSibling?.hasAttribute('data-studeo-toast-title')).toBe(true);
    expect(toast({}, { default: 'Message.', title: '  ' }).findAll('[data-studeo-toast-title]')).toHaveLength(0);
});

test('every variant shows its own icon', () => {
    for (const [variant, icon] of [['info', 'info'], ['success', 'check'], ['warning', 'warning'], ['danger', 'warning']]) {
        expect(shown(toast({ variant })), variant).toEqual(icons[icon]);
    }
});

test('the icon of the prop replaces the icon of the variant, and the slot replaces both', () => {
    expect(shown(toast({ variant: 'danger', icon: 'search' }))).toEqual(icons.search);

    const slotted = toast({}, { default: 'Message.', icon: () => '!' });

    expect(slotted.find('[data-studeo-toast-icon]').text()).toContain('!');
    expect(slotted.find('[data-studeo-toast-icon]').findAll('svg')).toHaveLength(0);
});

test('an icon that is not an icon of the specification is refused', () => {
    expect(() => toast({ icon: 'not-an-icon' })).toThrow(/not-an-icon/);
});

test('every variant is drawn on the subtle colour of its kind, with the text colour of its kind on the icon and a shadow', () => {
    for (const kind of ['info', 'success', 'warning', 'danger']) {
        const wrapper = toast({ variant: kind });

        expect(wrapper.classes(), kind).toContain(`bg-(color:--studeo-color-${kind}-subtle)`);
        expect(wrapper.classes(), kind).toContain('shadow-md');
        expect(wrapper.find('[data-studeo-toast-icon]').classes(), kind).toContain(`text-(color:--studeo-color-${kind}-text)`);
    }
});

test('a toast is an information toast by default, and an information toast hides itself', async () => {
    const wrapper = toast();

    expect(wrapper.classes()).toContain('bg-(color:--studeo-color-info-subtle)');
    expect(shown(wrapper)).toEqual(icons.info);

    await vi.advanceTimersByTimeAsync(5100);

    expect(gone(wrapper)).toBe(true);
});

test('a variant that it does not know is an information toast', () => {
    expect(toast({ variant: 'loud' }).classes()).toContain('bg-(color:--studeo-color-info-subtle)');
});

test('the toast is a full-width row with the spacing, the radius and the small text of the tokens', () => {
    expect(toast().classes()).toEqual(expect.arrayContaining([
        'flex', 'w-full', 'items-start', 'gap-3', 'p-4', 'rounded-(--studeo-radius-container)', 'text-sm', 'text-(color:--studeo-color-text)',
    ]));
});

test('the dismiss button is a plain button named Dismiss that shows the close icon', () => {
    const button = toast().find('[data-studeo-toast-dismiss]');

    expect(button.element.tagName).toBe('BUTTON');
    expect(button.attributes('type')).toBe('button');
    expect(button.attributes('aria-label')).toBe('Dismiss');
    expect(button.findAll('path').map((path) => path.attributes('d'))).toEqual(icons.close);
});

test('the name of the dismiss button comes from the messages of the host, in English by default', () => {
    const dutch = toast({}, { default: 'M' }, { global: { provide: { [messagesKey as symbol]: { 'toast.dismiss': 'Sluiten' } } } });

    expect(dutch.find('[data-studeo-toast-dismiss]').attributes('aria-label')).toBe('Sluiten');
});

test('the dismiss button hides the toast and reports it, once', async () => {
    const wrapper = toast({ variant: 'danger' });

    await wrapper.find('[data-studeo-toast-dismiss]').trigger('click');

    expect(gone(wrapper)).toBe(true);
    expect(wrapper.emitted('dismiss')).toHaveLength(1);
});

test('a click elsewhere in the toast does not hide it', async () => {
    const wrapper = toast({ variant: 'danger' });

    await wrapper.find('[data-studeo-toast-body]').trigger('click');

    expect(gone(wrapper)).toBe(false);
});

test('a success and an information toast hide themselves after their seconds, and report it once', async () => {
    for (const variant of ['success', 'info']) {
        const wrapper = toast({ variant, duration: 5 });

        await vi.advanceTimersByTimeAsync(4900);
        expect(gone(wrapper), `${variant} before`).toBe(false);

        await vi.advanceTimersByTimeAsync(200);
        expect(gone(wrapper), `${variant} after`).toBe(true);
        expect(wrapper.emitted('dismiss'), variant).toHaveLength(1);
    }
});

test('the default duration is five seconds', async () => {
    const wrapper = toast({ variant: 'success' });

    await vi.advanceTimersByTimeAsync(4900);
    expect(gone(wrapper)).toBe(false);

    await vi.advanceTimersByTimeAsync(200);
    expect(gone(wrapper)).toBe(true);
});

test('a warning and a danger toast never hide themselves', async () => {
    for (const variant of ['warning', 'danger']) {
        const wrapper = toast({ variant, duration: 1 });

        await vi.advanceTimersByTimeAsync(600000);

        expect(gone(wrapper), variant).toBe(false);
    }
});

test('a duration of zero keeps the toast, and so does a duration that is below zero or no number of seconds', async () => {
    for (const duration of [0, -3, Number.NaN, Number.POSITIVE_INFINITY]) {
        const wrapper = toast({ variant: 'success', duration });

        await vi.advanceTimersByTimeAsync(600000);

        expect(gone(wrapper), String(duration)).toBe(false);
    }
});

test('a toast that is dismissed before its time reports once and never again', async () => {
    const wrapper = toast({ variant: 'success', duration: 5 });

    await wrapper.find('[data-studeo-toast-dismiss]').trigger('click');
    await vi.advanceTimersByTimeAsync(10000);

    expect(wrapper.emitted('dismiss')).toHaveLength(1);
});

test('the pointer over the toast stops the time, and the time that is left goes on when the pointer leaves', async () => {
    const wrapper = toast({ variant: 'success', duration: 5 });

    await vi.advanceTimersByTimeAsync(3000);
    await wrapper.trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(60000);

    expect(gone(wrapper)).toBe(false);

    await wrapper.trigger('mouseleave');
    await vi.advanceTimersByTimeAsync(1900);
    expect(gone(wrapper)).toBe(false);

    await vi.advanceTimersByTimeAsync(200);
    expect(gone(wrapper)).toBe(true);
});

test('the focus in the toast stops the time, and the time goes on when the focus leaves the toast', async () => {
    const wrapper = toast({ variant: 'info', duration: 5 });

    await wrapper.trigger('focusin');
    await vi.advanceTimersByTimeAsync(60000);
    expect(gone(wrapper)).toBe(false);

    await wrapper.trigger('focusout');
    await vi.advanceTimersByTimeAsync(5100);
    expect(gone(wrapper)).toBe(true);
});

test('the focus that moves to another control of the toast does not let the time go on', async () => {
    const wrapper = toast({ variant: 'info', duration: 5 }, { default: 'M' }, { attachTo: document.body });

    await wrapper.trigger('focusin');
    await wrapper.trigger('focusout', { relatedTarget: wrapper.find('[data-studeo-toast-dismiss]').element });
    await vi.advanceTimersByTimeAsync(60000);

    expect(gone(wrapper)).toBe(false);

    wrapper.unmount();
});

test('the time stays stopped while the pointer or the focus holds it, whichever leaves first', async () => {
    const wrapper = toast({ variant: 'success', duration: 5 });

    await wrapper.trigger('mouseenter');
    await wrapper.trigger('focusin');
    await wrapper.trigger('mouseleave');
    await vi.advanceTimersByTimeAsync(60000);

    expect(gone(wrapper)).toBe(false);

    await wrapper.trigger('focusout');
    await vi.advanceTimersByTimeAsync(5100);

    expect(gone(wrapper)).toBe(true);
});

test('a toast that is removed from the page leaves no timer, and does not report later', async () => {
    const wrapper = toast({ variant: 'success', duration: 5 });

    expect(vi.getTimerCount()).toBe(1);

    wrapper.unmount();

    expect(vi.getTimerCount()).toBe(0);

    await vi.advanceTimersByTimeAsync(10000);

    expect(wrapper.emitted('dismiss')).toBeUndefined();
});

test('the attributes and the class of the author are on the root', () => {
    const wrapper = toast({}, { default: 'M' }, { attrs: { id: 'saved', 'data-test': 'x', class: 'mt-4' } });

    expect(wrapper.attributes('id')).toBe('saved');
    expect(wrapper.attributes('data-test')).toBe('x');
    expect(wrapper.classes()).toContain('mt-4');
});

test('the message and the title are text, never markup', () => {
    const wrapper = toast({}, { default: () => '<script>x</script>', title: () => '<script>y</script>' });

    expect(wrapper.findAll('script')).toHaveLength(0);
    expect(wrapper.html()).toContain('&lt;script&gt;');
});
