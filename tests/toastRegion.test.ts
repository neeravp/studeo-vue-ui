import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { StudeoToast, StudeoToastRegion, messagesKey } from '../index';

const mounted: VueWrapper[] = [];

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    for (const wrapper of mounted.splice(0)) {
        wrapper.unmount();
    }

    vi.useRealTimers();
});

const region = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => {
    const wrapper = mount(StudeoToastRegion, { props, slots: slots as Record<string, () => unknown>, ...extra });

    mounted.push(wrapper);

    return wrapper;
};

/** What a host does to raise a toast: it dispatches the event on the window. */
async function raise(detail?: Record<string, unknown>): Promise<void> {
    window.dispatchEvent(new CustomEvent('studeo:toast', { detail }));
    await flushPromises();
}

const toasts = (wrapper: ReturnType<typeof region>) => wrapper.findAll('[data-studeo-toast]');
const bodies = (wrapper: ReturnType<typeof region>) => wrapper.findAll('[data-studeo-toast-body]').map((body) => body.text());

test('a region is one region that announces politely and is named Notifications', () => {
    const wrapper = region();

    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.attributes('data-studeo-toast-region')).toBe('');
    expect(wrapper.attributes('role')).toBe('region');
    expect(wrapper.attributes('aria-live')).toBe('polite');
    expect(wrapper.attributes('aria-label')).toBe('Notifications');
});

test('the name of the region comes from the messages of the host, in English by default', () => {
    const dutch = region({}, {}, { global: { provide: { [messagesKey as symbol]: { 'toast.notifications': 'Meldingen' } } } });

    expect(dutch.attributes('aria-label')).toBe('Meldingen');
});

test('the region holds the toasts of its slot', () => {
    const wrapper = region({}, { default: () => h(StudeoToast, { variant: 'danger' }, () => 'Failed.') });

    expect(toasts(wrapper)).toHaveLength(1);
    expect(bodies(wrapper)).toEqual(['Failed.']);
});

test('the region stands at the bottom end of the window above the page, and lets the page be used around its toasts', () => {
    expect(region().classes()).toEqual(expect.arrayContaining([
        'pointer-events-none', 'fixed', 'bottom-4', 'right-4', 'z-50', 'flex', 'w-full', 'max-w-md', 'flex-col', 'gap-3', '*:pointer-events-auto',
    ]));
});

test('the attributes and the class of the author are on the root', () => {
    const wrapper = region({}, {}, { attrs: { id: 'notices', 'data-test': 'x', class: 'mt-4' } });

    expect(wrapper.attributes('id')).toBe('notices');
    expect(wrapper.attributes('data-test')).toBe('x');
    expect(wrapper.classes()).toContain('mt-4');
});

test('an empty region holds no toast', () => {
    expect(toasts(region())).toHaveLength(0);
});

test('the event studeo:toast on the window raises a toast with its variant, title and message', async () => {
    const wrapper = region();

    await raise({ variant: 'danger', title: 'Not saved', message: 'Your changes could not be saved.' });

    expect(toasts(wrapper)).toHaveLength(1);
    expect(wrapper.find('[data-studeo-toast]').classes()).toContain('bg-(color:--studeo-color-danger-subtle)');
    expect(wrapper.find('[data-studeo-toast-title]').text()).toBe('Not saved');
    expect(wrapper.find('[data-studeo-toast-body]').text()).toBe('Your changes could not be saved.');
});

test('a toast of the event without a title has no title, and a detail of nothing is an empty information toast', async () => {
    const wrapper = region();

    await raise({ message: 'Saved.' });
    await raise();

    expect(wrapper.findAll('[data-studeo-toast-title]')).toHaveLength(0);
    expect(toasts(wrapper)).toHaveLength(2);
    expect(wrapper.findAll('[data-studeo-toast]')[0].classes()).toContain('bg-(color:--studeo-color-info-subtle)');
    expect(bodies(wrapper)).toEqual(['Saved.', '']);
});

