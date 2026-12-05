type __VLS_Props = {
    variant?: 'outline' | 'filled';
    modelValue?: string;
    rows?: number;
    maxRows?: number;
    grow?: boolean;
    maxlength?: number;
    counter?: boolean;
    label?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    readonly?: boolean;
    loading?: boolean;
    controlClass?: string;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    label: string;
    variant: "outline" | "filled";
    disabled: boolean;
    loading: boolean;
    error: string;
    maxlength: number;
    readonly: boolean;
    modelValue: string;
    hint: string;
    controlClass: string;
    rows: number;
    maxRows: number;
    grow: boolean;
    counter: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
