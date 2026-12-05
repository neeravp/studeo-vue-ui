import specification from '../vendor/studeo/ui-spec/tokens.json';

// The page of the contrast: for every pair of colours that the specification lists, the ratio that the engine gives to the colours in force.
// Written for the gallery of the package only; it is not part of the package that a host installs.
interface Pair {
    foreground: string;
    background: string;
    minimum: number;
}

type Colour = [number, number, number];

const pairs = specification.contrast as Pair[];
const canvas = document.createElement('canvas');

canvas.width = canvas.height = 1;

const context = canvas.getContext('2d', { willReadFrequently: true })!;
const probe = document.createElement('i');

probe.hidden = true;
document.body.append(probe);

/** The colour of a variable as three numbers of sRGB: the engine computes it, a canvas of one pixel gives it back in one notation. */
function read(variable: string): Colour {
    probe.style.color = '';
    probe.style.color = `var(${variable})`;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = '#000000';
    context.fillStyle = getComputedStyle(probe).color;
    context.fillRect(0, 0, 1, 1);

    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;

    return [red, green, blue];
}

function luminance(colour: Colour): number {
    const [r, g, b] = colour.map((part) => {
        const value = part / 255;

        return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(first: Colour, second: Colour): number {
    const [high, low] = [luminance(first), luminance(second)].sort((a, b) => b - a);

    return (high + 0.05) / (low + 0.05);
}

function cell(text: string, name?: string): HTMLTableCellElement {
    const element = document.createElement('td');

    element.textContent = text;

    if (name !== undefined) {
        element.setAttribute(name, '');
    }

    return element;
}

const body = document.querySelector('[data-gallery-pairs]')!;

for (const pair of pairs) {
    const row = document.createElement('tr');
    const sample = cell('');
    const label = document.createElement('span');

    label.textContent = 'Aa';
    label.setAttribute('data-gallery-sample', '');
    label.style.cssText = `color: var(--studeo-${pair.foreground}); background: var(--studeo-${pair.background}); padding: 0.125rem 0.5rem;`;
    sample.append(label);
    row.setAttribute('data-gallery-pair', '');
    row.dataset.foreground = `--studeo-${pair.foreground}`;
    row.dataset.background = `--studeo-${pair.background}`;
    row.dataset.minimum = String(pair.minimum);
    row.append(cell(pair.foreground), cell(pair.background), cell(String(pair.minimum)), sample, cell('', 'data-gallery-ratio'), cell('', 'data-gallery-result'));
    body.append(row);
}

let updates = 0;

/** Reads every pair again from the colours in force and writes the ratios, the outcomes and the summary. */
function update(): void {
    let short = 0;
    const rows = [...document.querySelectorAll<HTMLElement>('[data-gallery-pair]')];

    for (const row of rows) {
        const reached = ratio(read(row.dataset.foreground!), read(row.dataset.background!));
        const passes = reached >= Number(row.dataset.minimum);

        row.querySelector('[data-gallery-ratio]')!.textContent = reached.toFixed(2);
        row.querySelector('[data-gallery-result]')!.textContent = passes ? 'reaches it' : 'falls short';
        row.dataset.galleryOutcome = passes ? 'pass' : 'fail';
        short += passes ? 0 : 1;
    }

    document.querySelector('[data-gallery-summary]')!.textContent = short === 0
        ? `All ${rows.length} pairs reach their contrast.`
        : `${short} of ${rows.length} pairs fall short of their contrast.`;
    document.documentElement.dataset.galleryUpdates = String(++updates);
}

update();

// The colours change when the class of the root element changes (the dark mode) or when a style is added to or changed in the head; the table follows.
const watch = new MutationObserver(update);

watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
watch.observe(document.head, { childList: true, subtree: true, characterData: true });