test('a variant that the region does not know is information', async () => {
    const wrapper = region();

    await raise({ variant: 'loud', message: 'M' });

    expect(wrapper.find('[data-studeo-toast]').classes()).toContain('bg-(color:--studeo-color-info-subtle)');
});

test('the title and the message of the event are text, never markup, and a number is text', async () => {
    const wrapper = region();

    await raise({ title: '<script>t</script>', message: 12 });

    expect(wrapper.findAll('script')).toHaveLength(0);
    expect(wrapper.find('[data-studeo-toast-title]').text()).toBe('<script>t</script>');
    expect(wrapper.find('[data-studeo-toast-body]').text()).toBe('12');
});

test('the duration of the event is the seconds that the toast stays, and five seconds when it is not a number of seconds', async () => {
    const wrapper = region({ max: 10 });

    await raise({ variant: 'success', message: 'two', duration: 2 });
    await raise({ variant: 'success', message: 'text', duration: 'soon' });
    await raise({ variant: 'success', message: 'negative', duration: -1 });
    await raise({ variant: 'success', message: 'missing' });
    await vi.advanceTimersByTimeAsync(2100);

    expect(bodies(wrapper)).toEqual(['text', 'negative', 'missing']);

    await vi.advanceTimersByTimeAsync(3000);

    expect(toasts(wrapper)).toHaveLength(0);
});

test('a fraction of seconds in the event is counted down in whole seconds', async () => {
    const wrapper = region();

    await raise({ variant: 'success', message: 'M', duration: 2.9 });
    await vi.advanceTimersByTimeAsync(2100);

    expect(toasts(wrapper)).toHaveLength(0);
});

test('a title, a message and a duration of null in the event are none, and the default', async () => {
    const wrapper = region();

    await raise({ variant: 'success', title: null, message: null, duration: null });

    expect(wrapper.findAll('[data-studeo-toast-title]')).toHaveLength(0);
    expect(bodies(wrapper)).toEqual(['']);

    await vi.advanceTimersByTimeAsync(4900);
    expect(toasts(wrapper)).toHaveLength(1);

    await vi.advanceTimersByTimeAsync(200);
    expect(toasts(wrapper)).toHaveLength(0);
});

test('a duration of zero in the event keeps the toast', async () => {
    const wrapper = region();

    await raise({ variant: 'success', message: 'M', duration: 0 });
    await vi.advanceTimersByTimeAsync(600000);

    expect(toasts(wrapper)).toHaveLength(1);
});

test('a duration of a number in a string is the seconds', async () => {
    const wrapper = region();

    await raise({ variant: 'success', message: 'M', duration: '2' });
    await vi.advanceTimersByTimeAsync(2100);

    expect(toasts(wrapper)).toHaveLength(0);
});

test('the toast of the event can be dismissed, and a warning stays until it is', async () => {
    const wrapper = region();

    await raise({ variant: 'warning', message: 'M' });
    await vi.advanceTimersByTimeAsync(600000);

    expect(toasts(wrapper)).toHaveLength(1);

    await wrapper.find('[data-studeo-toast-dismiss]').trigger('click');

    expect(toasts(wrapper)).toHaveLength(0);
    expect(wrapper.findAllComponents(StudeoToast)).toHaveLength(0);
});

test('three toasts show at once by default, and the others wait in the order they came', async () => {
    const wrapper = region();

    for (const message of ['one', 'two', 'three', 'four', 'five']) {
        await raise({ variant: 'danger', message });
    }

    expect(bodies(wrapper)).toEqual(['one', 'two', 'three']);
});

