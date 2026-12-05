import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { expect, test } from 'vitest';
import { StudeoTableCell, StudeoTableRow } from '../index';

const row = (extra: Record<string, unknown> = {}) => mount(StudeoTableRow, {
    slots: { default: () => [h(StudeoTableCell, null, () => 'Ada'), h(StudeoTableCell, null, () => 'Lovelace')] },
    ...extra,
});

test('a row is a row of a table that holds its cells', () => {
    const wrapper = row();

    expect(wrapper.element.tagName).toBe('TR');
    expect(wrapper.attributes('data-studeo-table-row')).toBe('');
    expect(wrapper.findAll('td')).toHaveLength(2);
    expect(wrapper.findAll('td').map((cell) => cell.text())).toEqual(['Ada', 'Lovelace']);
});

test('a row without cells is a row with nothing in it', () => {
    const wrapper = mount(StudeoTableRow);

    expect(wrapper.element.tagName).toBe('TR');
    expect(wrapper.findAll('td')).toHaveLength(0);
});

test('a row sets its cells off from the next row by a line in the border colour, and takes the subtle accent colour under the mouse', () => {
    expect(row().classes()).toEqual(expect.arrayContaining(['*:border-b', '*:border-(color:--studeo-color-border)', 'hover:bg-(color:--studeo-color-accent-subtle)']));
});

test('the attributes of the author are on the row, and its own classes are kept', () => {
    const wrapper = row({ attrs: { id: 'ada', class: 'extra' } });

    expect(wrapper.attributes('id')).toBe('ada');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['extra', '*:border-b']));
});
