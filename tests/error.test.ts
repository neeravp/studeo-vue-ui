import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoError } from '../index';

test('an error is an alert that shows its message', () => {
    const error = mount(StudeoError, { slots: { default: 'Enter a valid email address.' } });

    expect(error.attributes('data-studeo-error')).toBe('');
    expect(error.attributes('role')).toBe('alert');
    expect(error.text()).toBe('Enter a valid email address.');
});

test('an error is drawn in the colour of an error message, small', () => {
    const classes = mount(StudeoError, { slots: { default: 'No' } }).classes();

    expect(classes).toContain('text-(color:--studeo-color-danger-text)');
    expect(classes).toContain('text-sm');
});

test('attributes and classes of the host fall through to the element and keep ours', () => {
    const error = mount(StudeoError, { attrs: { id: 'email-error', class: 'extra' }, slots: { default: 'No' } });

    expect(error.attributes('id')).toBe('email-error');
    expect(error.classes()).toContain('extra');
    expect(error.classes()).toContain('text-(color:--studeo-color-danger-text)');
});

test('the message of an error is written as text, never as markup', () => {
    const error = mount(StudeoError, { slots: { default: () => '<script>x</script>' } });

    expect(error.html()).toContain('&lt;script&gt;');
    expect(error.find('script').exists()).toBe(false);
});
