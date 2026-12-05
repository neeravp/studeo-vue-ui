import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoText } from '../index';

const text = (props: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => mount(StudeoText, { props, slots: { default: 'Choose how you sign in.' }, ...extra });

test('a text is a paragraph in the text colour and the base size, with its words', () => {
    const wrapper = text();

    expect(wrapper.element.tagName).toBe('P');
    expect(wrapper.attributes('data-studeo-text')).toBe('');
    expect(wrapper.text()).toBe('Choose how you sign in.');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['text-(color:--studeo-color-text)', 'text-base', 'leading-normal']));
});

test('a text has the colour of its variant, and not the other', () => {
    expect(text({ variant: 'default' }).classes()).toContain('text-(color:--studeo-color-text)');
    expect(text({ variant: 'default' }).classes()).not.toContain('text-(color:--studeo-color-text-muted)');
    expect(text({ variant: 'muted' }).classes()).toContain('text-(color:--studeo-color-text-muted)');
    expect(text({ variant: 'muted' }).classes()).not.toContain('text-(color:--studeo-color-text)');
});

test('a text has the size of its size', () => {
    expect(text({ size: 'sm' }).classes()).toContain('text-sm');
    expect(text({ size: 'md' }).classes()).toContain('text-base');
    expect(text({ size: 'lg' }).classes()).toContain('text-lg');
});

test('a variant or a size that it does not know gives no class, and the text still renders', () => {
    const classes = text({ variant: 'loud', size: 'huge' }).classes();

    expect(classes).toContain('leading-normal');
    expect(classes.filter((name) => name.startsWith('text-(color:') || name.startsWith('text-(length:'))).toEqual([]);
});

test('the attributes of the author are on the paragraph, and its own classes are kept', () => {
    const wrapper = text({}, { attrs: { id: 'intro', class: 'extra' } });

    expect(wrapper.attributes('id')).toBe('intro');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['extra', 'leading-normal']));
});

test('the words of a text are text, never markup', () => {
    const wrapper = mount(StudeoText, { slots: { default: () => '<script>x</script>' } });

    expect(wrapper.findAll('script')).toHaveLength(0);
    expect(wrapper.html()).toContain('&lt;script&gt;');
});
