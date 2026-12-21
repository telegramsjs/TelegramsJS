import { Collection } from "@telegram.ts/collection";
import { Events, ReactionCollectorEvents } from "../Constants";
import { TelegramError } from "../../errors/TelegramError";
import { ErrorCodes } from "../../errors/ErrorCodes";
import type { TelegramClient } from "../../client/TelegramClient";
import type { MessageReactionUpdated } from "../../structures/MessageReactionUpdated";
import type { Chat } from "../../structures/chat/Chat";
import type { PossiblyAsync } from "../../types";
import { CollectorRouter } from "./CollectorRouter";
import {
  Collector,
  type ICollectorEvent,
  type ICollectorOptions,
} from "./Collector";

/**
 * Interface for reaction event collector.
 */
interface IReactionEventCollector extends ICollectorEvent<
  string,
  MessageReactionUpdated
> {
  /**
   * Event emitted when a user reacts.
   * @param data - The collection of user reactions.
   */
  user: (
    data: Collection<string, MessageReactionUpdated[]>,
  ) => PossiblyAsync<void>;

  /**
   * Event emitted when a reaction is created.
   * @param data - The reaction context.
   */
  create: (data: MessageReactionUpdated) => PossiblyAsync<void>;
}

/**
 * Collector class for handling message reactions in a specific chat.
 */
class ReactionCollector extends Collector<string, MessageReactionUpdated> {
  /**
   * Collection of users and their reactions.
   */
  public users: Collection<string, MessageReactionUpdated[]> = new Collection();

  /**
   * Creates an instance of ReactionCollector.
   * @param client - The TelegramClient instance.
   * @param chat - The chat in which reactions are being collected.
   * @param options - The options for the collector.
   */
  constructor(
    public readonly client: TelegramClient,
    public readonly chat: Chat,
    options: ICollectorOptions<string, MessageReactionUpdated> = {},
  ) {
    super(options);

    if (!chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    const router = CollectorRouter.of<MessageReactionUpdated>(
      client,
      Events.MessageReaction,
      (reaction) => reaction.chat?.id,
    );
    router.add(chat.id, this);
    this.once(ReactionCollectorEvents.End, () => router.delete(chat.id, this));
  }

  /**
   * Registers an event listener for reaction events.
   * @param event - The event name.
   * @param listener - The event listener.
   * @returns The current instance of ReactionCollector.
   */
  override on<K extends keyof IReactionEventCollector>(
    event: K,
    listener: IReactionEventCollector[K],
  ): this {
    super.on(event, listener);
    return this;
  }

  /**
   * Registers a one-time event listener for reaction events.
   * @param event - The event name.
   * @param listener - The event listener.
   * @returns The current instance of ReactionCollector.
   */
  override once<K extends keyof IReactionEventCollector>(
    event: K,
    listener: IReactionEventCollector[K],
  ): this {
    super.once(event, listener);
    return this;
  }

  /**
   * Collects a reaction.
   * @param reaction - The reaction context.
   * @returns The key of the reaction or null.
   */
  collect(reaction: MessageReactionUpdated): string | null {
    const { chat, emojiSummary, customEmojiSummary, paidEmoji } = reaction;

    if (paidEmoji !== undefined) {
      return null;
    }

    const addedEmoji = emojiSummary?.added ?? customEmojiSummary?.added ?? [];
    const removedEmoji =
      emojiSummary?.removed ?? customEmojiSummary?.removed ?? [];

    const isReactionInCorrectChat = this.chat.id === chat.id;
    const hasNewOrOldReaction =
      addedEmoji?.length > 0 || removedEmoji?.length > 0;

    if (!isReactionInCorrectChat || !hasNewOrOldReaction) {
      return null;
    }

    this.handleUsers(reaction);

    return addedEmoji[0] || removedEmoji[0] || null;
  }

  /**
   * Disposes of a reaction.
   * @param reaction - The reaction context.
   * @returns The key of the reaction or null.
   */
  dispose(reaction: MessageReactionUpdated): string | null {
    const { chat, emojiSummary, customEmojiSummary, paidEmoji } = reaction;

    if (paidEmoji !== undefined) {
      return null;
    }

    const addedEmoji = emojiSummary?.added ?? customEmojiSummary?.added ?? [];
    const removedEmoji =
      emojiSummary?.removed ?? customEmojiSummary?.removed ?? [];

    const isReactionInCorrectChat = this.chat.id === chat.id;
    const hasNewOrOldReaction =
      addedEmoji.length > 0 || removedEmoji.length > 0;

    if (isReactionInCorrectChat && hasNewOrOldReaction) {
      return addedEmoji[0] || removedEmoji[0] || null;
    } else {
      return null;
    }
  }

  /**
   * Handles users' reactions.
   * @param reaction - The reaction context.
   */
  handleUsers(reaction: MessageReactionUpdated) {
    if (!reaction.user?.id) return;
    if (!this.users.has(reaction.user.id)) {
      if (this.users.size === 0) {
        this.emit(ReactionCollectorEvents.Create, reaction);
      }
      this.users.set(reaction.user.id, [reaction]);
      return;
    }
    const getUser = this.users.get(reaction.user.id) || [];
    this.emit(
      ReactionCollectorEvents.User,
      new Collection([[reaction.user.id, [...getUser, reaction]]]),
    );
    this.users.set(reaction.user.id, [...getUser, reaction]);
    return;
  }
}

export { ReactionCollector, type IReactionEventCollector };
