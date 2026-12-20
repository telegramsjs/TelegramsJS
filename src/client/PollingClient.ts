import { setTimeout, clearTimeout } from "node:timers";
import { Events } from "../util/Constants";
import { HTTPResponseError } from "../errors/HTTPResponseError";
import type { TelegramClient, ILoginOptions } from "./TelegramClient";

const MinErrorDelay = 1000;

const MaxErrorDelay = 60_000;

/**
 * Error codes after which repeating getUpdates makes no sense: the token is invalid or another instance of the bot receives updates.
 */
const FatalErrorCodes = [401, 404, 409];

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
   * The pause before the next request after an error, doubles after each error in a row.
   */
  #errorDelay: number = 0;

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

    let delay = this.client.options?.pollingTimeout ?? 300;

    try {
      const response = await this.client
        .getUpdates({ ...options, offset }, { signal })
        .catch((err) => {
          if (signal.aborted) return [];
          delay = this.#nextErrorDelay(err);
          throw err;
        });

      if (!signal.aborted) this.#confirmedOffset = offset;

      this.#errorDelay = 0;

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
      if (
        err instanceof HTTPResponseError &&
        FatalErrorCodes.includes(Number(err.code))
      ) {
        this.close();
        this.client.emit(Events.Disconnect);
      }
      if (this.client.eventNames().indexOf(Events.Error) === -1) {
        throw err;
      }
      this.client.emit(Events.Error, [this.offset, err]);
    } finally {
      if (!signal.aborted) {
        this.#timer = setTimeout(async () => {
          await this.poll(options);
        }, delay);
      }
    }
  }

  /**
   * Calculates the pause after a failed request: it doubles from 1 second up to 1 minute, but is not shorter than `retry_after`.
   * @param err - The error of the request.
   * @returns The pause in milliseconds.
   */
  #nextErrorDelay(err: unknown): number {
    this.#errorDelay = Math.min(
      Math.max(this.#errorDelay * 2, MinErrorDelay),
      MaxErrorDelay,
    );

    const retryAfter =
      err instanceof HTTPResponseError ? err.parameters?.retry_after : 0;

    return Math.max(this.#errorDelay, (retryAfter ?? 0) * 1000);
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
    this.#errorDelay = 0;
    if (this.#timer) clearTimeout(this.#timer);
    return (this.isClosed = true);
  }
}

export { PollingClient };
