type __VLS_Props = {
    modelValue?: File | File[] | null;
    name?: string;
    accept?: string;
    multiple?: boolean;
    maxSize?: number;
    maxFiles?: number;
    label?: string;
    hint?: string;
    error?: string;
    progress?: number;
    disabled?: boolean;
    controlClass?: string;
    zoneClass?: string;
};
declare function clear(): void;
declare const __VLS_template: () => {
    __VLS_Slots: {
        default?: (props: {}) => any;
    };
};
type __VLS_Slots = ReturnType<typeof __VLS_template>['__VLS_Slots'];
declare const __VLS_base: import("vue").DefineComponent<__VLS_Props, {
    clear: typeof clear;
    unwelcome: import("vue").ComputedRef<boolean>;
}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: File | File[] | null) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    "onUpdate:modelValue"?: ((value: File | File[] | null) => any) | undefined;
}>, {
    name: string;
    label: string;
    progress: number;
    disabled: boolean;
    error: string;
    accept: string;
    multiple: boolean;
    modelValue: File | File[] | null;
    maxSize: number;
    maxFiles: number;
    hint: string;
    controlClass: string;
    zoneClass: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
