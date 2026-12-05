import { type PropType, type VNode } from 'vue';
declare const _default: typeof __VLS_export;
export default _default;
declare const __VLS_export: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    label: {
        type: StringConstructor;
        required: true;
    };
    search: {
        type: StringConstructor;
        default: undefined;
    };
    searchable: {
        type: BooleanConstructor;
        default: boolean;
    };
    sort: {
        type: StringConstructor;
        default: undefined;
    };
    currentPage: {
        type: NumberConstructor;
        default: number;
    };
    lastPage: {
        type: NumberConstructor;
        default: number;
    };
    perPage: {
        type: NumberConstructor;
        default: number;
    };
    perPageOptions: {
        type: PropType<number[]>;
        default: undefined;
    };
    total: {
        type: NumberConstructor;
        default: number;
    };
    firstUrl: {
        type: StringConstructor;
        default: undefined;
    };
    lastUrl: {
        type: StringConstructor;
        default: undefined;
    };
    previousUrl: {
        type: StringConstructor;
        default: undefined;
    };
    nextUrl: {
        type: StringConstructor;
        default: undefined;
    };
    loading: {
        type: BooleanConstructor;
        default: boolean;
    };
}>, () => VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    label: {
        type: StringConstructor;
        required: true;
    };
    search: {
        type: StringConstructor;
        default: undefined;
    };
    searchable: {
        type: BooleanConstructor;
        default: boolean;
    };
    sort: {
        type: StringConstructor;
        default: undefined;
    };
    currentPage: {
        type: NumberConstructor;
        default: number;
    };
    lastPage: {
        type: NumberConstructor;
        default: number;
    };
    perPage: {
        type: NumberConstructor;
        default: number;
    };
    perPageOptions: {
        type: PropType<number[]>;
        default: undefined;
    };
    total: {
        type: NumberConstructor;
        default: number;
    };
    firstUrl: {
        type: StringConstructor;
        default: undefined;
    };
    lastUrl: {
        type: StringConstructor;
        default: undefined;
    };
    previousUrl: {
        type: StringConstructor;
        default: undefined;
    };
    nextUrl: {
        type: StringConstructor;
        default: undefined;
    };
    loading: {
        type: BooleanConstructor;
        default: boolean;
    };
}>> & Readonly<{}>, {
    search: string;
    sort: string;
    loading: boolean;
    currentPage: number;
    lastPage: number;
    perPage: number;
    perPageOptions: number[];
    total: number;
    firstUrl: string;
    lastUrl: string;
    previousUrl: string;
    nextUrl: string;
    searchable: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
