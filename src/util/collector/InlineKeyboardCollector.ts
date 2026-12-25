import { Events, CollectorEvents } from "../Constants";
import { TelegramClient } from "../../client/TelegramClient";
import { Collector, ICollectorOptions } from "./Collector";
import { CollectorRouter } from "./CollectorRouter";
import type { CallbackQuery } from "../../structures/CallbackQuery";

/**
 * Limits the collector to the buttons of a chat or of a single message.
 */
interface IInlineKeyboardCollectorTarget {
  chatId?: string;
  messageId?: string;
  ephemeralMessageId?: number;
}

/**
 * Collector class for handling inline keyboard callback queries.
 */
class InlineKeyboardCollector extends Collector<string, CallbackQuery> {
  /**
   * Creates an instance of InlineKeyboardCollector.
   * @param client - The TelegramClient instance.
   * @param options - The options for the collector.
   * @param target - The chat or message whose buttons are collected, all of them if omitted.
   */
  constructor(
    public readonly client: TelegramClient,
    options: ICollectorOptions<string, CallbackQuery> = {},
    public readonly target: IInlineKeyboardCollectorTarget = {},
  ) {
    super(options);

    const router = CollectorRouter.of<CallbackQuery>(
      client,
      Events.CallbackQuery,
      (query) => query.message?.chat?.id,
    );
    router.add(target.chatId, this);
    this.once(CollectorEvents.End, () => router.delete(target.chatId, this));
  }

  /**
   * Collects the callback query.
   * @param callbackQuery - The callback query context.
   * @returns The ID of the callback query or null.
   */
  collect(callbackQuery: CallbackQuery): string | null {
    if (!this.isTarget(callbackQuery)) return null;
    return callbackQuery.id || null;
  }

  /**
   * Disposes of the callback query.
   * @param callbackQuery - The callback query context.
   * @returns The ID of the callback query or null.
   */
  dispose(callbackQuery: CallbackQuery): string | null {
    return this.isTarget(callbackQuery) ? callbackQuery.id : null;
  }

  /**
   * Checks whether the callback query comes from the target chat or message.
   * @param callbackQuery - The callback query context.
   * @returns True if the callback query should be handled.
   */
  private isTarget({ message }: CallbackQuery): boolean {
    const { chatId, messageId, ephemeralMessageId } = this.target;

    if (chatId !== undefined && message?.chat?.id !== chatId) return false;
    if (ephemeralMessageId !== undefined) {
      return message?.ephemeralMessageId === ephemeralMessageId;
    }
    return messageId === undefined || message?.id === messageId;
  }
}

export { InlineKeyboardCollector, type IInlineKeyboardCollectorTarget };
