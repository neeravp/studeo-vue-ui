/** What the checkbox, the switch and the select share: the same frame around a native control. */
export declare const ROOT = "flex flex-col gap-2 text-(color:--studeo-color-text) text-base";
export declare const ROW = "flex items-start gap-2";
export declare const HINT = "text-(color:--studeo-color-text-muted) text-sm";
export declare const CONTROL: string[];
type Attrs = Record<string, unknown>;
export declare function isFilled(value?: string): boolean;
/**
 * The identifier of the control, whether the error shows, the names that describe the control, whether the control is
 * invalid (its own error or the error of a field), and the attributes of the host that go to the control (all but the
 * ones the component writes, and the wiring of a field, which a control reads and never writes).
 */
export declare function useChoice(kind: string, props: {
    hint?: string;
    error?: string;
}, written: string[]): {
    attrs: import("vue").Attrs;
    id: import("vue").ComputedRef<string>;
    invalid: import("vue").ComputedRef<boolean>;
    controlInvalid: import("vue").ComputedRef<boolean>;
    describedBy: import("vue").ComputedRef<string>;
    controlAttributes: () => Attrs;
};
/**
 * The v-model of a text control: the value that the host binds goes on the control, and what the user types is reported.
 * While an input method is composing (a character that is still being built) nothing is reported; the end of the
 * composition reports it. The result is a function, so that it reads the bound value again at every render.
 */
export declare function textModel(bound: () => string | undefined, report: (value: string) => void): () => Attrs;
export {};
