import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { defaultMessages, useMessages } from '../components/messages';
import { messagesKey } from '../index';
import { defineComponent, h } from 'vue';

const Probe = defineComponent({
    setup() {
        const message = useMessages();

        return () => h('p', message('input.show-password'));
    },
});

test('a message is written in English when the host gives nothing', () => {
    expect(mount(Probe).text()).toBe('Show password');
    expect(defaultMessages['input.show-password']).toBe('Show password');
});

test('a host gives other words by providing the messages, and the rest stays in English', () => {
    expect(mount(Probe, { global: { provide: { [messagesKey as symbol]: { 'input.show-password': 'Toon wachtwoord' } } } }).text()).toBe('Toon wachtwoord');
    expect(mount(Probe, { global: { provide: { [messagesKey as symbol]: {} } } }).text()).toBe('Show password');
});

test('the words of a link that opens elsewhere are in English by default', () => {
    expect(defaultMessages['link.external']).toBe('Opens in a new tab');
});

test('the name of the button that hides an alert is in English by default', () => {
    expect(defaultMessages['alert.dismiss']).toBe('Dismiss');
});

test('the words of the data table are in English by default', () => {
    expect(Object.fromEntries(Object.entries(defaultMessages).filter(([key]) => key.startsWith('data-table.')))).toEqual({
        'data-table.search': 'Search',
        'data-table.empty': 'No results.',
    });
});

test('the words of the pagination are in English by default', () => {
    expect(Object.fromEntries(Object.entries(defaultMessages).filter(([key]) => key.startsWith('pagination.')))).toEqual({
        'pagination.per-page': 'Rows per page',
        'pagination.pagination': 'Pages',
        'pagination.summary-one': ':total result, page :page of :last',
        'pagination.summary': ':total results, page :page of :last',
        'pagination.first': 'First page',
        'pagination.previous': 'Previous page',
        'pagination.next': 'Next page',
        'pagination.last': 'Last page',
        'pagination.first-short': 'First',
        'pagination.previous-short': 'Previous',
        'pagination.next-short': 'Next',
        'pagination.last-short': 'Last',
    });
});

test('the words of the counter of a textarea are in English by default', () => {
    expect(defaultMessages['textarea.counter']).toBe(':count of :max');
    expect(defaultMessages['textarea.limit']).toBe('At most :max characters');
});
