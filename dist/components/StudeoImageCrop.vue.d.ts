type __VLS_Props = {
    modelValue?: File | null;
    outputWidth: number;
    outputHeight: number;
    type?: 'jpeg' | 'png';
    quality?: number;
    maxZoom?: number;
    accept?: string;
    maxSize?: number;
    name?: string;
    label?: string;
    hint?: string;
    error?: string;
    progress?: number;
    disabled?: boolean;
    controlClass?: string;
    stageClass?: string;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: File | null) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    "onUpdate:modelValue"?: ((value: File | null) => any) | undefined;
}>, {
    name: string;
    label: string;
    type: "jpeg" | "png";
    progress: number;
    disabled: boolean;
    error: string;
    accept: string;
    modelValue: File | null;
    maxSize: number;
    hint: string;
    controlClass: string;
    maxZoom: number;
    quality: number;
    stageClass: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
