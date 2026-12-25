import { randomBytes } from "node:crypto";
import { EventEmitter } from "node:events";
import type { Buffer } from "node:buffer";
import type { ReadStream } from "node:fs";
import type { TlsOptions } from "node:tls";
import type { RequestListener } from "node:http";
import type { Update } from "@telegram.ts/types";
import type { IRestOptions } from "../rest/Rest";
import { BaseClient } from "./BaseClient";
import { PollingClient } from "./PollingClient";
import { WebhookClient } from "./WebhookClient";
import { WorkerClient } from "./WorkerClient";
import { TelegramError } from "../errors/TelegramError";
import { ErrorCodes } from "../errors/ErrorCodes";
import type { ClientUser } from "../structures/misc/client/ClientUser";
import type { User } from "../structures/misc/user/User";
import type { Chat } from "../structures/chat/Chat";
import {
  Events,
  DefaultPollingParameters,
  DefaultClientParameters,
} from "../util/Constants";

/**
 * Interface representing options for logging in.
 */
interface ILoginOptions {
  polling?: {
    offset?: number;
    limit?: number;
    timeout?: number;
    allowedUpdates?: ReadonlyArray<Exclude<keyof Update, "update_id">>;
    dropPendingUpdates?: boolean;
    /** Confirm an update to Telegram only after its async listeners have finished, so that updates interrupted by a crash are sent again after a restart. An update can then arrive twice. Defaults to false */
    atLeastOnce?: boolean;
  };
  webhook?: {
    url: string;
    /** The port of the webhook server. By default the port of `url`: 443 for https and 80 for http. Behind a reverse proxy pass the local port */
    port?: number;
    /** The host the webhook server listens on. By default all interfaces; the host of `url` is the public address and is not used */
    host?: string;
    path?: string;
    certificate?: Buffer | ReadStream | string;
    ipAddress?: string;
    maxConnections?: number;
    tlsOptions?: TlsOptions;
    requestCallback?: RequestListener;
    allowedUpdates?: ReadonlyArray<Exclude<keyof Update, "update_id">>;
    dropPendingUpdates?: boolean;
    /** The secret token that Telegram sends in every webhook request. A random token is generated if it is not set */
    secretToken?: string;
  };
  timeout?: number;
}

/**
 * Interface representing client options.
 */
interface ClientOptions {
  offset?: number;
  restOptions?: IRestOptions;
  chatCacheMaxSize?: number;
  userCacheMaxSize?: number;
  updateCacheMaxSize?: number;
  userCacheFilter?: (user: User) => boolean;
  chatCacheFilter?: (chat: Chat) => boolean;
  pollingTimeout?: number;
}

/**
 * Waits for the client to be ready, cancels the start if it takes longer than the timeout.
 * @param start - The start of the polling or the webhook.
 * @param timeout - The timeout in milliseconds.
 * @param cancel - Stops the started connection.
 */
