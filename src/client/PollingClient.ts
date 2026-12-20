import { setTimeout, clearTimeout } from "node:timers";
import { Events } from "../util/Constants";
import type { TelegramClient, ILoginOptions } from "./TelegramClient";

/**
 * Represents a client for handling Telegram updates using long polling.
 */
class PollingClient {
  /**
   * The offset used to keep track of the latest updates.
   */
  public offset: number;

  /**
   * Indicates whether the polling client is closed.
   */
  public isClosed: boolean = false;

  /**
   * The offset that Telegram has already received, updates before it won't be sent again.
   */
  #confirmedOffset: number;

  #controller: AbortController | null = null;

  #timer: NodeJS.Timeout | null = null;

  /**
   * Creates an instance of PollingClient.
   * @param client - The Telegram client instance.
   * @param offset - The initial offset for polling.
   */
  constructor(
    public readonly client: TelegramClient,
    offset?: number,
  ) {
    this.offset = offset || 0;

    this.#confirmedOffset = this.offset;
  }

  /**
   * Starts the polling process to receive updates from Telegram.
   * @param options - The polling options.
   */
  async startPolling(options: ILoginOptions["polling"] = {}): Promise<void> {
    try {
      const res = await this.client.getMe();
      this.client.user = res;
      this.client.readyTimestamp = Date.now();
      this.client.emit(Events.Ready, this.client);

      await this.poll(options);
    } catch (err) {
      if (this.client.eventNames().indexOf(Events.Error) === -1) {
        this.client.emit(Events.Disconnect);
        throw err;
      }
      this.client.emit(Events.Error, [this.offset, err]);
    }
  }

  /**
   * Polls for new updates from Telegram.
   * @param options - The polling options.
   */
  async poll(options: ILoginOptions["polling"]): Promise<void> {
    if (this.isClosed) return;

    const { offset } = this;
    const controller = new AbortController();
    const { signal } = controller;

    this.#controller = controller;

    try {
      const response = await this.client
        .getUpdates({ ...options, offset }, { signal })
        .catch((err) => {
          if (signal.aborted) return [];
          throw err;
        });

      if (!signal.aborted) this.#confirmedOffset = offset;

      const errors: unknown[] = [];

      for (const data of response) {
        if (signal.aborted) break;

        this.offset = data.update_id + 1;

        try {
          this.client.worker.handleUpdate(data);
        } catch (err) {
          if (this.client.listenerCount(Events.Error) === 0) {
            errors.push(err);
          } else {
            this.client.emit(Events.Error, [this.offset, err]);
          }
        }
      }

      if (errors.length > 0) throw errors[0];
    } catch (err) {
      this.client.emit(Events.Disconnect);
      if (this.client.eventNames().indexOf(Events.Error) === -1) {
        throw err;
      }
      this.client.emit(Events.Error, [this.offset, err]);
    } finally {
      if (!signal.aborted) {
        this.#timer = setTimeout(async () => {
          await this.poll(options);
        }, this.client.options?.pollingTimeout ?? 300);
      }
    }
  }

  /**
   * Tells Telegram which updates were handled, so that they are not sent again after a restart.
   */
  async confirmOffset(): Promise<void> {
    const { offset } = this;

    if (offset === this.#confirmedOffset) return;

    try {
      await this.client.getUpdates(
        { offset, limit: 1, timeout: 0 },
        { timeout: 5000 },
      );
      this.#confirmedOffset = offset;
    } catch {
      // Closing must not fail without a network, Telegram will only repeat the last updates
    }
  }

  /**
   * Closes the polling client: aborts the current request and stops further updates.
   * @returns The closed state of the polling client.
   */
  close(): boolean {
    this.#controller?.abort();
    if (this.#timer) clearTimeout(this.#timer);
    return (this.isClosed = true);
  }
}

export { PollingClient };
