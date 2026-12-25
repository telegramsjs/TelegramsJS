import { MediaData } from "./MediaData";
import path from "node:path";
import { EventEmitter } from "node:events";
import { setTimeout, clearTimeout } from "node:timers";
import { Collection } from "@telegram.ts/collection";
import fetch, {
  AbortError,
  FetchError,
  type RequestInit,
  type Response,
} from "node-fetch/lib/index.js";
import { MultipartStream } from "./MultipartStream";
import type { ApiMethods } from "../client/interfaces/Methods";
import { HTTPResponseError } from "../errors/HTTPResponseError";
import { redactError } from "../util/Utils";
import type { IRequestFailt, IRequestSuccess, PossiblyAsync } from "../types";

interface IRateLimitData {
  /** The API method of this request */
  method: keyof ApiMethods;
  /** The chat of this request, the flood control applies to all requests to this chat */
  chatId?: string;
  /** In case of exceeding flood control, the number of seconds left to wait before the request can be repeated */
  retryAfter: number;
}

interface IRestEventHandlers {
  rateLimit: (rateLimitData: IRateLimitData) => PossiblyAsync<void>;
  apiRequest: (method: string, options: RequestInit) => PossiblyAsync<void>;
  apiResponse: (
    method: string,
    response: IRequestSuccess<unknown> | IRequestFailt,
  ) => PossiblyAsync<void>;
}

/** Options that control how long a request runs and whether it is repeated. */
interface IRequestControl {
  /** Time in milliseconds to wait for a response; for `getUpdates` the long polling timeout is added to it. 0 disables the limit. Defaults to 30000, uploads of files are not limited by default. */
  timeout?: number;
  /** How many times to repeat a request after a network error, a timeout or a 5xx response. A repeated request may be executed twice by Telegram if only the response was lost. Requests that upload a stream aren't repeated. Defaults to 0. */
  retries?: number;
  /** The signal that aborts the request. */
  signal?: AbortSignal;
}

type IRestOptions = {
  enableRateLimit?: boolean;
  /** Base URL of the Bot API server, for example a local one. Defaults to `https://api.telegram.org`. */
  apiRoot?: string;
} & IRequestControl &
  Omit<RequestInit, "timeout" | "size" | "follow" | "signal" | "redirect">;

const DefaultApiRoot = "https://api.telegram.org";

const DefaultTimeout = 30_000;

/**
 * Waits for the given time, rejects as soon as the signal is aborted.
 */
function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(new AbortError("The user aborted a request."));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, ms);
    if (signal?.aborted) abort();
    else signal?.addEventListener("abort", abort, { once: true });
  });
}

/**
 * Checks whether the request can be repeated after the error: the network failed or the server returned 5xx.
 */
function isRetryable(err: unknown): boolean {
  if (err instanceof HTTPResponseError) return Number(err.code) >= 500;
  return err instanceof FetchError;
}

/**
 * Checks whether the payload contains a stream, which can be read only once.
 */
function hasStream(value: unknown): boolean {
  if (typeof value !== "object" || value === null) return false;
  if (MultipartStream.isStream(value)) return true;
  if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer) return false;
  return Object.values(value).some(hasStream);
}

/**
 * Handles API requests to the Telegram Bot API.
 */
class Rest extends EventEmitter {
  #authToken: string;
  public options?: IRestOptions;
  public media: MediaData = new MediaData();
  private rateLimitState: Collection<string, number> = new Collection();

  /**
   * @param authToken - The authentication token for the Telegram Bot API.
   * @param requestOptions - Options for the fetch request.
   */
  constructor(authToken: string, requestOptions?: IRestOptions) {
    super();
    this.#authToken = authToken;

    if (requestOptions) {
      this.options = requestOptions;
    }
  }

  /**
   * Adds a typed listener for the specified event.
   * @param event - The event name.
   * @param listener - The listener function.
   * @returns The Rest instance.
   */
  override on<T extends keyof IRestEventHandlers>(
    event: T,
    listener: IRestEventHandlers[T],
  ): this {
    super.on(event, listener);
    return this;
  }

  /**
   * Adds a typed one-time listener for the specified event.
   * @param event - The event name.
   * @param listener - The listener function.
   * @returns The Rest instance.
   */
  override once<T extends keyof IRestEventHandlers>(
    event: T,
    listener: IRestEventHandlers[T],
  ): this {
    super.once(event, listener);
    return this;
  }

  /**
   * The base URL of the Bot API server without a trailing slash.
   */
  get apiRoot(): string {
    return (this.options?.apiRoot ?? DefaultApiRoot).replace(/\/+$/, "");
  }

