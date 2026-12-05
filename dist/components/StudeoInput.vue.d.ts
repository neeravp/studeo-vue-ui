type __VLS_Props = {
    variant?: 'outline' | 'filled';
    size?: 'sm' | 'md' | 'lg';
    modelValue?: string;
    type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';
    label?: string;
    hint?: string;
    error?: string;
    icon?: string;
    iconTrailing?: string;
    viewable?: boolean;
    disabled?: boolean;
    readonly?: boolean;
    loading?: boolean;
    controlClass?: string;
};
declare const __VLS_template: () => {
    __VLS_Slots: {
        icon?: (props: {}) => any;
    } & {
        'icon-trailing'?: (props: {}) => any;
    };
};
type __VLS_Slots = ReturnType<typeof __VLS_template>['__VLS_Slots'];
declare const __VLS_base: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    size: "sm" | "md" | "lg";
    label: string;
    type: "number" | "search" | "text" | "tel" | "email" | "password" | "url";
    variant: "outline" | "filled";
    disabled: boolean;
    loading: boolean;
    icon: string;
    iconTrailing: string;
    error: string;
    readonly: boolean;
    modelValue: string;
    hint: string;
    controlClass: string;
    viewable: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
