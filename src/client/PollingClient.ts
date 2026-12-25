import { setTimeout, clearTimeout } from "node:timers";
import { Events } from "../util/Constants";
import { HTTPResponseError } from "../errors/HTTPResponseError";
import type { Update } from "@telegram.ts/types";
import type { TelegramClient, ILoginOptions } from "./TelegramClient";

const MinErrorDelay = 1000;

const MaxErrorDelay = 60_000;

/**
 * Error codes after which repeating getUpdates makes no sense: the token is invalid or another instance of the bot receives updates.
 */
const FatalErrorCodes = [401, 404, 409];

/**
 * The most updates that one getUpdates request returns.
 */
const MaxUpdatesLimit = 100;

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
   * The identifiers of the updates whose listeners are still running, the oldest first. Filled only with `atLeastOnce`.
   */
  #unfinished = new Set<number>();

  /**
   * Sends the next request without waiting for the pause, set while the pause lasts because of unfinished updates.
   */
  #resume: (() => void) | null = null;

  #isStalled: boolean = false;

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
   * Resolves when the client is ready, rejects if the bot can't be fetched.
   * @param options - The polling options.
   */
  async startPolling(options: ILoginOptions["polling"] = {}): Promise<void> {
    const user = await this.client.getMe();
    if (this.isClosed) return;

    this.client.user = user;
    this.client.readyTimestamp = Date.now();
    this.client.emit(Events.Ready, this.client);

    this.poll(options);
  }

  /**
   * Polls for new updates from Telegram.
   * Errors of the connection go to the `error` event, or to a process warning without an `error` listener.
   * An error of an update listener without an `error` listener rejects, which ends the process.
   * @param options - The polling options.
   */
  async poll(options: ILoginOptions["polling"]): Promise<void> {
    if (this.isClosed) return;

    const { atLeastOnce, ...params } = options ?? {};
    const offset = this.#handledOffset;
    const hasUnfinished = offset !== this.offset;
    const pause = this.client.options?.pollingTimeout ?? 300;
    const controller = new AbortController();
    const { signal } = controller;

    this.#controller = controller;

    let delay = 0;
    let response: Update[] = [];

    try {
      response = await this.client.getUpdates(
        { ...params, offset, ...(hasUnfinished && { limit: MaxUpdatesLimit }) },
        { signal },
      );

      this.#confirmedOffset = offset;
      this.#errorDelay = 0;

      if (response.length === 0 && !params.timeout) {
        delay = pause;
      }

      if (hasUnfinished) {
        const isFull = response.length === MaxUpdatesLimit;
        response = response.filter((data) => data.update_id >= this.offset);
        this.#warnIfStalled(isFull && response.length === 0);
      }
    } catch (err) {
      if (signal.aborted) return;

      delay = this.#nextErrorDelay(err);

      if (
        err instanceof HTTPResponseError &&
        FatalErrorCodes.includes(Number(err.code))
      ) {
        this.close();
        this.client.emit(Events.Disconnect, this.client);
      }

      if (this.client.listenerCount(Events.Error) > 0) {
        this.client.emit(Events.Error, err, this.offset);
      } else {
        const { name, message, code } = err as NodeJS.ErrnoException;
        process.emitWarning(message, {
          type: name,
          ...(code !== undefined && { code: String(code) }),
        });
      }
    }

    const errors: unknown[] = [];

    for (const data of response) {
      if (signal.aborted) break;

      this.offset = data.update_id + 1;

      const pendingBefore = this.client.pendingListeners.size;

      try {
        this.client.worker.handleUpdate(data);
      } catch (err) {
        if (this.client.listenerCount(Events.Error) === 0) {
          errors.push(err);
        } else {
          this.client.emit(Events.Error, err, this.offset);
        }
      }

      if (atLeastOnce) this.#trackListeners(data.update_id, pendingBefore);
    }

    if (!signal.aborted) {
      if (this.#unfinished.size > 0) {
        delay = Math.max(delay, pause || 300);
        if (this.#errorDelay === 0) {
          this.#resume = () => this.#schedule(options, 0);
        }
      }
      this.#schedule(options, delay);
    }

    if (errors.length > 0) throw errors[0];
  }

  /**
   * The offset before which all updates are handled: Telegram may forget them.
   */
  get #handledOffset(): number {
    const [oldest = this.offset] = this.#unfinished;
    return oldest;
  }

  #schedule(options: ILoginOptions["polling"], delay: number): void {
    if (this.#timer) clearTimeout(this.#timer);

    this.#timer = setTimeout(() => {
      this.#resume = null;
      this.poll(options);
    }, delay);
  }

  /**
   * Keeps the update unfinished until the async listeners that it started have settled.
   * @param updateId - The identifier of the update.
   * @param pendingBefore - The number of running listeners before the update.
   */
  #trackListeners(updateId: number, pendingBefore: number): void {
    const { pendingListeners } = this.client;
    if (pendingListeners.size === pendingBefore) return;

    this.#unfinished.add(updateId);

    Promise.allSettled([...pendingListeners].slice(pendingBefore)).then(() => {
      this.#unfinished.delete(updateId);
      if (this.#unfinished.size === 0) this.#resume?.();
    });
  }

  /**
   * Warns once when Telegram can't send new updates, because it returns only the first 100 not confirmed ones.
   * @param isStalled - Whether the last response had only updates that are already being handled.
   */
  #warnIfStalled(isStalled: boolean): void {
    if (isStalled && !this.#isStalled) {
      process.emitWarning(
        `Polling with "atLeastOnce" gets no new updates: the listeners of the update ${this.#handledOffset} are still running and ${MaxUpdatesLimit} updates wait for confirmation.`,
      );
    }
    this.#isStalled = isStalled;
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
    const offset = this.#handledOffset;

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
    this.#resume = null;
    if (this.#timer) clearTimeout(this.#timer);
    return (this.isClosed = true);
  }
}

export { PollingClient };
