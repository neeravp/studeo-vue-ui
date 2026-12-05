type Option = string | number | {
    value: string | number;
    label: string | number;
};
type __VLS_Props = {
    variant?: 'outline' | 'filled';
    size?: 'sm' | 'md' | 'lg';
    modelValue?: string | number;
    options: Option[];
    value?: string | number;
    placeholder?: string;
    label?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    loading?: boolean;
    controlClass?: string;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
    "update:value": (value: string) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
    "onUpdate:value"?: ((value: string) => any) | undefined;
}>, {
    size: "sm" | "md" | "lg";
    label: string;
    variant: "outline" | "filled";
    disabled: boolean;
    loading: boolean;
    error: string;
    value: string | number;
    placeholder: string;
    modelValue: string | number;
    hint: string;
    controlClass: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