async function withLoginTimeout(
  start: Promise<void>,
  timeout = 30_000,
  cancel: () => unknown,
): Promise<void> {
  let timer: NodeJS.Timeout | undefined;

  start.catch(() => {});

  try {
    await Promise.race([
      start,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          cancel();
          reject(new TelegramError(ErrorCodes.LoginTimeout));
        }, timeout);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Represents a Telegram client for interacting with the Telegram API.
 */
class TelegramClient extends BaseClient {
  /**
   * The client options merged with the default ones.
   */
  public readonly options: ClientOptions;

  /**
   * The polling client for handling updates via long polling.
   */
  public readonly polling: PollingClient;

  /**
   * The webhook client for handling updates via webhooks.
   */
  public readonly webhook: WebhookClient;

  /**
   * The worker client for handling updates.
   */
  public readonly worker: WorkerClient;

  /**
   * The timestamp when the client became ready.
   */
  public readyTimestamp: number | null = null;

  /**
   * The authenticated user associated with the client.
   */
  public user: ClientUser | null = null;

  /**
   * The promises of async event listeners that have not settled yet.
   * @internal
   */
  public readonly pendingListeners = new Set<Promise<unknown>>();

  /**
   * Creates an instance of TelegramClient.
   * @param authToken - The authentication token for the Telegram bot.
   * @param options - Optional client parameters.
   * @throws {TelegramError} If the authentication token is not specified.
   */
  constructor(
    public readonly authToken: string,
    options: ClientOptions = {},
  ) {
    const clientOptions: ClientOptions = {
      ...DefaultClientParameters,
      ...options,
      restOptions: {
        ...DefaultClientParameters.restOptions,
        ...options.restOptions,
      },
    };

    super(authToken, clientOptions);

    this.options = clientOptions;

    if (!authToken) {
      throw new TelegramError(ErrorCodes.MissingToken);
    }

    this.polling = new PollingClient(this, options?.offset);
    this.webhook = new WebhookClient(this);
    this.worker = new WorkerClient(this);
  }

  /**
   * Calls the listeners of the event like `EventEmitter`, and keeps the promises of async listeners, so `destroy()` can wait for them.
   * @param event - The name of the event.
   * @param args - The arguments for the listeners.
   * @returns `true` if the event had listeners, otherwise `false`.
   */
  override emit(event: string | symbol, ...args: any[]): boolean {
    const listeners = this.rawListeners(event);

    if (listeners.length === 0) {
      return super.emit(event, ...args);
    }

    for (const listener of listeners) {
      const result = Reflect.apply(listener, this, args);

      if (result && typeof result.then === "function") {
        const pending: Promise<unknown> = Promise.resolve(result).then(
          undefined,
          (err) => this[EventEmitter.captureRejectionSymbol](err, event),
        );
        this.pendingListeners.add(pending);
        pending.finally(() => this.pendingListeners.delete(pending));
      }
    }

    return true;
  }

  /**
   * Passes an error of an async event listener to the `error` event.
   * Without an `error` listener, or if it failed itself, the rejection stays unhandled.
   * @param err - The error thrown by the listener.
   * @param event - The name of the event.
   */
  override [EventEmitter.captureRejectionSymbol](
    err: unknown,
    event: string | symbol,
  ): void {
    if (event === Events.Error || this.listenerCount(Events.Error) === 0) {
      Promise.reject(err);
      return;
    }
    this.emit(Events.Error, err, this.webhook.offset || this.polling.offset);
  }

  /**
   * Gets the client's uptime in milliseconds.
   * @returns The uptime in milliseconds, or null if the client is not ready.
   */
  get uptime(): number | null {
    return this.readyTimestamp && Date.now() - this.readyTimestamp;
  }

  /**
   * Fetch about the client/bot
   */
  async fetchApplication(): Promise<ClientUser> {
    const client = await this.getMe();
    this.user = client;
    return client;
  }

  /**
   * Logs in to the Telegram API using the specified options.
   * @param options - The login options.
   * @throws {TelegramError} If invalid options are provided or the client is not ready in time.
   * @throws The error of the start, for example an invalid token or a busy port.
   */
  async login(
    options: ILoginOptions = { polling: DefaultPollingParameters },
  ): Promise<void> {
    if ("polling" in options) {
      this.polling.isClosed = false;
      await this.deleteWebhook(options.polling?.dropPendingUpdates);

      await withLoginTimeout(
        this.polling.startPolling({
          ...DefaultPollingParameters,
          ...options.polling,
        }),
        options.timeout,
        () => this.polling.close(),
      );

      return;
    }

    if ("webhook" in options) {
      if (typeof options.webhook?.url !== "string") {
        throw new TelegramError(ErrorCodes.MissingUrlParameter);
      }

      const parsedUrl = new URL(options.webhook.url);

      options.webhook.path ??= parsedUrl.pathname;
      options.webhook.port ??=
        Number(parsedUrl.port) || (parsedUrl.protocol === "http:" ? 80 : 443);
      options.webhook.secretToken ||= randomBytes(32).toString("hex");

      const {
        tlsOptions,
        host,
        port,
        path,
        requestCallback,
        ...webhookParams
      } = options.webhook;

      await this.setWebhook({
        allowedUpdates: DefaultPollingParameters.allowedUpdates,
        ...webhookParams,
      });

      await withLoginTimeout(
        this.webhook.startWebhook(
          path,
          options.webhook.secretToken,
          options.webhook,
        ),
        options.timeout,
        () => this.webhook.close(),
      );

      return;
    }

    throw new TelegramError(ErrorCodes.InvalidOptions);
  }

  /**
   * Destroys the client: stops receiving updates, waits for the async event listeners that are still running, then closes all connections.
   * @param options - The longest time to wait for the listeners, in milliseconds; without it the client waits for all of them.
   */
  async destroy({ timeout }: { timeout?: number } = {}): Promise<void> {
    this.polling.close();
    const webhookClosed = this.webhook.close();

    let timer: NodeJS.Timeout | undefined;
    const waitListeners = (async () => {
      while (this.pendingListeners.size > 0) {
        await Promise.allSettled(this.pendingListeners);
      }
    })();

    await Promise.race([
      waitListeners,
      ...(timeout !== undefined
        ? [new Promise((resolve) => (timer = setTimeout(resolve, timeout)))]
        : []),
    ]);
    clearTimeout(timer);

    await this.polling.confirmOffset();
    await webhookClosed;
    this.emit(Events.Disconnect, this);
  }

  /**
   * Asynchronously disposes of the client, closing all connections.
   * Implements `Symbol.asyncDispose` by calling `destroy()`.
   */
  async [Symbol.asyncDispose](): Promise<void> {
    await this.destroy();
  }
}

export { TelegramClient, type ClientOptions, type ILoginOptions };
