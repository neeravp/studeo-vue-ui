import { computed, useAttrs, useId } from 'vue';
import { WIRING, type Wiring } from './fieldControl';

/** What the checkbox, the switch and the select share: the same frame around a native control. */
export const ROOT = 'flex flex-col gap-2 text-(color:--studeo-color-text) text-base';
export const ROW = 'flex items-start gap-2';
export const HINT = 'text-(color:--studeo-color-text-muted) text-sm';
export const CONTROL = ['peer absolute inset-0 m-0 size-full appearance-none opacity-0 cursor-pointer', 'disabled:cursor-not-allowed'];

type Attrs = Record<string, unknown>;

export function isFilled(value?: string): boolean {
    return typeof value === 'string' && value !== '';
}

function wiringOf(attrs: Attrs): Wiring | undefined {
    return attrs[WIRING] as Wiring | undefined;
}

/** The identifier of the author, else the one that a field gives, else the generated one. */
function idOf(attrs: Attrs, generated: string): string {
    return typeof attrs.id === 'string' ? attrs.id : (wiringOf(attrs)?.id ?? generated);
}

/** The names of the hint and the error that show, then the names that a field gives, none twice. */
function namesOf(attrs: Attrs, id: string, props: { hint?: string; error?: string }): string {
    const own = [isFilled(props.hint) ? `${id}-hint` : null, isFilled(props.error) ? `${id}-error` : null].filter((name) => name !== null);

    return [...new Set([...own, ...(wiringOf(attrs)?.describedBy ?? [])])].join(' ');
}

function isInvalidByField(own: boolean, attrs: Attrs): boolean {
    return own || wiringOf(attrs)?.invalid === true;
}

function attributesOf(attrs: Attrs, written: string[]): Attrs {
    return Object.fromEntries(Object.entries(attrs).filter(([name]) => !written.includes(name)));
}

/**
 * The identifier of the control, whether the error shows, the names that describe the control, whether the control is
 * invalid (its own error or the error of a field), and the attributes of the host that go to the control (all but the
 * ones the component writes, and the wiring of a field, which a control reads and never writes).
 */
export function useChoice(kind: string, props: { hint?: string; error?: string }, written: string[]) {
    const attrs = useAttrs();
    const generated = `studeo-${kind}-${useId()}`;
    const id = computed(() => idOf(attrs, generated));
    const invalid = computed(() => isFilled(props.error));
    const describedBy = computed(() => namesOf(attrs, id.value, props));
    const controlInvalid = computed(() => isInvalidByField(invalid.value, attrs));
    const controlAttributes = () => attributesOf(attrs, [...written, WIRING]);

    return { attrs, id, invalid, controlInvalid, describedBy, controlAttributes };
}

function valueOf(event: Event): string {
    return (event.target as HTMLInputElement).value;
}

/**
 * The v-model of a text control: the value that the host binds goes on the control, and what the user types is reported.
 * While an input method is composing (a character that is still being built) nothing is reported; the end of the
 * composition reports it. The result is a function, so that it reads the bound value again at every render.
 */
export function textModel(bound: () => string | undefined, report: (value: string) => void): () => Attrs {
    const typed = (event: Event): void => {
        if (!(event as InputEvent).isComposing) {
            report(valueOf(event));
        }
    };

    return () => ({
        ...(bound() === undefined ? {} : { value: bound() }),
        onInput: typed,
        onCompositionend: (event: Event) => report(valueOf(event)),
    });
}