test('a toast that waits appears as room is made, in the order they came', async () => {
    const wrapper = region();

    for (const message of ['one', 'two', 'three', 'four', 'five']) {
        await raise({ variant: 'danger', message });
    }

    await wrapper.findAll('[data-studeo-toast-dismiss]')[0].trigger('click');
    await flushPromises();

    expect(bodies(wrapper)).toEqual(['two', 'three', 'four']);

    await wrapper.findAll('[data-studeo-toast-dismiss]')[1].trigger('click');
    await flushPromises();

    expect(bodies(wrapper)).toEqual(['two', 'four', 'five']);
});

test('a toast that hides itself makes room for the next one', async () => {
    const wrapper = region({ max: 1 });

    await raise({ variant: 'success', message: 'one', duration: 2 });
    await raise({ variant: 'success', message: 'two', duration: 2 });

    expect(bodies(wrapper)).toEqual(['one']);

    await vi.advanceTimersByTimeAsync(2100);

    expect(bodies(wrapper)).toEqual(['two']);
});

test('the toasts of the slot count among the toasts that show', async () => {
    const wrapper = region({}, { default: () => [h(StudeoToast, { variant: 'danger' }, () => 'slot one'), h(StudeoToast, { variant: 'danger' }, () => 'slot two')] });

    await raise({ variant: 'danger', message: 'event one' });
    await raise({ variant: 'danger', message: 'event two' });

    expect(bodies(wrapper)).toEqual(['slot one', 'slot two', 'event one']);

    await wrapper.findAll('[data-studeo-toast-dismiss]')[0].trigger('click');
    await flushPromises();

    expect(bodies(wrapper)).toEqual(['slot two', 'event one', 'event two']);
});

test('a toast of the slot that its host removes makes room', async () => {
    const show = ref(true);
    const host = mount(defineComponent({ render: () => h(StudeoToastRegion, { max: 1 }, { default: () => (show.value ? h(StudeoToast, { variant: 'danger' }, () => 'slot') : null) }) }));

    mounted.push(host as unknown as VueWrapper);
    await raise({ variant: 'danger', message: 'event' });

    expect(host.findAll('[data-studeo-toast-body]').map((body) => body.text())).toEqual(['slot']);

    show.value = false;
    await flushPromises();

    expect(host.findAll('[data-studeo-toast-body]').map((body) => body.text())).toEqual(['event']);
});

test('the most toasts is the prop max, at least one, and three when it is not a number', async () => {
    for (const [max, shown] of [[2, 2], [0, 1], [-4, 1], [Number.NaN, 3], [5, 5]]) {
        const wrapper = region({ max });

        for (let count = 0; count < 6; count += 1) {
            await raise({ variant: 'danger', message: String(count) });
        }

        expect(toasts(wrapper), String(max)).toHaveLength(shown);

        wrapper.unmount();
        mounted.splice(0);
    }
});

test('a change of the prop max shows the toasts that wait', async () => {
    const wrapper = region({ max: 1 });

    await raise({ variant: 'danger', message: 'one' });
    await raise({ variant: 'danger', message: 'two' });
    await wrapper.setProps({ max: 2 });
    await flushPromises();

    expect(bodies(wrapper)).toEqual(['one', 'two']);
});

test('toasts that the event raised in one task all take room, so that the limit holds', async () => {
    const wrapper = region({ max: 2 });

    for (let count = 0; count < 5; count += 1) {
        window.dispatchEvent(new CustomEvent('studeo:toast', { detail: { variant: 'danger', message: String(count) } }));
    }

    await flushPromises();

    expect(bodies(wrapper)).toEqual(['0', '1']);
});

test('a region that is removed from the page stops listening to the event, with the same listener that it started with', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const remove = vi.spyOn(window, 'removeEventListener');
    const wrapper = region();

    wrapper.unmount();
    mounted.splice(0);

    const listeners = (spy: typeof add) => spy.mock.calls.filter((call) => call[0] === 'studeo:toast').map((call) => call[1]);

    expect(listeners(add)).toHaveLength(1);
    expect(listeners(remove)).toEqual(listeners(add));
    add.mockRestore();
    remove.mockRestore();
});
