import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import specificationData from '../vendor/studeo/ui-spec/components.json';
import { StudeoAvatar, StudeoBadge, StudeoButton, StudeoDialog, StudeoHeading, StudeoIcon, StudeoInput, StudeoSelect, StudeoSpinner, StudeoText } from '../index';

/** The measures of ui-spec: the length in rem that a value of the prop `size` stands for. A component writes it as the Tailwind utility of that length. */
interface Measure { value: string; dimension: 'height' | 'size' | 'font-size' | 'width' | 'blur'; length: string }
interface Spec { components: { name: string; props: { name: string; measures?: Measure[] }[] }[] }

const spec = specificationData as unknown as Spec;

/** The values of the prop `size` are a closed list in each component; the specification gives them as texts. */
const asSize = (size: string): 'sm' => size as 'sm';

const drawn: Record<string, (size: string) => string> = {
    button: (size) => mount(StudeoButton, { props: { size: asSize(size) }, slots: { default: 'Save' } }).html(),
    input: (size) => mount(StudeoInput, { props: { size: asSize(size) } }).html(),
    select: (size) => mount(StudeoSelect, { props: { size: asSize(size), options: ['a'] } }).html(),
    icon: (size) => mount(StudeoIcon, { props: { name: 'check', size: asSize(size) } }).html(),
    spinner: (size) => mount(StudeoSpinner, { props: { size: asSize(size) } }).html(),
    heading: (size) => mount(StudeoHeading, { props: { size: asSize(size) }, slots: { default: 'Title' } }).html(),
    text: (size) => mount(StudeoText, { props: { size: asSize(size) }, slots: { default: 'Words' } }).html(),
    dialog: (size) => mount(StudeoDialog, { props: { size: asSize(size) }, slots: { title: 'Title', default: 'Words' } }).html(),
    avatar: (size) => mount(StudeoAvatar, { props: { name: 'Ada Lovelace', size: asSize(size) } }).html(),
    badge: (size) => mount(StudeoBadge, { props: { size: asSize(size) }, slots: { default: 'Active' } }).html(),
    'dialog blur': (blur) => mount(StudeoDialog, { props: { blur }, slots: { title: 'Title', default: 'Words' } }).html(),
};

const plain = (value: number): string => String(Number(value.toFixed(3)));
const FONT_SIZES: Record<string, string> = { '0.75': 'xs', '0.875': 'sm', '1': 'base', '1.125': 'lg', '1.25': 'xl', '1.5': '2xl' };
const WIDTHS: Record<string, string> = { '28': 'md', '32': 'lg', '36': 'xl', '42': '2xl', '48': '3xl', '56': '4xl' };

function utilityOf(measure: Measure): string {
    const rem = Number.parseFloat(measure.length);

    if (measure.dimension === 'height') {
        return `h-${plain(rem * 4)}`;
    }

    if (measure.dimension === 'blur') {
        return `backdrop:backdrop-blur-${({ '0.5': 'sm', '0.75': 'md' } as Record<string, string>)[plain(rem)] ?? 'no-such-blur'}`;
    }

    if (measure.dimension === 'size') {
        return `size-${plain(rem * 4)}`;
    }

    if (measure.dimension === 'font-size') {
        return `text-${FONT_SIZES[plain(rem)] ?? 'no-such-size'}`;
    }

    return `max-w-${WIDTHS[plain(rem)] ?? 'no-such-width'}`;
}

function classesOf(html: string): string[] {
    return [...html.matchAll(/class="([^"]*)"/g)].flatMap((found) => (found[1] ?? '').split(/\s+/));
}

const cases = spec.components.flatMap((component) => component.props.flatMap((prop) => (prop.measures ?? []).map((measure) => ({ component: measure.dimension === 'blur' ? `${component.name} blur` : component.name, measure }))));

test('the specification has measures to draw', () => {
    expect(cases.length).toBeGreaterThan(0);

    for (const { component } of cases) {
        expect(drawn[component], `the test cannot draw ${component}`).toBeTypeOf('function');
    }
});

test.each(cases.map((item) => [`${item.component} ${item.measure.value}`, item] as const))('draws %s at the measure that the specification gives it', (_name, { component, measure }) => {
    const draw = drawn[component];

    expect(draw).toBeTypeOf('function');

    if (measure.dimension === 'blur' && Number.parseFloat(measure.length) === 0) {
        expect(classesOf(draw?.(measure.value) ?? '').filter((name) => name.includes('backdrop-blur'))).toEqual([]);

        return;
    }

    expect(classesOf(draw?.(measure.value) ?? '')).toContain(utilityOf(measure));
});
