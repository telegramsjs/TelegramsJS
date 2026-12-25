import { EventEmitter } from "node:events";
import type { TelegramClient } from "../../client/TelegramClient";

/**
 * A collector that receives the items of one chat from the router.
 */
interface IRoutedCollector<V> {
  handleCollect(item: V): Promise<void>;
}

/**
 * The key for collectors that receive the items of every chat.
 */
const AnyChat = "*";

const Routers = new WeakMap<
  TelegramClient,
  Map<string, CollectorRouter<any>>
>();

/**
 * Listens to one event of the client once for all collectors and passes each item only to the collectors of its chat.
 */
class CollectorRouter<V> {
  #routes = new Map<string, Set<IRoutedCollector<V>>>();

  /**
   * @param client - The client to listen to.
   * @param event - The event of the client.
   * @param chatIdOf - Returns the chat of an item.
   */
  constructor(
    public readonly client: TelegramClient,
    public readonly event: string,
    private readonly chatIdOf: (item: V) => string | undefined,
  ) {}

  /**
   * Returns the router of the event of the client, creating it on the first call.
   * @param client - The client to listen to.
   * @param event - The event of the client.
   * @param chatIdOf - Returns the chat of an item.
   * @returns The router of the event.
   */
  static of<V>(
    client: TelegramClient,
    event: string,
    chatIdOf: (item: V) => string | undefined,
  ): CollectorRouter<V> {
    let routers = Routers.get(client);
    if (!routers) Routers.set(client, (routers = new Map()));

    let router = routers.get(event);
    if (!router) {
      router = new CollectorRouter(client, event, chatIdOf);
      routers.set(event, router);
    }
    return router;
  }

  /**
   * Starts passing the items of the chat to the collector.
   * @param chatId - The chat of the collector, or `undefined` for every chat.
   * @param collector - The collector.
   */
  add(chatId: string | undefined, collector: IRoutedCollector<V>): void {
    if (this.#routes.size === 0) {
      (this.client as EventEmitter).on(this.event, this.dispatch);
    }

    const key = chatId ?? AnyChat;
    let collectors = this.#routes.get(key);
    if (!collectors) this.#routes.set(key, (collectors = new Set()));
    collectors.add(collector);
  }

  /**
   * Stops passing items to the collector.
   * @param chatId - The chat of the collector, or `undefined` for every chat.
   * @param collector - The collector.
   */
  delete(chatId: string | undefined, collector: IRoutedCollector<V>): void {
    const key = chatId ?? AnyChat;
    const collectors = this.#routes.get(key);
    if (!collectors?.delete(collector)) return;

    if (collectors.size === 0) this.#routes.delete(key);
    if (this.#routes.size === 0) {
      (this.client as EventEmitter).off(this.event, this.dispatch);
    }
  }

  /**
   * Passes the item to the collectors of its chat and to the collectors of every chat.
   * An error of a collector goes to the `error` event of the client.
   * @param item - The item of the event.
   * @returns A promise that settles when all collectors handled the item.
   */
  dispatch = (item: V): Promise<unknown> | undefined => {
    const chatId = this.chatIdOf(item);
    const pending: Promise<unknown>[] = [];

    for (const key of [chatId, AnyChat]) {
      const collectors = key !== undefined && this.#routes.get(key);
      if (!collectors) continue;

      for (const collector of [...collectors]) {
        pending.push(
          collector
            .handleCollect(item)
            .catch((err) =>
              this.client[EventEmitter.captureRejectionSymbol](err, this.event),
            ),
        );
      }
    }

    return pending.length > 0 ? Promise.all(pending) : undefined;
  };
}

export { CollectorRouter, type IRoutedCollector };
