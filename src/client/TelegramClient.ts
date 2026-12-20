import url from "node:url";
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
  };
  webhook?: {
    url: string;
    port?: number;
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
    this.emit(Events.Error, [this.webhook.offset || this.polling.offset, err]);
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
   * @throws {TelegramError} If invalid options are provided.
   */
  async login(
    options: ILoginOptions = { polling: DefaultPollingParameters },
  ): Promise<void> {
    if ("polling" in options) {
      this.polling.isClosed = false;
      await this.deleteWebhook(options.polling?.dropPendingUpdates);

      const readyPromise = Promise.race([
        new Promise<void>((resolve) => {
          this.once(Events.Ready, () => resolve());
        }),
        new Promise<void>((_, reject) => {
          setTimeout(
            () => reject(new TelegramError(ErrorCodes.LoginTimeout)),
            options.timeout ?? 30000,
          );
        }),
      ]);

      this.polling
        .startPolling({
          ...DefaultPollingParameters,
          ...options.polling,
        })
        .catch((err) => {
          if (this.eventNames().indexOf(Events.Error) === -1) {
            this.emit(Events.Disconnect);
            throw err;
          }
          this.emit(Events.Error, [this.polling.offset, err]);
        });

      await readyPromise;

      return;
    }

    if ("webhook" in options) {
      if (typeof options.webhook?.url !== "string") {
        throw new TelegramError(ErrorCodes.MissingUrlParameter);
      }

      const parsedUrl = url.parse(options.webhook.url);

      options.webhook.path ??= parsedUrl.path ?? "/";
      if (parsedUrl.port) {
        options.webhook.port ??= Number(parsedUrl.port);
      }
      if (parsedUrl.host) {
        options.webhook.host ??= parsedUrl.host;
      }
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

      const readyPromise = Promise.race([
        new Promise<void>((resolve) => {
          this.once(Events.Ready, () => resolve());
        }),
        new Promise<void>((_, reject) => {
          setTimeout(
            () => reject(new TelegramError(ErrorCodes.LoginTimeout)),
            options.timeout ?? 30000,
          );
        }),
      ]);

      this.webhook
        .startWebhook(path, options.webhook.secretToken, options.webhook)
        .catch((err) => {
          if (this.eventNames().indexOf(Events.Error) === -1) {
            this.emit(Events.Disconnect);
            throw err;
          }
          this.emit(Events.Error, [this.polling.offset, err]);
        });

      await readyPromise;

      return;
    }

    throw new TelegramError(ErrorCodes.InvalidOptions);
  }

  /**
   * Destroys the client, closing all connections.
   */
  async destroy(): Promise<void> {
    this.polling.close();
    await this.polling.confirmOffset();
    await this.webhook.close();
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
