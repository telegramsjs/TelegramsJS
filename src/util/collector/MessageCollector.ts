import { Events, CollectorEvents } from "../Constants";
import { TelegramError } from "../../errors/TelegramError";
import { ErrorCodes } from "../../errors/ErrorCodes";
import { TelegramClient } from "../../client/TelegramClient";
import type { Chat } from "../../structures/chat/Chat";
import type { Message } from "../../structures/message/Message";
import { CollectorRouter } from "./CollectorRouter";
import { Collector, type ICollectorOptions } from "./Collector";

/**
 * Collector class for handling messages in a specific chat.
 */
class MessageCollector extends Collector<string, Message> {
  /**
   * Creates an instance of MessageCollector.
   * @param client - The TelegramClient instance.
   * @param chat - The chat in which messages are being collected.
   * @param options - The options for the collector.
   */
  constructor(
    public readonly client: TelegramClient,
    public readonly chat: Chat,
    options: ICollectorOptions<string, Message> = {},
  ) {
    super(options);

    if (!chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    for (const event of [
      Events.Message,
      Events.GuestMessage,
      Events.ChannelPost,
      Events.BusinessMessage,
    ]) {
      const router = CollectorRouter.of<Message>(
        client,
        event,
        (message) => message.chat?.id,
      );
      router.add(chat.id, this);
      this.once(CollectorEvents.End, () => router.delete(chat.id, this));
    }
  }

  /**
   * Collects a message.
   * @param message - The message context.
   * @returns The ID of the message or null.
   */
  collect(message: Message): string | null {
    if (message.chat?.id !== this.chat.id) return null;
    return message.id;
  }

  /**
   * Disposes of a message.
   * @param message - The message context.
   * @returns The ID of the message or null.
   */
  dispose(message: Message): string | null {
    return message.chat?.id === this.chat.id ? message.id : null;
  }
}

export { MessageCollector };
