import { inject, type InjectionKey } from 'vue';
import { messageWords } from './messageWords';

/** The text that a component writes itself, in English, from the messages of the specification (`npm run messages`). A host gives other text, or other words, by providing `messagesKey`. */
export const defaultMessages = messageWords;

export type MessageKey = keyof typeof defaultMessages;

export const messagesKey: InjectionKey<Partial<Record<MessageKey, string>>> = Symbol('studeo-messages');

/** The function that gives the text of a message: the one that the host provides, or the English one. */
export function useMessages(): (key: MessageKey) => string {
    const provided = inject(messagesKey, {});

    return (key) => provided[key] ?? defaultMessages[key];
}