  /**
   * Checks whether the file path points to the disk of a local Bot API server started with `--local`.
   * @param filePath - The `file_path` received from getFile.
   * @returns `true` if the file should be read from the disk.
   */
  isLocalFile(filePath: string): boolean {
    return this.apiRoot !== DefaultApiRoot && path.isAbsolute(filePath);
  }

  /**
   * Builds the URL for downloading a file.
   * @param filePath - The `file_path` received from getFile.
   * @returns The URL of the file.
   */
  getFileUrl(filePath: string): string {
    return `${this.apiRoot}/file/bot${this.#authToken}/${filePath}`;
  }

  /**
   * Prepares the configuration for the fetch request based on the provided options.
   * Checks if the request contains media data and builds the request configuration accordingly.
   * @param options - The options to include in the request.
   * @returns The configuration for the fetch request.
   */
  async transferDataToServer(
    options: Record<string, unknown>,
  ): Promise<RequestInit> {
    const requestOptions = this.options as RequestInit | undefined;

    return this.media.buildConfig(options, requestOptions);
  }

  /**
   * Makes a request to the Telegram Bot API.
   * Waits for the known rate limit and repeats the request on network errors if `retries` is set.
   * @param method - The API method to call.
   * @param options - The options to include in the request.
   * @param control - The timeout, retries and signal of this request, override the ones from the Rest options.
   * @returns The result from the API response.
   * @throws {HTTPResponseError} If the API response indicates an error.
   */
  async request<T>(
    method: keyof ApiMethods,
    options: Record<string, unknown> = {},
    control: IRequestControl = {},
  ): Promise<T> {
    const { timeout, retries = 0, signal } = { ...this.options, ...control };
    const attempts = hasStream(options) ? 0 : retries;

    for (let attempt = 0; ; attempt++) {
      try {
        return await this.execute<T>(method, options, timeout, signal);
      } catch (err) {
        if (attempt >= attempts || signal?.aborted || !isRetryable(err)) {
          throw err;
        }
        await wait(Math.min(500 * 2 ** attempt, 10000), signal);
      }
    }
  }

  /**
   * Sends a single request to the Telegram Bot API.
   */
  private async execute<T>(
    method: keyof ApiMethods,
    options: Record<string, unknown>,
    timeout?: number,
    signal?: AbortSignal,
  ): Promise<T> {
    const chatId =
      options["chat_id"] != null ? String(options["chat_id"]) : undefined;
    const rateLimitKey = chatId !== undefined ? `chat:${chatId}` : method;

    if (this.options?.enableRateLimit) {
      const waitTime =
        (this.rateLimitState.get(rateLimitKey) ?? 0) - Date.now();

      if (waitTime > 0) {
        await wait(waitTime, signal);
      } else {
        this.rateLimitState.delete(rateLimitKey);
      }
    }

    const apiUrl = `${this.apiRoot}/bot${this.#authToken}/${method}`;
    const config = await this.transferDataToServer(options);

    timeout ??= config.body instanceof MultipartStream ? 0 : DefaultTimeout;

    if (timeout > 0) {
      const pollingTime =
        method === "getUpdates" ? Number(options["timeout"] ?? 0) * 1000 : 0;
      config.timeout = timeout + pollingTime;
    }

    const controller = new AbortController();
    const parentSignal = signal;
    const abort = () => controller.abort();
    let bodyError: Error | undefined;

    if (config.body instanceof MultipartStream) {
      config.body.once("error", (err) => {
        bodyError = err;
        abort();
      });
      if (parentSignal?.aborted) abort();
      parentSignal?.addEventListener("abort", abort);
      signal = controller.signal;
    }

    if (signal) config.signal = signal as NonNullable<RequestInit["signal"]>;

    this.emit("apiRequest", method, config);

    let request: Response;
    let response: IRequestSuccess<T> | IRequestFailt;

    try {
      request = await fetch(apiUrl, config);
      response = await request.json();
    } catch (err) {
      throw redactError(bodyError ?? err);
    } finally {
      parentSignal?.removeEventListener("abort", abort);
    }

    this.emit("apiResponse", method, response);

    if (!response.ok) {
      if ("parameters" in response) {
        if (response.parameters.retry_after) {
          if (this.options?.enableRateLimit) {
            this.rateLimitState.sweep((until) => until <= Date.now());
            this.rateLimitState.set(
              rateLimitKey,
              Date.now() + response.parameters.retry_after * 1000,
            );
          }

          this.emit("rateLimit", {
            method,
            ...(chatId !== undefined && { chatId }),
            retryAfter: response.parameters.retry_after,
          });
        }
      }
      throw new HTTPResponseError(response, request);
    }

    return response.result;
  }
}

export {
  Rest,
  type IRestOptions,
  type IRequestControl,
  type IRestEventHandlers,
  type IRateLimitData,
};
