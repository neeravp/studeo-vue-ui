import { Comment, Fragment, Text, h, type VNode } from 'vue';
import { describe, expect, test } from 'vitest';
import { StudeoInput } from '../index';
import { hasContent, wireControl, WIRING } from '../components/fieldControl';

const props = (node: unknown) => (node as VNode).props ?? {};
const wired = (nodes: VNode[], hint = false, error = false) => wireControl(nodes, hint, error, 'studeo-field-x');

test('markup without a control is left as it is, and there is no control', () => {
    const nodes = [h('p', 'No control here.')];
    const result = wired(nodes, true, true);

    expect(result.id).toBeNull();
    expect(result.nodes).toEqual(nodes);
});

test('a control without an identifier gets one, and a control that has one keeps it', () => {
    const given = wired([h('input', { name: 'a' })]);
    const kept = wired([h('input', { id: 'email', name: 'a' })]);

    expect(given.id).toBe('studeo-field-x');
    expect(props(given.nodes[0]).id).toBe('studeo-field-x');
    expect(kept.id).toBe('email');
    expect(props(kept.nodes[0]).id).toBe('email');
});

test('the hint and the error that show are named in aria-describedby', () => {
    const describedBy = (hint: boolean, error: boolean) => props(wired([h('input', { id: 'a' })], hint, error).nodes[0])['aria-describedby'];

    expect(describedBy(true, false)).toBe('a-hint');
    expect(describedBy(false, true)).toBe('a-error');
    expect(describedBy(true, true)).toBe('a-hint a-error');
    expect(describedBy(false, false)).toBeUndefined();
});

test('the names that the control already has come first, and nothing is named twice', () => {
    const describedBy = (existing: string, hint: boolean, error: boolean) => props(wired([h('input', { id: 'a', 'aria-describedby': existing })], hint, error).nodes[0])['aria-describedby'];

    expect(describedBy('note', true, true)).toBe('note a-hint a-error');
    expect(describedBy('a-hint note', true, false)).toBe('a-hint note');
    expect(describedBy('note', false, false)).toBe('note');
});

test('the control is invalid only while the error shows', () => {
    expect(props(wired([h('input', { id: 'a' })], false, true).nodes[0])['aria-invalid']).toBe('true');
    expect(props(wired([h('input', { id: 'a' })], true, false).nodes[0])['aria-invalid']).toBeUndefined();
});

test('the first control is wired, whatever its kind, and the others are left alone', () => {
    const nodes = [h('select', { id: 's' }), h('input', { id: 'i' }), h('textarea', { id: 't' })];
    const result = wired(nodes, true, true);

    expect(result.id).toBe('s');
    expect(props(result.nodes[0])['aria-describedby']).toBe('s-hint s-error');
    expect(result.nodes[1]).toBe(nodes[1]);
    expect(result.nodes[2]).toBe(nodes[2]);
});

test('a hidden input is skipped', () => {
    const nodes = [h('input', { type: 'hidden', name: 'token' }), h('input', { id: 'visible', type: 'text' })];
    const result = wired(nodes, true, false);

    expect(result.id).toBe('visible');
    expect(result.nodes[0]).toBe(nodes[0]);
});

test('a control inside other elements and fragments is found, and the other nodes around it stay as they are', () => {
    const before = h('p', 'Before');
    const after = h('p', 'After');
    const nodes = [before, h('div', { class: 'wrapper' }, [h('span', 'x'), h('input', { name: 'a' })]), after];
    const result = wired(nodes, true, false);
    const wrapper = result.nodes[1] as VNode;
    const inner = (wrapper.children as VNode[])[1];

    expect(result.id).toBe('studeo-field-x');
    expect(result.nodes[0]).toBe(before);
    expect(result.nodes[2]).toBe(after);
    expect(wrapper.props?.class).toBe('wrapper');
    expect(props(inner)['aria-describedby']).toBe('studeo-field-x-hint');
    expect(props(nodes[1])).toEqual({ class: 'wrapper' });
});

test('the vnodes of the slot are not changed: the wiring works on copies', () => {
    const control = h('input', { name: 'a' });

    wired([control], true, true);

    expect(control.props).toEqual({ name: 'a' });
});

test('a control of the package gets the wiring through one attribute, and nothing else', () => {
    const result = wired([h(StudeoInput, { label: 'A' })], true, true);

    expect(props(result.nodes[0])[WIRING]).toEqual({ id: 'studeo-field-x', describedBy: ['studeo-field-x-hint', 'studeo-field-x-error'], invalid: true });
    expect(props(result.nodes[0])).not.toHaveProperty('aria-describedby');
    expect(props(result.nodes[0])).not.toHaveProperty('id');
});

test('a control of the package that has an identifier keeps it', () => {
    const result = wired([h(StudeoInput, { id: 'email', label: 'A' })], true, false);

    expect(result.id).toBe('email');
    expect(props(result.nodes[0])[WIRING]).toEqual({ id: 'email', describedBy: ['email-hint'], invalid: false });
});

describe('a slot shows something', () => {
    test('when it holds a text or an element', () => {
        expect(hasContent([h('b', 'x')])).toBe(true);
        expect(hasContent([h('div', { class: 'a' })])).toBe(true);
    });

    test('and not when it is missing, empty, white space, a comment or an empty fragment', () => {
        expect(hasContent(undefined)).toBe(false);
        expect(hasContent([])).toBe(false);
        expect(hasContent([h(Text, '  \n ')])).toBe(false);
        expect(hasContent([h(Comment, 'x')])).toBe(false);
        expect(hasContent([h(Fragment, [])])).toBe(false);
        expect(hasContent([h(Fragment, [h(Comment, 'x')])])).toBe(false);
        expect(hasContent([h(Fragment, [h('b', 'x')])])).toBe(true);
    });
});
