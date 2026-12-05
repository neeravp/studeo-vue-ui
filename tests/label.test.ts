import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoLabel } from '../index';

test('a label is a label element that shows its text', () => {
    const label = mount(StudeoLabel, { slots: { default: 'Email' } });

    expect(label.element.tagName).toBe('LABEL');
    expect(label.attributes('data-studeo-label')).toBe('');
    expect(label.text()).toBe('Email');
});

test('a label is drawn in the text colour, small and medium in weight', () => {
    const classes = mount(StudeoLabel, { slots: { default: 'Email' } }).classes();

    expect(classes).toContain('text-(color:--studeo-color-text)');
    expect(classes).toContain('text-sm');
    expect(classes).toContain('font-medium');
});

test('a label adds a mark, hidden from assistive technology, only when the control is required', () => {
    const required = mount(StudeoLabel, { props: { required: true }, slots: { default: 'Email' } });
    const optional = mount(StudeoLabel, { slots: { default: 'Email' } });

    expect(required.findAll('span')).toHaveLength(1);
    expect(required.find('span').text()).toBe('*');
    expect(required.find('span').attributes('aria-hidden')).toBe('true');
    expect(required.text()).toBe('Email*');
    expect(optional.findAll('span')).toHaveLength(0);
});

test('the required prop is not an attribute of the label', () => {
    expect(mount(StudeoLabel, { props: { required: true }, slots: { default: 'Email' } }).attributes('required')).toBeUndefined();
});

test('attributes and classes of the host fall through to the label and keep ours', () => {
    const label = mount(StudeoLabel, { attrs: { for: 'email', class: 'extra' }, slots: { default: 'Email' } });

    expect(label.attributes('for')).toBe('email');
    expect(label.classes()).toContain('extra');
    expect(label.classes()).toContain('font-medium');
});

test('the text of a label is written as text, never as markup', () => {
    const label = mount(StudeoLabel, { slots: { default: () => '<script>x</script>' } });

    expect(label.html()).toContain('&lt;script&gt;');
    expect(label.find('script').exists()).toBe(false);
});
