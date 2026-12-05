import { type PropType, type VNode } from 'vue';
declare const _default: typeof __VLS_export;
export default _default;
declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    variant: {
        type: PropType<"info" | "success" | "warning" | "danger">;
        default: string;
    };
    icon: {
        type: StringConstructor;
        default: undefined;
    };
    dismissible: {
        type: BooleanConstructor;
        default: boolean;
    };
}>, () => VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}> | null, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, "dismiss"[], "dismiss", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    variant: {
        type: PropType<"info" | "success" | "warning" | "danger">;
        default: string;
    };
    icon: {
        type: StringConstructor;
        default: undefined;
    };
    dismissible: {
        type: BooleanConstructor;
        default: boolean;
    };
}>> & Readonly<{
    onDismiss?: ((...args: any[]) => any) | undefined;
}>, {
    variant: "info" | "warning" | "danger" | "success";
    icon: string;
    dismissible: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
