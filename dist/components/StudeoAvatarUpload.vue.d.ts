type __VLS_Props = {
    modelValue?: File | null;
    name: string;
    src?: string;
    srcset?: string;
    outputWidth: number;
    outputHeight: number;
    accept?: string;
    maxSize?: number;
    error?: string;
    progress?: number;
    removable?: boolean;
    disabled?: boolean;
    controlClass?: string;
    currentClass?: string;
    cropClass?: string;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: File | null) => any;
    remove: () => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    "onUpdate:modelValue"?: ((value: File | null) => any) | undefined;
    onRemove?: (() => any) | undefined;
}>, {
    progress: number;
    disabled: boolean;
    error: string;
    src: string;
    srcset: string;
    accept: string;
    modelValue: File | null;
    maxSize: number;
    controlClass: string;
    removable: boolean;
    currentClass: string;
    cropClass: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
