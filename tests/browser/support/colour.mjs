/**
 * Colours as the engine computes them. A computed colour comes back as `rgb(...)`, `oklab(...)`, `oklch(...)` or `color(...)` according to how it was written
 * and to the engine, so no test reads the numbers out of the string: the colour is drawn on a canvas of one pixel and read back as sRGB, in every engine alike.
 */

/** The sRGB colour, as three numbers from 0 to 255, that a CSS colour has once the engine has drawn it (a colour that is not valid draws as black). */
export async function srgb(page, colour) {
    return page.evaluate((value) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d', { willReadFrequently: true });

        context.fillStyle = value;
        context.fillRect(0, 0, 1, 1);

        return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
    }, colour);
}

/** The relative luminance of an sRGB colour (WCAG 2). */
export function luminance([red, green, blue]) {
    const [r, g, b] = [red, green, blue].map((part) => {
        const value = part / 255;

        return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The contrast ratio of two sRGB colours (WCAG 2). */
export function ratio(first, second) {
    const [high, low] = [luminance(first), luminance(second)].sort((a, b) => b - a);

    return (high + 0.05) / (low + 0.05);
}

/**
 * What an element computes for the colour of each variable, as sRGB. A probe is put inside the element, so a variable set on a region is read as that region
 * sees it. A variable that is not valid where it is read leaves the probe with the colour it inherits, which is a sentinel here, and is reported as `null`.
 */
export async function variableColours(page, names, selector = 'html') {
    const computed = await page.evaluate(
        ({ names, selector }) => {
            const parent = document.querySelector(selector);
            const probe = document.createElement('i');
            const sentinel = 'rgb(1, 2, 3)';

            probe.style.color = sentinel;
            parent.append(probe);

            const found = {};

            for (const name of names) {
                probe.style.color = sentinel;
                probe.style.color = `var(${name})`;
                const colour = getComputedStyle(probe).color;

                found[name] = colour === sentinel ? null : colour;
            }

            probe.remove();

            return found;
        },
        { names, selector },
    );
    const result = {};

    for (const [name, colour] of Object.entries(computed)) {
        result[name] = colour === null ? null : await srgb(page, colour);
    }

    return result;
}

/**
 * The pairs of colours that fail, for the colours that the page has in force, each with its ratio. For a foreground the report adds the ratio of the other of
 * white and black: the better of the two always reaches 4.58 (WCAG 2), so a foreground that fails was picked badly, by the engine or by the host, and the
 * colour it is on needs only a small change, or the foreground a rule of its own.
 */
export async function failingPairs(page, spec, selector = 'html') {
    const names = [...new Set(spec.contrast.flatMap((pair) => [`--studeo-${pair.foreground}`, `--studeo-${pair.background}`]))];
    const colours = await variableColours(page, names, selector);
    const found = [];

    for (const pair of spec.contrast) {
        const foreground = colours[`--studeo-${pair.foreground}`];
        const background = colours[`--studeo-${pair.background}`];

        if (foreground === null || background === null) {
            found.push(`${pair.foreground} on ${pair.background}: a colour is not valid`);
        } else if (ratio(foreground, background) < pair.minimum) {
            found.push(`${pair.foreground} on ${pair.background}: ${ratio(foreground, background).toFixed(2)} to one, below ${pair.minimum}${otherChoice(pair, background)}`);
        }
    }

    return found;
}

function otherChoice(pair, background) {
    if (!pair.foreground.endsWith('-foreground')) {
        return '';
    }

    const best = Math.max(ratio([255, 255, 255], background), ratio([0, 0, 0], background));

    return `; the better of white and black reaches ${best.toFixed(2)} on this colour`;
}
