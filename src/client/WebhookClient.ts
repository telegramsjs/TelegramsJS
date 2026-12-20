import https from "node:https";
import safeCompare from "safe-compare";
import type { TlsOptions } from "node:tls";
import { Events } from "../util/Constants";
import type { Update } from "@telegram.ts/types";
import type { TelegramClient } from "./TelegramClient";
import { TelegramError } from "../errors/TelegramError";
import { ErrorCodes } from "../errors/ErrorCodes";
import http, {
  type IncomingMessage,
  type ServerResponse,
  type RequestListener,
} from "node:http";

/**
 * The maximum size of a webhook request body in bytes.
 */
const MaxBobySize = 1024 * 1024;

/**
 * Reads the body of a webhook request.
 * @param request - The incoming request.
 * @returns The body, or `null` if it is larger than `MaxBobySize`.
 */
async function readBody(request: IncomingMessage): Promise<string | null> {
  if (Number(request.headers["content-length"]) > MaxBobySize) return null;

  let size = 0;
  const chunks: Buffer[] = [];

  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > MaxBobySize) return null;
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString("utf8");
}

/**
 * Represents a client for handling Telegram updates using webhooks.
 */
class WebhookClient {
  /**
   * The offset used to keep track of the latest updates.
   */
  public offset: number = 0;

  /**
   * Indicates whether the webhook client is closed.
   */
  public isClosed: boolean = false;

  /**
   * The HTTP or HTTPS server for handling webhook requests.
   */
  public webhookServer: http.Server | https.Server | null = null;

  /**
   * Filters incoming webhook requests to verify their authenticity.
   * @param request - The incoming request.
   * @param options - The options for filtering the request.
   * @returns Whether the request is valid.
   */
  public webhookFilter = (
    request: IncomingMessage & { body?: Update },
    options: { path: string; token: string; secretToken?: string },
  ): boolean => {
    if (request.url !== options.path) {
      return false;
    }

    if (!options.secretToken) {
      return true;
    }

    const token = request.headers["x-telegram-bot-api-secret-token"];
    if (!token || typeof token !== "string") {
      return false;
    }

    return safeCompare(options.secretToken, token);
  };

  /**
   * Creates an instance of WebhookClient.
   * @param client - The Telegram client instance.
   */
  constructor(public readonly client: TelegramClient) {}

  /**
   * Starts the webhook server to receive updates from Telegram.
   * @param path - The path for the webhook endpoint.
   * @param secretToken - The secret token for verifying webhook requests.
   * @param options - The options for the webhook server.
   */
  async startWebhook(
    path: string = "/",
    secretToken: string = "",
    options: {
      tlsOptions?: TlsOptions;
      port?: number;
      host?: string;
      requestCallback?: RequestListener;
    } = {},
  ): Promise<void> {
    try {
      const { tlsOptions, port, host, requestCallback } = options;
      const webhookCallback = await this.createWebhookCallback(
        requestCallback,
        {
          path,
          secretToken,
        },
      );
      const serverOptions = tlsOptions != null ? tlsOptions : {};
      this.webhookServer =
        tlsOptions != null
          ? https.createServer(serverOptions, webhookCallback)
          : http.createServer(webhookCallback);

      if (!this.webhookServer) {
        throw new TelegramError(ErrorCodes.WebhookServerCreationFailed);
      }

      this.webhookServer.listen(port, host, async () => {
        await this.client.getMe().then((me) => {
          this.client.user = me;
          this.client.readyTimestamp = Date.now();
          this.client.emit(Events.Ready, this.client);
        });
      });

      this.webhookServer.on("error", (err) => {
        if (this.client.eventNames().indexOf(Events.Error) === -1) {
          this.client.emit(Events.Disconnect);
          throw err;
        }
        this.client.emit(Events.Error, [this.offset, err]);
      });
    } catch (err) {
      this.client.emit(Events.Disconnect);
      if (this.client.eventNames().indexOf(Events.Error) === -1) {
        throw err;
      }
      this.client.emit(Events.Error, [this.offset, err]);
    }
  }

  /**
   * Creates a callback function for handling webhook requests.
   * @param requestCallback - The callback function to handle requests.
   * @param {{ path?: string; secretToken?: string }} options - The options for creating the webhook callback.
   * @returns The created callback function.
   */
  async createWebhookCallback(
    requestCallback?: RequestListener,
    { path, secretToken }: { path?: string; secretToken?: string } = {},
  ): Promise<
    | http.RequestListener
    | ((
        request: IncomingMessage & {
          body?: Update;
        },
        response: ServerResponse,
      ) => void)
  > {
    if (!secretToken) {
      process.emitWarning(
        "The webhook callback has no secretToken, so it accepts requests from anyone who knows the path. Pass the same secretToken to setWebhook and createWebhookCallback",
      );
    }

    const callback: RequestListener = async (
      request: IncomingMessage & { body?: Update },
      response: ServerResponse,
    ) => {
      if (
        !this.webhookFilter(request, {
          path: path || "/",
          secretToken: secretToken || "",
          token: this.client.authToken,
        })
      ) {
        response.statusCode = 403;
        response.end();
        return;
      }

      if (request.method !== "POST") {
        response.writeHead(405, { allow: "POST" }).end();
        return;
      }

      const contentType = request.headers["content-type"]?.split(";")[0];
      
      if (contentType?.trim().toLowerCase() !== "application/json") {
        response.writeHead(415).end();
        return;
      }

      let update: Update;

      try {
        if (request.body != null) {
          let body: any = request.body;
          if (body instanceof Buffer) body = String(request.body);
          if (typeof body === "string") body = JSON.parse(body);
          update = body;
        } else {
          const body = await readBody(request);
          if (body === null) {
            response.writeHead(413, { connection: "close" });
            response.end();
            return;
          }
          update = JSON.parse(body);
        }
      } catch (err) {
        response.writeHead(400).end();
        return;
      }

      if (update) {
        this.offset = update.update_id + 1;
      }

      try {
        this.client.worker.handleUpdate(update);
      } catch (err) {
        if (this.client.listenerCount(Events.Error) === 0) {
          response.statusCode = 500;
          response.end();
          throw err;
        }
        this.client.emit(Events.Error, [this.offset, err]);
      }

      response.statusCode = 200;
      response.end("OK");
    };

    return requestCallback
      ? (
          request: IncomingMessage & { body?: Update },
          response: ServerResponse,
        ) => callback(request, response)
      : callback;
  }

  /**
   * Closes the webhook server.
   * @returns The closed state of the webhook client.
   */
  async close(): Promise<boolean> {
    if (!this.webhookServer || this.isClosed) {
      return true;
    }

    return new Promise((resolve) => {
      this.webhookServer!.close(() => {
        this.isClosed = true;
        resolve(true);
      });
      this.webhookServer!.closeIdleConnections?.();
    });
  }
}

export { WebhookClient };
