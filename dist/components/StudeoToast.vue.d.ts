import { type VNode } from 'vue';
declare const _default: typeof __VLS_export;
export default _default;
declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    variant: {
        type: StringConstructor;
        default: string;
    };
    duration: {
        type: NumberConstructor;
        default: number;
    };
    icon: {
        type: StringConstructor;
        default: undefined;
    };
}>, () => VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}> | null, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, "dismiss"[], "dismiss", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    variant: {
        type: StringConstructor;
        default: string;
    };
    duration: {
        type: NumberConstructor;
        default: number;
    };
    icon: {
        type: StringConstructor;
        default: undefined;
    };
}>> & Readonly<{
    onDismiss?: ((...args: any[]) => any) | undefined;
}>, {
    variant: string;
    icon: string;
    duration: number;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
