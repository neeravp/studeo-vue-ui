import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoAlert, messagesKey } from '../index';
import { icons } from '../components/icons';

const alert = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = { default: 'Your session ends in ten minutes.' }, extra: Record<string, unknown> = {}) =>
    mount(StudeoAlert, { props, slots: slots as Record<string, string>, ...extra });

/** The paths of the icon that an alert shows before its message, to compare with the icons of the specification. */
const shown = (wrapper: ReturnType<typeof alert>) => wrapper.find('[data-studeo-alert-icon] svg').findAll('path').map((path) => path.attributes('d'));

test('an alert is one status element that holds the icon, the message and nothing else by default', () => {
    const wrapper = alert();

    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.attributes('data-studeo-alert')).toBe('');
    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.find('[data-studeo-alert-body]').text()).toBe('Your session ends in ten minutes.');
    expect(wrapper.findAll('[data-studeo-alert-title]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-alert-dismiss]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-alert-icon]')).toHaveLength(1);
});

test('the title shows above the message while it has one, and an empty title is none', () => {
    const wrapper = alert({ variant: 'warning' }, { default: 'Message.', title: 'Your account has one way in' });
    const body = wrapper.find('[data-studeo-alert-body]').element;

    expect(wrapper.find('[data-studeo-alert-title]').text()).toBe('Your account has one way in');
    expect(body.previousElementSibling?.hasAttribute('data-studeo-alert-title')).toBe(true);
    expect(alert({}, { default: 'Message.', title: '  ' }).findAll('[data-studeo-alert-title]')).toHaveLength(0);
});

test('every variant shows its own icon', () => {
    for (const [variant, icon] of [['info', 'info'], ['success', 'check'], ['warning', 'warning'], ['danger', 'warning']]) {
        expect(shown(alert({ variant })), variant).toEqual(icons[icon]);
    }
});

test('the icon of the prop replaces the icon of the variant, and the slot replaces both', () => {
    expect(shown(alert({ variant: 'danger', icon: 'search' }))).toEqual(icons.search);

    const slotted = alert({}, { default: 'Message.', icon: () => '!' });

    expect(slotted.find('[data-studeo-alert-icon]').text()).toContain('!');
    expect(slotted.find('[data-studeo-alert-icon]').findAll('svg')).toHaveLength(0);
    expect(shown(alert({ icon: '' }))).toEqual(icons.info);
});

test('an icon that is not an icon of the specification is refused', () => {
    expect(() => alert({ icon: 'not-an-icon' }, { default: 'M' })).toThrow(/not-an-icon/);
});

test('every variant is drawn on the subtle colour of its kind, with the text colour of its kind on the icon', () => {
    for (const kind of ['info', 'success', 'warning', 'danger']) {
        const wrapper = alert({ variant: kind });

        expect(wrapper.classes(), kind).toContain(`bg-(color:--studeo-color-${kind}-subtle)`);
        expect(wrapper.find('[data-studeo-alert-icon]').classes(), kind).toContain(`text-(color:--studeo-color-${kind}-text)`);
    }
});

test('a variant that it does not know is an information alert', () => {
    expect(alert({ variant: 'loud' }).classes()).toContain('bg-(color:--studeo-color-info-subtle)');
});

test('the title is drawn in the accent colour and medium in weight', () => {
    const classes = alert({ variant: 'danger' }, { default: 'M', title: 'T' }).find('[data-studeo-alert-title]').classes();

    expect(classes).toEqual(expect.arrayContaining(['font-medium', 'text-(color:--studeo-color-danger-text)']));
});

test('the alert is a row with the spacing, the radius and the small text of the tokens', () => {
    expect(alert().classes()).toEqual(expect.arrayContaining([
        'flex', 'items-start', 'gap-3', 'p-4', 'rounded-(--studeo-radius-container)', 'text-sm', 'text-(color:--studeo-color-text)',
    ]));
    expect(alert().find('[data-studeo-alert-icon]').classes()).toContain('size-4');
});

test('the dismiss button is added only while the alert is dismissible', () => {
    expect(alert({ dismissible: true }).findAll('[data-studeo-alert-dismiss]')).toHaveLength(1);
    expect(alert().findAll('[data-studeo-alert-dismiss]')).toHaveLength(0);
});

test('the dismiss button is a plain button named Dismiss that shows the close icon', () => {
    const button = alert({ dismissible: true }).find('[data-studeo-alert-dismiss]');

    expect(button.element.tagName).toBe('BUTTON');
    expect(button.attributes('type')).toBe('button');
    expect(button.attributes('aria-label')).toBe('Dismiss');
    expect(button.findAll('svg')).toHaveLength(1);
    expect(button.findAll('path').map((path) => path.attributes('d'))).toEqual(icons.close);
});

test('the name of the dismiss button comes from the messages of the host, in English by default', () => {
    const dutch = alert({ dismissible: true }, { default: 'M' }, { global: { provide: { [messagesKey as symbol]: { 'alert.dismiss': 'Sluiten' } } } });

    expect(dutch.find('[data-studeo-alert-dismiss]').attributes('aria-label')).toBe('Sluiten');
});

test('the dismiss button hides the alert and reports it, once', async () => {
    const wrapper = alert({ dismissible: true });

    await wrapper.find('[data-studeo-alert-dismiss]').trigger('click');

    expect(wrapper.find('[data-studeo-alert]').exists()).toBe(false);
    expect(wrapper.emitted('dismiss')).toHaveLength(1);
});

test('an alert that is not dismissed stays, and a click elsewhere does not hide it', async () => {
    const wrapper = alert({ dismissible: true });

    await wrapper.find('[data-studeo-alert-body]').trigger('click');

    expect(wrapper.find('[data-studeo-alert]').exists()).toBe(true);
    expect(wrapper.emitted('dismiss')).toBeUndefined();
});

test('the attributes and the class of the author are on the root', () => {
    const wrapper = alert({}, { default: 'M' }, { attrs: { id: 'notice', 'data-test': 'x', class: 'mt-4' } });

    expect(wrapper.attributes('id')).toBe('notice');
    expect(wrapper.attributes('data-test')).toBe('x');
    expect(wrapper.classes()).toContain('mt-4');
});

test('the message and the title are text, never markup', () => {
    const wrapper = alert({}, { default: () => '<script>x</script>', title: () => '<script>y</script>' });

    expect(wrapper.findAll('script')).toHaveLength(0);
    expect(wrapper.html()).toContain('&lt;script&gt;');
});
