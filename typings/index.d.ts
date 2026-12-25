import * as http from "node:http";
import * as https from "node:https";
import { Collection, type ReadonlyCollection } from "@telegram.ts/collection";
import {
  ApiMethods as Methods,
  Chat as ApiChat,
  User as ApiUser,
  ParseMode,
  Update,
} from "@telegram.ts/types";
import {
  BodyInit,
  Headers,
  HeadersInit,
  RequestInit,
  Response,
} from "node-fetch";
import { Blob, Buffer } from "node:buffer";
import { EventEmitter } from "node:events";
import { ReadStream } from "node:fs";
import { IncomingMessage, RequestListener, ServerResponse } from "node:http";
import { Readable, Stream } from "node:stream";
import { TlsOptions } from "node:tls";
import {
  PassportElementError,
  MessageEntity,
  ReplyParameters,
  InlineKeyboardMarkup,
  KeyboardButton,
  KeyboardButtonPollType,
  KeyboardButtonRequestChat,
  KeyboardButtonRequestUsers,
  KeyboardButtonRequestManagedBot,
  SwitchInlineQueryChosenChat,
  BotCommandScope,
  BotCommand,
  WebAppInfo,
  InlineQueryResult,
  InputPollOption,
  InputPaidMedia,
  InputMedia,
  LoginUrl,
  ApiMethods,
  ShippingOption,
  LabeledPrice,
  ForceReply,
  ReplyKeyboardRemove,
  ReplyKeyboardMarkup,
  CopyTextButton,
  InputMediaVideo,
  InputMediaPhoto,
  InputMediaDocument,
  InputMediaLivePhoto,
  InputMediaAudio,
  InlineKeyboardButton,
  InlineQueryResultsButton,
  LanguageCode,
  InputContactMessageContent,
  InputInvoiceMessageContent,
  InputWidgetMessageContent,
  InputSharedWidgetMessageContent,
  InputLocationMessageContent,
  InputTextMessageContent,
  InputVenueMessageContent,
  InputRichMessageContent,
  InlineQueryResultCachedAudio,
  InlineQueryResultCachedDocument,
  InlineQueryResultCachedGif,
  InlineQueryResultCachedMpeg4Gif,
  InlineQueryResultCachedPhoto,
  InlineQueryResultCachedSticker,
  InlineQueryResultCachedVideo,
  InlineQueryResultCachedVoice,
  InlineQueryResultArticle,
  InlineQueryResultAudio,
  InlineQueryResultContact,
  InlineQueryResultDocument,
  InlineQueryResultGame,
  InlineQueryResultGif,
  InlineQueryResultLocation,
  InlineQueryResultMpeg4Gif,
  InlineQueryResultPhoto,
  InlineQueryResultVenue,
  InlineQueryResultVideo,
  InlineQueryResultVoice,
  InputMessageContent,
  MediaDataParam,
  InputStoryContent,
  SuggestedPostParameters,
  InputChecklist,
  InputProfilePhoto,
  InputRichMessage,
} from "./telegram/index";

/** Type representing the string literals for chat permissions. */
export type ChatPermissionString =
  | "isAnonymous"
  | "editTag"
  | "sendMessages"
  | "sendAudios"
  | "sendDocuments"
  | "sendPhotos"
  | "sendVideos"
  | "sendVideoNotes"
  | "sendVoiceNotes"
  | "sendPolls"
  | "sendOtherMessages"
  | "addWebPagePreviews"
  | "changeInfo"
  | "inviteUsers"
  | "pinMessages"
  | "manageTopics"
  | "manageTags"
  | "reactToMessages"
  | "manageDirectMessages"
  | "welcomeMessages";

/** Interface representing the chat permission flags. */
export interface ChatPermissionFlags {
  isAnonymous?: boolean;
  editTag?: boolean;
  sendMessages?: boolean;
  sendAudios?: boolean;
  sendDocuments?: boolean;
  sendPhotos?: boolean;
  sendVideos?: boolean;
  sendVideoNotes?: boolean;
  sendVoiceNotes?: boolean;
  sendPolls?: boolean;
  sendOtherMessages?: boolean;
  addWebPagePreviews?: boolean;
  changeInfo?: boolean;
  inviteUsers?: boolean;
  pinMessages?: boolean;
  manageTopics?: boolean;
  manageTags?: boolean;
  reactToMessages?: boolean;
  manageDirectMessages?: boolean;
  welcomeMessages?: boolean;
}

/** Represents a set of chat permissions and provides methods to manage them. */
export declare class ChatPermissions extends PermissionManager<
  ChatPermissionString,
  ChatPermissionFlags
> {
  /**
   * Constructs a new instance of ChatPermissions with optional initial data.
   * @param data - An object containing the initial permissions.
   */
  constructor(data?: ChatPermissionFlags);
  /**
   * Checks if the provided permission is valid.
   * @param permission - The permission to validate.
   * @returns `true` if the permission is valid, otherwise `false`.
   * @example
   * ```ts
   * ChatPermissions.isValid("sendMessages"); // true
   * ```
   */
  static isValid(permission: string): boolean;
  /** A mapping of chat permission strings to their numeric equivalents. */
  static Flags: Record<ChatPermissionString, number>;
}

/** Type representing a value that can be resolved to chat permissions. */
export type ChatPermissionResolvable =
  ChatPermissionString | ChatPermissionFlags | ChatPermissions;

/**
 * A class representing a multipart stream for composing HTTP multipart requests.
 */
export declare class MultipartStream extends Readable {
  /**
   * Constructs a new MultipartStream instance with the specified boundary.
   * @param boundary - The boundary string used to separate parts in the multipart stream.
   */
  constructor(boundary: string);
  /**
   * Adds a part to the multipart stream with optional headers and body.
   * @param part - An object representing the part to add to the multipart stream.
   *                May include headers and body.
   * @example
   * ```ts
   * form.addPart({
   *   headers: { "content-disposition": 'form-data; name="chat_id"' },
   *   body: "123456789",
   * });
   * ```
   */
  addPart(part?: {
    headers?: {
      [key: string]: string;
    };
    body?: any;
  }): void;
  /**
   * Checks if the provided object is a stream.
   * @param stream - The object to check.
   * @returns A boolean indicating whether the object is a stream.
   * @example
   * ```ts
   * MultipartStream.isStream(createReadStream("./photo.jpg")); // true
   * ```
   */
  static isStream(stream: any): stream is Stream;
}

/** Interface representing the configuration for an API request. */
export interface IApiConfig {
  method: string;
  compress: boolean;
  headers: HeadersInit;
  body: MultipartStream | BodyInit;
  agent?: RequestInit["agent"];
}

/** A class for handling media data and preparing configuration for API requests. */
/** A part of a multipart form: a text field or a file. */
export type IFormPart =
  | { id: string; value: string }
  | { id: string; media: Buffer | ReadStream; filename?: string };

export declare class MediaData {
  /** Mapping of media type extensions. */
  readonly extensions: Record<string, string>;
  /** Parameters that can contain media data. */
  readonly sourceParametersMedia: string[];
  /**
   * Checks if the given field may contain a file to upload.
   * @param id - The name of the form field.
   * @returns `true` if the field contains media; otherwise, `false`.
   * @example
   * ```ts
   * media.isMediaField("photo"); // true
   * ```
   */
  isMediaField(id: string): boolean;
  /**
   * Builds the configuration for a request in one pass over the payload.
   * The request is sent as multipart form data only if it has a file to upload, otherwise as JSON.
   * The payload is not changed.
   * @param payload - The data to be sent in the request.
   * @param requestOptions - Additional options for the request.
   * @returns The configuration for the request.
   * @example
   * ```ts
   * await media.buildConfig({ chat_id: 123456789, photo: "AgACAgIAAxk" }); // JSON
   * await media.buildConfig({ chat_id: 123456789, photo: { source: { media: "./cat.jpg" } } }); // multipart
   * ```
   */
  buildConfig(
    payload: Record<string, any>,
    requestOptions?: RequestInit,
  ): Promise<IApiConfig>;
  /**
   * Builds the configuration for a JSON request.
   * @param payload - The data to be sent in the request.
   * @param requestOptions - Additional options for the request.
   * @returns The configuration for the request.
   * @example
   * ```ts
   * const config = media.buildJSONConfig({ chat_id: 123456789, text: "Hello" });
   * ```
   */
  buildJSONConfig(
    payload: Record<string, any>,
    requestOptions?: RequestInit,
  ): IApiConfig;
  /**
   * Builds the configuration for a form-data request.
   * @param parts - The fields and files of the form, in order.
   * @param requestOptions - Additional options for the request.
   * @returns The configuration for the request.
   * @example
   * ```ts
   * const config = media.buildFormDataConfig([
   *   { id: "chat_id", value: "123456789" },
   *   { id: "document", media: Buffer.from("file"), filename: "file.txt" },
   * ]);
   * ```
   */
  buildFormDataConfig(
    parts: IFormPart[],
    requestOptions?: RequestInit,
  ): IApiConfig;
  /**
   * Turns the value of a media field into a file to upload.
   * A string is a file_id or a URL and is never read from the disk: a local file is read only from `{ source: { media: path } }`.
   * A thumbnail passed as a URL is downloaded by the library: up to 1 MB, with a timeout of 10 seconds.
   * @param id - The name of the field.
   * @param value - The value of the field.
   * @param agent - The agent to use for fetching external resources.
   * @returns The file and its name, or `null` if the value is not a file.
   * @throws {TelegramError} With the `FILE_NOT_FOUND` code if the local file does not exist.
   * @example
   * ```ts
   * await media.resolveUpload("photo", "AgACAgIAAxk", undefined); // null, sent as file_id
   * await media.resolveUpload("photo", { source: { media: "./cat.jpg" } }, undefined); // read stream, filename "cat.jpg"
   * ```
   */
  resolveUpload(
    id: string,
    value: any,
    agent: RequestInit["agent"],
  ): Promise<{ media: Buffer | ReadStream; filename?: string } | null>;
  /**
   * Adds a value of the payload to the form parts, a file as its own part.
   * @param parts - The parts of the form.
   * @param id - The name of the form field.
   * @param value - The value of the field.
   * @param agent - The agent to use for fetching external resources.
   * @example
   * ```ts
   * const parts: IFormPart[] = [];
   * await media.attachFormValue(parts, "caption", "A cat", undefined);
   * ```
   */
  attachFormValue(
    parts: IFormPart[],
    id: string,
    value: any,
    agent: RequestInit["agent"],
  ): Promise<void>;
  /**
   * Adds the files found inside a JSON value to the form parts and replaces them with `attach://` links.
   * @param parts - The parts of the form.
   * @param value - The value to look through.
   * @param agent - The agent to use for fetching external resources.
   * @returns The copy of the value that can be JSON-encoded.
   * @example
   * ```ts
   * const parts: IFormPart[] = [];
   * const photo = { type: "photo", media: Buffer.from("file") };
   * const value = await media.attachNestedMedia(parts, photo, undefined);
   * ```
   */
  attachNestedMedia(
    parts: IFormPart[],
    value: any,
    agent: RequestInit["agent"],
  ): Promise<any>;
  /**
   * Attaches a file to the form data.
   * Quotes, backslashes and control characters in the file name are replaced with `_`.
   * @param form - The form to which the file should be attached.
   * @param media - The file to attach: a buffer or a read stream.
   * @param options - The name of the form field and the file name.
   * @example
   * ```ts
   * const form = new MultipartStream("boundary");
   * media.attachFormMedia(form, Buffer.from("file"), { id: "document", filename: "file.txt" });
   * ```
   */
  attachFormMedia(
    form: MultipartStream,
    media: Buffer | ReadStream,
    options: { id: string; filename?: string },
  ): void;
}

export interface IRateLimitData {
  /** The API method of this request */
  method: keyof ApiMethods;
  /** The chat of this request, the flood control applies to all requests to this chat */
  chatId?: string;
  /** In case of exceeding flood control, the number of seconds left to wait before the request can be repeated */
  retryAfter: number;
}

export interface IRestEventHandlers {
  rateLimit: (rateLimitData: IRateLimitData) => PossiblyAsync<void>;
  apiRequest: (method: string, options: RequestInit) => PossiblyAsync<void>;
  apiResponse: (
    method: string,
    response: IRequestSuccess<unknown> | IRequestFailt,
  ) => PossiblyAsync<void>;
}

/** Options that control how long a request runs and whether it is repeated. */
export interface IRequestControl {
  /** Time in milliseconds to wait for a response; for `getUpdates` the long polling timeout is added to it. 0 disables the limit. Defaults to 30000, uploads of files are not limited by default. */
  timeout?: number;
  /** How many times to repeat a request after a network error, a timeout or a 5xx response. A repeated request may be executed twice by Telegram if only the response was lost. Requests that upload a stream aren't repeated. Defaults to 0. */
  retries?: number;
  /** The signal that aborts the request. */
  signal?: AbortSignal;
}

export type IRestOptions = {
  /** Wait for the `retry_after` of a previous 429 response before the next request to the same chat, or of the same method for requests without a chat. Defaults to true. */
  enableRateLimit?: boolean;
  /** Base URL of the Bot API server, for example a local one. Defaults to `https://api.telegram.org`. */
  apiRoot?: string;
} & IRequestControl &
  Omit<RequestInit, "timeout" | "size" | "follow" | "signal" | "redirect">;

/** Handles API requests to the Telegram Bot API. */
export declare class Rest extends EventEmitter {
  readonly options?: IRestOptions;
  media: MediaData;
  /**
   * @param authToken - The authentication token for the Telegram Bot API.
   * @param requestOptions - Options for the fetch request.
   */
  constructor(authToken: string, requestOptions?: IRestOptions);
  /**
   * Adds a typed listener for the specified event.
   * @param event - The event name.
   * @param listener - The listener function.
   * @returns The Rest instance.
   * @example
   * ```ts
   * client.rest.on("apiRequest", (method) => console.log(`Calling ${method}`));
   * ```
   */
  on<T extends keyof IRestEventHandlers>(
    event: T,
    listener: IRestEventHandlers[T],
  ): this;
  /**
   * Adds a typed one-time listener for the specified event.
   * @param event - The event name.
   * @param listener - The listener function.
   * @returns The Rest instance.
   * @example
   * ```ts
   * client.rest.once("rateLimit", ({ method, retryAfter }) => console.log(method, retryAfter));
   * ```
   */
  once<T extends keyof IRestEventHandlers>(
    event: T,
    listener: IRestEventHandlers[T],
  ): this;
  /** The base URL of the Bot API server without a trailing slash. */
  get apiRoot(): string;
  /**
   * Checks whether the file path points to the disk of a local Bot API server started with `--local`.
   * @param filePath - The `file_path` received from getFile.
   * @returns `true` if the file should be read from the disk.
   * @example
   * ```ts
   * client.rest.isLocalFile("photos/file_1.jpg"); // false
   * ```
   */
  isLocalFile(filePath: string): boolean;
  /**
   * Builds the URL for downloading a file.
   * @param filePath - The `file_path` received from getFile.
   * @returns The URL of the file.
   * @example
   * ```ts
   * // The URL contains the bot token, don't share it
   * const url = client.rest.getFileUrl("photos/file_1.jpg");
   * ```
   */
  getFileUrl(filePath: string): string;
  /**
   * Prepares the configuration for the fetch request based on the provided options.
   * @param options - The options to include in the request.
   * @returns The configuration for the fetch request.
   * @example
   * ```ts
   * const config = await client.rest.transferDataToServer({ chat_id: 123456789, text: "Hello" });
   * ```
   */
  transferDataToServer(options: Record<string, unknown>): Promise<RequestInit>;
  /**
   * Makes a request to the Telegram Bot API.
   * Waits for the known rate limit and repeats the request on network errors if `retries` is set.
   * @param method - The API method to call.
   * @param options - The options to include in the request.
   * @param control - The timeout, retries and signal of this request, override the ones from the Rest options.
   * @returns The result from the API response.
   * @throws {HTTPResponseError} If the API response indicates an error.
   * @example
   * ```ts
   * // Parameters are passed as is, in snake_case
   * const me = await client.rest.request<{ id: number }>("getMe", {}, { timeout: 5000, retries: 2 });
   * ```
   */
  request<T>(
    method: keyof ApiMethods,
    options?: Record<string, unknown>,
    control?: IRequestControl,
  ): Promise<T>;
}

export interface IDownloadOptions {
  /** Time in milliseconds to wait for the next piece of the file, 0 disables the limit. Defaults to 30000. */
  timeout?: number;
  /** The maximum size of the file in bytes. Not limited by default. */
  maxSize?: number;
  /** The signal that aborts the download. */
  signal?: AbortSignal;
}

export declare class InputFile extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the file object from the Telegram API
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").File,
  );
  /** The unique identifier for this file */
  id: string;
  /** The unique identifier for this file, which is supposed to be consistent across different bots */
  uniqueId: string;
  /** The size of the file in bytes, if available */
  size: number | null;
  /** The path to the file on the Telegram server, if available */
  path: string | null;
  /** Gets the URL to access the file on the Telegram server, null if the file is on the disk of a local Bot API server. */
  get url(): string | null;
  /**
   * Fetch about the file
   * @example
   * ```ts
   * const fresh = await file.fetch();
   * console.log(fresh.path);
   * ```
   */
  fetch(): Promise<InputFile>;
  /**
   * Downloads the file from the Telegram server, uses the agent from `restOptions`.
   * @param options - The limits of the download.
   * @returns A promise that resolves with the file data as a Buffer.
   * @example
   * ```ts
   * const data = await file.download({ maxSize: 5 * 1024 * 1024 });
   * console.log(data.length);
   * ```
   */
  download(options?: IDownloadOptions): Promise<Buffer>;

  /**
   * Writes the file to the specified path.
   * The "promise" type writes the file after it is fully downloaded, the "stream" type writes it piece by piece without keeping it in memory.
   * @param path - The path where the file should be written.
   * @param writeType - The type of write operation.
   * @param options - Additional options for downloading and writing the file.
   * @returns A promise that resolves when the file has been written.
   * @example
   * ```ts
   * await file.write("./photo.jpg");
   * ```
   */
  write(
    path: string,
    writeType?: "promise",
    options?: IDownloadOptions & {
      encoding?: BufferEncoding;
      flag?: string;
      signal?: AbortSignal;
    },
  ): Promise<void>;

  /**
   * Writes the file to the specified path.
   * The "promise" type writes the file after it is fully downloaded, the "stream" type writes it piece by piece without keeping it in memory.
   * @param path - The path where the file should be written.
   * @param writeType - The type of write operation.
   * @param options - Additional options for downloading and writing the file.
   * @returns A promise that resolves when the file has been written.
   */
  write(
    path: string,
    writeType: "stream",
    options?: IDownloadOptions & {
      encoding?: BufferEncoding;
      autoClose?: boolean;
      emitClose?: boolean;
      start?: number;
      highWaterMark?: number;
      flush?: boolean;
    },
  ): Promise<void>;

  /**
   * Writes the file to the specified path.
   * The "promise" type writes the file after it is fully downloaded, the "stream" type writes it piece by piece without keeping it in memory.
   * @param path - The path where the file should be written.
   * @param writeType - The type of write operation.
   * @param options - Additional options for downloading and writing the file.
   * @returns A promise that resolves when the file has been written.
   */
  write(
    path: string,
    writeType?: "promise" | "stream",
    options?: undefined,
  ): Promise<void>;
}

export declare class Photo extends InputFile {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents one size of a photo or a file / sticker thumbnail
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").PhotoSize,
  );
  /** Photo width */
  width: number;
  /** Photo height */
  height: number;
}

export declare class UserProfileAudios extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the audios displayed on a user's profile
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").UserProfileAudios,
  );
  /** Total number of profile audios for the target user */
  count: number;
  /** Requested profile audios */
  audios: Collection<string, Audio>;
  /**
   * Makes the class iterable, returning each `Audio` object.
   * @example
   * ```ts
   * for (const audio of audios) console.log(audio.performer, audio.name);
   * ```
   */
  [Symbol.iterator](): IterableIterator<Audio>;
}

export declare class UserProfilePhotos extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represent a user's profile pictures
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").UserProfilePhotos,
  );
  /** Total number of profile pictures the target user has */
  count: number;
  /** Requested profile pictures (in up to 4 sizes each) */
  photos: Photo[][];
}

export declare class User extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - represents a Telegram user or bot
   */
  constructor(
    client: TelegramClient | BaseClient,
    data:
      | import("@telegram.ts/types").User
      | import("@telegram.ts/types").UserFromGetMe,
  );
  /** Unique identifier for this user or bot. */
  id: string;
  /** True, if this user is a bot */
  isBot: boolean;
  /** User's or bot's first name */
  firstName: string;
  /**
   * @param data - represents a Telegram user or bot
   * @override
   */
  override _patch(
    data:
      | import("@telegram.ts/types").User
      | import("@telegram.ts/types").UserFromGetMe,
  ):
    | import("@telegram.ts/types").User
    | import("@telegram.ts/types").UserFromGetMe;
  /** User's or bot's last name */
  lastName?: string;
  /** User's or bot's username */
  username?: string;
  /** IETF language tag of the user's language */
  language?: string;
  /** True, if this user is a Telegram Premium user */
  isPremium?: boolean;
  /** True, if this user added the bot to the attachment menu */
  inAttachmentMenu?: boolean;
  /**
   * Fetches this user
   * @param options - options for fetch user
   * @example
   * ```ts
   * const fresh = await user.fetch();
   * const full = await user.fetch({ fullInfo: true });
   * console.log(full.bio);
   * ```
   */
  fetch(
    options?: Omit<IFetchOptions, "cache" | "fullInfo"> & { fullInfo?: false },
  ): Promise<User>;
  /**
   * Fetches this user
   * @param options - options for fetch user
   */
  fetch(
    options?: Omit<IFetchOptions, "cache" | "fullInfo"> & { fullInfo: true },
  ): Promise<ChatFullInfo>;
  /**
   * Fetches this user
   * @param options - options for fetch user
   */
  fetch(options?: Omit<IFetchOptions, "cache">): Promise<User | ChatFullInfo>;
  /**
   * Use this method to send text messages.
   * @param text - Text of the message to be sent, 1-4096 characters after entities parsing and media group options
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await user.send("Your order is ready!");
   * ```
   */
  send(
    text: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    Message & {
      content: string;
    }
  >;
  send(
    text: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        media: ReadonlyArray<
          | InputMediaAudio
          | InputMediaDocument
          | InputMediaLivePhoto
          | InputMediaPhoto
          | InputMediaVideo
        >;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
      },
      "chatId"
    >,
  ): Promise<
    Array<
      | (Message & {
          audio: Audio;
        })
      | (Message & {
          document: Document;
        })
      | (Message & {
          photo: Photo;
        })
      | (Message & {
          livePhoto: LivePhoto;
        })
      | (Message & {
          video: Video;
        })
    >
  >;
  send(
    text:
      | string
      | Omit<
          {
            businessConnectionId?: string;
            chatId: number | string;
            messageThreadId?: string | number;
            directMessagesTopicId?: number;
            media: ReadonlyArray<
              | InputMediaAudio
              | InputMediaDocument
              | InputMediaLivePhoto
              | InputMediaPhoto
              | InputMediaVideo
            >;
            disableNotification?: boolean;
            protectContent?: boolean;
            messageEffectId?: string;
            suggestedPostParameters?: SuggestedPostParameters;
            replyParameters?: ReplyParameters;
          },
          "chatId"
        >,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    | (Message & {
        content: string;
      })
    | Array<
        | (Message & {
            audio: Audio;
          })
        | (Message & {
            document: Document;
          })
        | (Message & {
            photo: Photo;
          })
        | (Message & {
            livePhoto: LivePhoto;
          })
        | (Message & {
            video: Video;
          })
      >
  >;
  /**
   * Send to the current message
   * @param richMessage - The message to be sent
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await user.sendRich({ markdown: "# Order\n\nIt is **ready**." });
   * ```
   */
  sendRich(
    richMessage: InputRichMessage,
    options?: Omit<
      MethodParameters["sendRichMessage"],
      "richMessage" | "chatId"
    >,
  ): Promise<
    Message & {
      richMessage: RichMessage;
    }
  >;
  /**
   * Sends a gift to the given user or channel chat. The gift can't be converted to Telegram Stars by the receive.
   * @param giftId - Identifier of the gift.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await user.sendGift(giftId, { text: "Thank you!" });
   * ```
   */
  sendGift(
    giftId: string,
    options?: Omit<MethodParameters["sendGift"], "giftId" | "userId">,
  ): Promise<true>;
  /**
   * Gifts a Telegram Premium subscription to the given user.
   * @param monthCount - Number of months the Telegram Premium subscription will be active for the user; must be one of 3, 6, or 12.
   * @param starCount - Number of Telegram Stars to pay for the Telegram Premium subscription; must be 1000 for 3 months, 1500 for 6 months, and 2500 for 12 months.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await user.giftPremiumSubscription(3, 1000, { text: "Enjoy!" });
   * ```
   */
  giftPremiumSubscription(
    monthCount: 3 | 6 | 12,
    starCount: 1000 | 1500 | 2500,
    options?: Omit<
      MethodParameters["giftPremiumSubscription"],
      "monthCount" | "starCount" | "userId"
    >,
  ): Promise<true>;
  /**
   * Stores a message that can be sent by a user of a Mini App.
   * @param result - An object describing the message to be sent.
   * @param options - out parameters.
   * @returns Returns a PreparedInlineMessage object.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.text("Join us!");
   * const prepared = await user.saveInlineMessage(
   *   InlineQueryResultBuilder.article("1", "Invitation", content),
   *   { allowUserChats: true },
   * );
   * ```
   */
  saveInlineMessage(
    result: InlineQueryResult,
    options?: Omit<
      MethodParameters["savePreparedInlineMessage"],
      "userId" | "result"
    >,
  ): Promise<PreparedInlineMessage>;
  /**
   * Stores a keyboard button that can be used by a user within a Mini App.
   * @param button - An object describing the button to be saved. The button must be of the type request_users, request_chat, or request_managed_bot.
   * @returns Returns a unique identifier of the keyboard button.
   * @example
   * ```ts
   * const id = await user.saveKeyboardButton(KeyboardBuilder.requestManagedBot("Create a bot", 1));
   * ```
   */
  saveKeyboardButton(
    button: MethodParameters["savePreparedKeyboardButton"]["button"],
  ): Promise<string>;
  /**
   * Allows the bot to cancel or re-enable extension of a subscription paid in Telegram Stars.
   * @param telegramPaymentChargeId - Telegram payment identifier for the subscription.
   * @param isCanceled - Pass True to cancel extension of the user subscription; the subscription must be active up to the end of the current subscription period. Pass False to allow the user to re-enable a subscription that was previously canceled by the bot.
   * @returns Returns True on success.
   * @example
   * ```ts
   * // Cancel the renewal of the subscription
   * await user.setStarSubscription(paymentId, true);
   * ```
   */
  setStarSubscription(
    telegramPaymentChargeId: string,
    isCanceled: boolean,
  ): Promise<true>;
  /**
   * Refunds a successful payment in Telegram Stars.
   * @param telegramPaymentId - Telegram payment identifier
   * @returns Returns True on success.
   * @example
   * ```ts
   * await user.refundStarPayment(paymentId);
   * ```
   */
  refundStarPayment(telegramPaymentId: string): Promise<true>;
  /**
   * Informs a user that some of the Telegram Passport elements they provided contains errors. The user will not be able to re-submit their Passport to you until the errors are fixed (the contents of the field for which you returned the error must change).
   * @param errors - An array describing the errors
   * @returns Returns True on success.
   * @example
   * ```ts
   * await user.setPassportErrors([
   *   {
   *     source: "data",
   *     type: "passport",
   *     field_name: "document_no",
   *     data_hash: dataHash,
   *     message: "The passport has expired",
   *   },
   * ]);
   * ```
   */
  setPassportErrors(errors: readonly PassportElementError[]): Promise<true>;
  /**
   * Use this method to get a list of profile pictures for a user.
   * @param offset - Sequential number of the first photo to be returned. By default, all photos are returned
   * @param limit - Limits the number of photos to be retrieved. Values between 1-100 are accepted. Defaults to 100
   * @returns Returns a UserProfilePhotos object.
   * @example
   * ```ts
   * const photos = await user.fetchProfilePhotos(0, 5);
   * ```
   */
  fetchProfilePhotos(
    offset?: number,
    limit?: number,
  ): Promise<UserProfilePhotos>;
  /**
   * Use this method to get a list of profile audios for a user.
   * @param offset - Sequential number of the first audio to be returned. By default, all audios are returned
   * @param limit - Limits the number of audios to be retrieved. Values between 1-100 are accepted. Defaults to 100
   * @returns Returns a UserProfileAudios object.
   * @example
   * ```ts
   * const audios = await user.fetchProfileAudios(0, 5);
   * for (const audio of audios) console.log(audio.performer, audio.name);
   * ```
   */
  fetchProfileAudios(
    offset?: number,
    limit?: number,
  ): Promise<UserProfileAudios>;
  /**
   *  Use this method to get the last messages from the personal chat (i.e., the chat currently added to their profile) of a given user.
   * @param limit - The maximum number of messages to return; 1-20
   * @returns On success, an Array of Message objects is returned.
   * @example
   * ```ts
   * const messages = await user.fetchPersonalChatMessages(5);
   * ```
   */
  fetchPersonalChatMessages(limit?: number): Promise<Message[]>;
  /**
   * Use this method to get the list of boosts added to a chat by a user. Requires administrator rights in the chat.
   * @param chatId - Unique identifier for the chat or username of the channel (bot, supergroup or channel in the format @username).
   * @returns Returns a UserChatBoosts object.
   * @example
   * ```ts
   * const boosts = await user.fetchChatBoosts(chatId);
   * ```
   */
  fetchChatBoosts(chatId: number | string): Promise<UserChatBoosts>;
  /**
   * Returns the gifts owned and hosted by a user.
   * @param options - out parameters.
   * @returns Returns OwnedGifts on success.
   * @example
   * ```ts
   * const gifts = await user.fetchUserGifts({ sortByPrice: true });
   * ```
   */
  fetchUserGifts(
    options?: Omit<MethodParameters["getUserGifts"], "userId">,
  ): Promise<OwnedGifts>;
  /**
   * Changes the emoji status for a given user that previously allowed the bot to manage their emoji status via the Mini App method requestEmojiStatusAccess.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await user.setEmojiStatus({ emojiStatusCustomEmojiId: customEmojiId });
   * ```
   */
  setEmojiStatus(options?: {
    /** Custom emoji identifier of the emoji status to set. Pass an empty string to remove the status. */
    emojiStatusCustomEmojiId?: string;
    /** Expiration date of the emoji status, if any */
    emojiStatusExpirationDate?: number;
  }): Promise<true>;
  /**
   * Verifies a user on behalf of the organization which is represented by the bot.
   * @param description - Custom description for the verification; 0-70 characters. Must be empty if the organization isn't allowed to provide a custom verification description.
   * @param options - Options for parsing entities in the custom description. Only “text_link” entities are supported.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await user.verify("Official support");
   * ```
   */
  verify(
    description?: string,
    options?: Omit<
      MethodParameters["verifyUser"],
      "userId" | "customDescription"
    >,
  ): Promise<true>;
  /**
   * Removes verification from a user who is currently verified on behalf of the organization represented by the bot.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await user.removeVerification();
   * ```
   */
  removeVerification(): Promise<true>;
  /**
   * Checks if this user is equal to another user.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of User and are equal based on key properties, otherwise false.
   * @example
   * ```ts
   * if (user.equals(otherUser)) console.log("The same user");
   * ```
   */
  equals(other: User | ClientUser): boolean;
}

export type Constructable<Entity> = new (...args: any[]) => Entity;

export interface ICachedOptions<T> {
  /** Optional maximum cache size, the entries that were not updated for the longest time are removed first. If not set, the cache is unlimited. */
  cacheSize?: number;
  /**
   * Optional filter function to determine if an item should be cached.
   * Returns `true` to cache the item, `false` otherwise.
   */
  cacheFilter?: (holds: T) => boolean;
}

export interface IFetchOptions {
  /**
   * Whether to bypass the cache and fetch directly from the source.
   * Defaults to `false`.
   */
  force?: boolean;
  /** Whether to cache the fetched data. Defaults to `true`. */
  cache?: boolean;
  /**
   * Whether to retrieve complete, detailed information.
   * Defaults to `false`.
   */
  fullInfo?: boolean;
}

export declare class BaseManager<
  T extends Base,
  ApiObject extends {
    id: number;
  },
> {
  public readonly cache: Collection<string, T>;
  public readonly cacheSize: number;
  public readonly cacheFilter?: (holds: T) => boolean;
  /**
   * @param client - The client instance.
   * @param holds - The class or function that the manager holds.
   * @param iterable - Data iterable.
   * @param options - Options for save cached.
   */
  constructor(
    client: TelegramClient | BaseClient,
    holds: Constructable<T>,
    iterable: ApiObject[],
    options?: ICachedOptions<T>,
  );
  /** The client that instantiated this */
  get client(): TelegramClient | BaseClient;
  /**
   * Adds or updates an entry in the cache.
   * @param data - The data to be added or updated in the cache.
   * @param options - Additional options.
   * @returns The cached or newly created entry.
   */
  _add(
    data: ApiObject,
    cache?: boolean,
    {
      id,
      extras,
    }?: {
      id?: string;
      extras?: unknown[];
    },
  ): T;
  /**
   * Removes an entry from the cache.
   * @param id - The ID of the entry to remove.
   * @returns Whether the entry was successfully removed.
   * @example
   * ```ts
   * client.users.remove(userId);
   * ```
   */
  remove(id: string): boolean;
  /**
   * Resolves an entry from the cache.
   * @param idOrInstance - The ID or instance to resolve.
   * @returns The resolved entry or null if not found.
   * @example
   * ```ts
   * const user = client.users.resolve(userId);
   * ```
   */
  resolve(idOrInstance: any): T | null;
  /**
   * Resolves the ID of an entry from the cache.
   * @param idOrInstance - The ID or instance to resolve.
   * @returns The resolved ID or null if not found.
   * @example
   * ```ts
   * const id = client.users.resolveId(msg);
   * ```
   */
  resolveId(idOrInstance: any): string | null;
  /**
   * Returns a new Iterator object that contains the [key, value] pairs for each element in the collection.
   * @returns An iterator object that can be used to iterate over the key-value pairs of the Collection.
   * @example
   * ```ts
   * for (const [id, user] of client.users) console.log(id, user.firstName);
   * ```
   */
  [Symbol.iterator](): IterableIterator<[string, T]>;
}

/** Type representing the string literals for bot capabilities. */
export type ClientCapabilityString =
  | "joinGroups"
  | "readAllMessages"
  | "guestQueries"
  | "inlineQueries"
  | "connectBusiness"
  | "mainWebApp"
  | "topicsEnabled"
  | "userTopicCreation"
  | "manageBots"
  | "joinRequestQueries"
  | "inlineQueryLocation"
  | "topicSidebar";

/** Interface representing the bot capability flags. */
export interface ClientCapabilityFlags {
  joinGroups?: boolean;
  readAllMessages?: boolean;
  guestQueries?: boolean;
  inlineQueries?: boolean;
  connectBusiness?: boolean;
  mainWebApp?: boolean;
  topicsEnabled?: boolean;
  userTopicCreation?: boolean;
  manageBots?: boolean;
  joinRequestQueries?: boolean;
  inlineQueryLocation?: boolean;
  topicSidebar?: boolean;
}

/** Represents a set of bot capabilities and provides methods to manage them. */
export declare class ClientCapabilities extends PermissionManager<
  ClientCapabilityString,
  ClientCapabilityFlags
> {
  /**
   * Constructs a new instance of ClientCapabilities with optional initial data.
   * @param data - An object containing the initial capabilities.
   */
  constructor(data?: ClientCapabilityFlags);
  /**
   * Checks if the provided capability is valid.
   * @param capability - The capability to validate.
   * @returns `true` if the capability is valid, otherwise `false`.
   * @example
   * ```ts
   * ClientCapabilities.isValid("joinGroups"); // true
   * ```
   */
  static isValid(capability: string): boolean;
  /** A mapping of bot capability strings to their numeric equivalents. */
  static Flags: Record<ClientCapabilityString, number>;
}

/** Type representing a value that can be resolved to bot capabilities. */
export type ClientCapabilityResolvable =
  ClientCapabilityString | ClientCapabilityFlags | ClientCapabilities;

/** Type representing the string literals for user permissions. */
export type UserPermissionString =
  | "manageChat"
  | "deleteMessages"
  | "manageVideoChats"
  | "restrictMembers"
  | "promoteMembers"
  | "changeInfo"
  | "inviteUsers"
  | "postStories"
  | "editStories"
  | "deleteStories"
  | "postMessages"
  | "editMessages"
  | "pinMessages"
  | "manageTopics"
  | "manageTags"
  | "reactToMessages"
  | "manageDirectMessages"
  | "welcomeMessages";

/** Interface representing the user permission flags. */
export interface UserPermissionFlags {
  manageChat?: boolean;
  deleteMessages?: boolean;
  manageVideoChats?: boolean;
  restrictMembers?: boolean;
  promoteMembers?: boolean;
  changeInfo?: boolean;
  inviteUsers?: boolean;
  postStories?: boolean;
  editStories?: boolean;
  deleteStories?: boolean;
  postMessages?: boolean;
  editMessages?: boolean;
  pinMessages?: boolean;
  manageTopics?: boolean;
  manageTags?: boolean;
  reactToMessages?: boolean;
  manageDirectMessages?: boolean;
  welcomeMessages?: boolean;
}

/** Represents a set of user permissions and provides methods to manage them. */
export declare class UserPermissions extends PermissionManager<
  UserPermissionString,
  UserPermissionFlags
> {
  /**
   * Constructs a new instance of UserPermissions with optional initial data.
   * @param data - An object containing the initial permissions.
   */
  constructor(data?: UserPermissionFlags);
  /**
   * Checks if the provided permission is valid.
   * @param permission - The permission to validate.
   * @returns `true` if the permission is valid, otherwise `false`.
   * @example
   * ```ts
   * UserPermissions.isValid("deleteMessages"); // true
   * ```
   */
  static isValid(permission: string): boolean;
  /** A mapping of user permission strings to their numeric equivalents. */
  static Flags: Record<UserPermissionString, number>;
}

/** Type representing a value that can be resolved to user permissions. */
export type UserPermissionResolvable =
  UserPermissionString | UserPermissionFlags | UserPermissions;

/** Type representing the string literals for user permissions. */
export type BusinessPermissionString =
  | "canReply"
  | "readMessages"
  | "deleteOutgoingMessages"
  | "deleteAllMessages"
  | "editName"
  | "editBio"
  | "editProfilePhoto"
  | "editUsername"
  | "editStories"
  | "changeGiftSettings"
  | "viewGiftsAndStars"
  | "postMessages"
  | "convertGiftsToStars"
  | "transferAndUpgradeGifts"
  | "transferStars"
  | "manageStories";
/** Interface representing the user permission flags. */
export interface BusinessPermissionFlags {
  canReply?: boolean;
  readMessages?: boolean;
  deleteOutgoingMessages?: boolean;
  deleteAllMessages?: boolean;
  editName?: boolean;
  editBio?: boolean;
  editProfilePhoto?: boolean;
  editUsername?: boolean;
  editStories?: boolean;
  changeGiftSettings?: boolean;
  viewGiftsAndStars?: boolean;
  postMessages?: boolean;
  convertGiftsToStars?: boolean;
  transferAndUpgradeGifts?: boolean;
  transferStars?: boolean;
  manageStories?: boolean;
}

/** Represents a set of user permissions and provides methods to manage them. */
export declare class BusinessPermissions extends PermissionManager<
  BusinessPermissionString,
  BusinessPermissionFlags
> {
  /**
   * Constructs a new instance of BusinessPermissions with optional initial data.
   * @param data - An object containing the initial permissions.
   */
  constructor(data?: BusinessPermissionFlags);
  /**
   * Checks if the provided permission is valid.
   * @param permission - The permission to validate.
   * @returns `true` if the permission is valid, otherwise `false`.
   * @example
   * ```ts
   * BusinessPermissions.isValid("canReply"); // true
   * ```
   */
  static isValid(permission: string): boolean;
  /** A mapping of user permission strings to their numeric equivalents. */
  static Flags: Record<BusinessPermissionString, number>;
}

/** Type representing a value that can be resolved to user permissions. */
export type BusinessPermissionResolvable =
  BusinessPermissionString | BusinessPermissionFlags | BusinessPermissions;

/**
 * Abstract base class for managing permissions/capabilities.
 * Provides common functionality for allow/deny operations and equality checks.
 * @template T - The string literal type representing permission/capability names
 * @template F - The flags interface type
 */
declare abstract class PermissionManager<
  T extends string,
  F extends Partial<Record<T, boolean>>,
> {
  protected allowed: Set<T>;
  protected denied: Set<T>;
  /**
   * Constructs a new instance of PermissionManager with optional initial data.
   * @param data - An object containing the initial permissions/capabilities.
   */
  constructor(data?: F);
  /**
   * Grants the specified permissions/capabilities.
   * @param items - The permissions/capabilities to grant.
   * @returns The updated instance.
   * @example
   * ```ts
   * permissions.allow("sendMessages");
   * permissions.allow({ sendPhotos: true, sendVideos: true });
   * ```
   */
  allow(items: T | F | this): this;
  /**
   * Denies the specified permissions/capabilities.
   * @param items - The permissions/capabilities to deny.
   * @returns The updated instance.
   * @example
   * ```ts
   * permissions.deny("sendPolls");
   * ```
   */
  deny(items: T | F | this): this;
  /**
   * Checks if the specified permission/capability is granted.
   * @param item - The permission/capability to check.
   * @returns `true` if the permission/capability is granted, otherwise `false`.
   * @example
   * ```ts
   * if (permissions.has("sendMessages")) console.log("Can send messages");
   * ```
   */
  has(item: T): boolean;
  /**
   * Converts the permissions/capabilities to a plain object representation.
   * @returns An object with permissions/capabilities and their status.
   * @example
   * ```ts
   * const permissions = new ChatPermissions({ sendMessages: true, sendPolls: false });
   * console.log(permissions.toObject()); // { sendMessages: true, sendPolls: false }
   * ```
   */
  toObject(): F;
  /**
   * Checks if this instance is equal to another PermissionManager instance.
   * @param other - The other instance to compare.
   * @returns `true` if both instances are equal, otherwise `false`.
   * @example
   * ```ts
   * const other = new ChatPermissions({ sendMessages: true });
   * console.log(permissions.equals(other));
   * ```
   */
  equals(other: this): boolean;
  /**
   * Updates the permissions/capabilities based on the provided data.
   * @param data - An object containing permission/capability states.
   */
  protected _patch(data: F): void;
}

/**
 * Builder for creating Telegram checklist inputs
 * @example
 * ```ts
 * const checklist = new InputChecklistBuilder()
 *   .setTitle('My Checklist')
 *   .addTask('Task 1')
 *   .addTask('Task 2')
 *   .setOthersCanAddTasks(true);
 * ```
 */
export class InputChecklistBuilder {
  readonly data: Partial<InputChecklist>;

  constructor(data?: Partial<InputChecklist>);
  /**
   * Set the checklist title
   * @param title Title text (1-255 characters)
   * @param parseMode Optional parse mode
   * @param entities Optional title entities
   * @example
   * ```ts
   * checklist.setTitle("<b>Shopping</b>", "HTML");
   * ```
   */
  setTitle(
    title: string,
    parseMode?: ParseMode,
    entities?: MessageEntity[],
  ): this;
  /**
   * Set the parse mode for the title
   * @param parseMode Parse mode to use
   * @example
   * ```ts
   * checklist.setParseMode("HTML");
   * ```
   */
  setParseMode(parseMode: ParseMode): this;
  /**
   * Set title entities
   * @param entities Message entities for the title
   * @example
   * ```ts
   * checklist.setTitle("Shopping").setTitleEntities([{ type: "bold", offset: 0, length: 8 }]);
   * ```
   */
  setTitleEntities(entities: MessageEntity[]): this;
  /**
   * Add a single task to the checklist
   * @param text Task text (1-100 characters)
   * @param options Optional task configuration
   * @example
   * ```ts
   * checklist.addTask("Milk").addTask("<b>Bread</b>", { parseMode: "HTML" });
   * ```
   */
  addTask(
    text: string,
    options?: {
      id?: number;
      parseMode?: ParseMode;
      entities?: MessageEntity[];
    },
  ): this;
  /**
   * Add multiple tasks at once
   * @param tasks Array of task definitions
   * @example
   * ```ts
   * checklist.addTasks("Milk", "Bread", { text: "Coffee", id: 10 });
   * ```
   */
  addTasks(
    ...tasks: Array<
      | string
      | import("@telegram.ts/types").InputChecklistTask
      | {
          text: string;
          id?: number;
          parseMode?: ParseMode;
          entities?: MessageEntity[];
        }
    >
  ): this;
  /**
   * Remove a task by ID
   * @param id Task ID to remove
   * @example
   * ```ts
   * checklist.removeTask(1);
   * ```
   */
  removeTask(id: number): this;
  /**
   * Update an existing task
   * @param id Task ID to update
   * @param updates Partial task updates
   * @example
   * ```ts
   * checklist.updateTask(1, { text: "Milk, 2 bottles" });
   * ```
   */
  updateTask(
    id: number,
    updates: Partial<
      Omit<import("@telegram.ts/types").InputChecklistTask, "id">
    >,
  ): this;
  /**
   * Clear all tasks
   * @example
   * ```ts
   * checklist.clearTasks().addTask("Start again");
   * ```
   */
  clearTasks(): this;
  /**
   * Set whether others can add tasks
   * @param canAdd Whether others can add tasks
   * @example
   * ```ts
   * checklist.setOthersCanAddTasks(true);
   * ```
   */
  setOthersCanAddTasks(canAdd?: boolean): this;
  /**
   * Set whether others can mark tasks as done
   * @param canMark Whether others can mark tasks as done
   * @example
   * ```ts
   * checklist.setOthersCanMarkTasksAsDone(true);
   * ```
   */
  setOthersCanMarkTasksAsDone(canMark?: boolean): this;
  /**
   * Get a task by ID
   * @param id Task ID to find
   * @example
   * ```ts
   * const task = checklist.getTask(1);
   * console.log(task?.text);
   * ```
   */
  getTask(id: number): import("@telegram.ts/types").InputChecklistTask | null;
  /**
   * Get all tasks
   * @example
   * ```ts
   * for (const task of checklist.getTasks()) console.log(task.id, task.text);
   * ```
   */
  getTasks(): readonly import("@telegram.ts/types").InputChecklistTask[];
  /**
   * Get task count
   * @example
   * ```ts
   * console.log(checklist.getTaskCount());
   * ```
   */
  getTaskCount(): number;
  /**
   * Create a deep clone of this builder
   * @example
   * ```ts
   * const copy = checklist.clone().setTitle("Copy");
   * ```
   */
  clone(): InputChecklistBuilder;
  /**
   * Merge tasks from another source
   * @param source Source of tasks to merge
   * @example
   * ```ts
   * const extra = new InputChecklistBuilder().setTitle("Extra").addTask("Tea");
   * checklist.merge(extra);
   * ```
   */
  merge(
    source:
      | InputChecklistBuilder
      | InputChecklist
      | import("@telegram.ts/types").InputChecklistTask[],
  ): this;
  /**
   * Convert to API-ready JSON format
   * @throws Error if validation fails
   * @example
   * ```ts
   * await chat.sendChecklist(businessConnectionId, checklist.toJSON());
   * ```
   */
  toJSON(): InputChecklist;
  /**
   * Check equality with another checklist
   * @param other Other checklist to compare
   * @example
   * ```ts
   * console.log(checklist.equals(checklist.clone())); // true
   * ```
   */
  equals(other: InputChecklistBuilder | InputChecklist): boolean;
  /**
   * Create builder from existing checklist
   * @param source Source checklist or builder
   * @example
   * ```ts
   * const checklist = InputChecklistBuilder.from({
   *   title: "Shopping",
   *   tasks: [{ id: 1, text: "Milk" }],
   * });
   * ```
   */
  static from(
    source: InputChecklistBuilder | InputChecklist,
  ): InputChecklistBuilder;
  /**
   * Create a task object
   * @param text Task text
   * @param id Task ID
   * @param options Optional task configuration
   * @example
   * ```ts
   * const task = InputChecklistBuilder.createTask("Milk", 1);
   * ```
   */
  static createTask(
    text: string,
    id: number,
    options?: {
      parseMode?: ParseMode;
      entities?: MessageEntity[];
    },
  ): import("@telegram.ts/types").InputChecklistTask;
}

/** Interface representing the options for the collector. */
export interface ICollectorOptions<EventCtx, Collected> {
  dispose?: boolean;
  filter?: (
    data: Collected,
    collected: ReadonlyCollection<EventCtx, Collected>,
  ) => PossiblyAsync<boolean>;
  idle?: number;
  max?: number;
  maxProcessed?: number;
  time?: number;
}

/** Interface representing the events for the collector. */
export interface ICollectorEvent<K, V> {
  /**
   * Triggered when a new item is collected. The `collect` function receives the
   * item (`data`) and the collection itself (`collect`). Can perform any
   * asynchronous or synchronous operations needed to handle the collected item.
   *
   * @param data - The data item to be collected.
   * @param collect - The collection where the data is stored.
   */
  collect: (data: V, collect: ReadonlyCollection<K, V>) => PossiblyAsync<void>;

  /**
   * Triggered when a data item is ignored. The `ignore` function is called with
   * the ignored item (`data`). This is useful for cases where items do not meet
   * certain criteria and should not be added to the collection.
   *
   * @param data - The data item to be ignored.
   */
  ignore: (data: V) => PossiblyAsync<void>;

  /**
   * Triggered when an item is removed or disposed of from the collection. The
   * `dispose` function receives the data item (`data`) and the collection itself
   * (`collect`). Use this to handle any cleanup or additional logic when an item
   * is removed from the collection.
   *
   * @param data - The data item to be disposed of.
   * @param collect - The collection where the data is stored.
   */
  dispose: (data: V, collect: ReadonlyCollection<K, V>) => PossiblyAsync<void>;

  /**
   * Triggered when the collection process ends. The `end` function receives the
   * final collection (`collected`) and a reason (`reason`) for the collection’s
   * termination. Use this to handle any finalization or post-processing steps.
   *
   * @param collected - The collection of all collected data.
   * @param reason - The reason the collection process ended.
   */
  end: (
    collected: ReadonlyCollection<K, V>,
    reason: string,
  ) => PossiblyAsync<void>;
}

/** Abstract class representing a generic collector. */
export declare abstract class Collector<K, V> extends EventEmitter {
  readonly options: ICollectorOptions<K, V>;
  /** Indicates whether the collector has ended. */
  isEnded: boolean;
  /** Filter function to determine if data should be collected. */
  filter: Required<ICollectorOptions<K, V>>["filter"];
  /** Collection of collected data. */
  collected: Collection<K, V>;
  /** Timestamp of the last collected item. */
  lastCollectedTimestamp: Date | null;
  /** The number of received items that passed `collect`, whether the filter accepted them or not. Limited by `maxProcessed`. */
  received: number;
  /**
   * Creates an instance of Collector.
   * @param options - The options for the collector.
   */
  constructor(options: ICollectorOptions<K, V>);

  /**
   * @example
   * ```ts
   * collector.on("collect", (item) => console.log(item.id));
   * ```
   */
  on<T extends keyof ICollectorEvent<K, V>>(
    event: T,
    listener: ICollectorEvent<K, V>[T],
  ): this;

  /**
   * @example
   * ```ts
   * collector.once("end", (collected, reason) => console.log(collected.size, reason));
   * ```
   */
  once<T extends keyof ICollectorEvent<K, V>>(
    event: T,
    listener: ICollectorEvent<K, V>[T],
  ): this;
  /** Gets the timestamp of the last collected item. */
  get lastCollectedAt(): Date | null;
  /**
   * Handles the collection of a new item.
   * @param msg - The item to collect.
   * @example
   * ```ts
   * // The collector calls it itself for every event, call it to add an item manually
   * await collector.handleCollect(msg);
   * ```
   */
  handleCollect(msg: V): Promise<void>;
  /**
   * Handles the disposal of an item.
   * @param msg - The item to dispose.
   * @example
   * ```ts
   * // Works only with the option dispose: true
   * await collector.handleDispose(msg);
   * ```
   */
  handleDispose(msg: V): Promise<void>;
  /** Returns a promise that resolves with the next collected item, or rejects with a `TelegramError` with the code `COLLECTOR_ENDED` if the collector ends first. */
  get next(): Promise<V>;
  /**
   * Stops the collector.
   * @param reason - The reason for stopping the collector.
   * @example
   * ```ts
   * collector.on("collect", (item) => {
   *   if (item.content === "/cancel") collector.stop("cancelled");
   * });
   * ```
   */
  stop(reason?: string): void;
  /**
   * Resets the timer for the collector.
   * @param param0 - An object containing new time and idle values.
   * @example
   * ```ts
   * // Give one more minute after each message
   * collector.on("collect", () => collector.resetTimer({ time: 60000 }));
   * ```
   */
  resetTimer({ time, idle }?: { time?: number; idle?: number }): void;
  /**
   * Checks if the collector should end based on the options.
   * @returns True if the collector should end, false otherwise.
   * @example
   * ```ts
   * if (collector.checkEnd()) console.log(collector.endReason);
   * ```
   */
  checkEnd(): boolean;
  /**
   * Async generator for iterating over collected items.
   * @example
   * ```ts
   * for await (const [item] of collector) console.log(item.content);
   * ```
   */
  [Symbol.asyncIterator](): AsyncGenerator<[V, Collection<K, V>]>;
  /** Gets the reason for ending the collector. */
  get endReason(): string | null;
  /**
   * Abstract method to collect an item.
   * @param msg - The item to collect.
   * @returns The key of the collected item or null.
   * @example
   * ```ts
   * const id = await collector.collect(msg);
   * ```
   */
  abstract collect(msg: V): Awaitable<K | null>;
  /**
   * Abstract method to dispose of an item.
   * @param msg - The item to dispose.
   * @returns The key of the disposed item or null.
   * @example
   * ```ts
   * const id = collector.dispose(msg);
   * ```
   */
  abstract dispose(msg: V): K | null;
}

export type SearchResult = {
  /** The index of the entity. */
  index: number;
  /** The starting offset of the entity. */
  offset: number;
  /** The length of the entity. */
  length: number;
  /** The text that matches the entity. */
  search: string;
};

export declare class MessageEntities extends Base {
  /**
   * Creates an instance of the MessageEntities class.
   * @param client - The client that instantiated this.
   * @param searchText - The text to search within.
   * @param entities - The array of message entities.
   */
  constructor(
    client: TelegramClient | BaseClient,
    searchText: string,
    entities: import("@telegram.ts/types").MessageEntity[],
  );
  /** The text to search within. */
  public readonly searchText: string;
  /**
   * Retrieves all mention entities from the message.
   * @returns A collection of mention entities.
   */
  get mention(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all hashtag entities from the message.
   * @returns A collection of hashtag entities.
   */
  get hashtag(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all cashtag entities from the message.
   * @returns A collection of cashtag entities.
   */
  get cashtag(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all bot command entities from the message.
   * @returns A collection of bot command entities.
   */
  get botCommand(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all URL entities from the message.
   * @returns A collection of url entities.
   */
  get url(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all email entities from the message.
   * @returns A collection of email entities.
   */
  get email(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all phone number entities from the message.
   * @returns A collection of phone number entities.
   */
  get phoneNumber(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all bank card number entities from the message.
   * @returns A collection of bank card number entities.
   */
  get bankCardNumber(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all TON blockchain address entities from the message.
   * @returns A collection of TON address entities.
   */
  get tonAddress(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all bold entities from the message.
   * @returns A collection of bold entities.
   */
  get bold(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all italic entities from the message.
   * @returns A collection of italic entities.
   */
  get italic(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all underline entities from the message.
   * @returns A collection of underline entities.
   */
  get underline(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all strikethrough entities from the message.
   * @returns A collection of strikethrough entities.
   */
  get strikethrough(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all spoiler entities from the message.
   * @returns A collection of spoiler entities.
   */
  get spoiler(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all blockquote entities from the message.
   * @returns An array of objects representing blockquote entities.
   */
  get blockquote(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all expandable blockquote entities from the message.
   * @returns A collection of expandable blockquote entities.
   */
  get expandableBlockquote(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all code entities from the message.
   * @returns A collection of code entities.
   */
  get code(): ReadonlyCollection<number, SearchResult>;
  /**
   * Retrieves all pre entities from the message.
   * @returns A collection of pre entities.
   */
  get pre(): ReadonlyCollection<
    number,
    SearchResult & { language?: LanguageCode }
  >;
  /**
   * Retrieves all text link entities from the message.
   * @returns A collection of text link entities.
   */
  get textLink(): ReadonlyCollection<number, SearchResult & { url: string }>;
  /**
   * Retrieves all text mention entities from the message.
   * @returns A collection of text mention entities.
   */
  get textMention(): ReadonlyCollection<number, SearchResult & { user: User }>;
  /**
   * Retrieves all custom emoji entities from the message.
   * @returns A collection of custom emoji entities.
   */
  get customEmoji(): ReadonlyCollection<
    number,
    SearchResult & { customEmojiId: string }
  >;
  /**
   * Retrieves all date_time entities from the message.
   * @returns A collection of date_time entities.
   */
  get dateTime(): ReadonlyCollection<
    number,
    SearchResult & {
      unixTime: number;
      timeFormat: "r" | `${"w" | ""}${"d" | "D" | ""}${"t" | "T" | ""}`;
    }
  >;
  /**
   * Searches for a specific type of entity in the message.
   * @param searchType - The type of entity to search for.
   * @returns A collection of found entities.
   * @example
   * ```ts
   * const links = entities.searchEntity("url");
   * for (const link of links.values()) console.log(link.search);
   * ```
   */
  searchEntity(
    searchType:
      | "mention"
      | "hashtag"
      | "cashtag"
      | "bot_command"
      | "url"
      | "email"
      | "phone_number"
      | "bank_card_number"
      | "ton_address"
      | "bold"
      | "italic"
      | "underline"
      | "strikethrough"
      | "spoiler"
      | "blockquote"
      | "expandable_blockquote"
      | "code"
      | "pre"
      | "text_link"
      | "text_mention"
      | "custom_emoji"
      | "date_time",
  ): ReadonlyCollection<
    number,
    SearchResult &
      (
        | { language?: LanguageCode }
        | { url: string }
        | { user: User }
        | { customEmojiId: string }
        | {
            unixTime: number;
            timeFormat: "r" | `${"w" | ""}${"d" | "D" | ""}${"t" | "T" | ""}`;
          }
      )
  >;
  /**
   * Enables iteration over the message entities.
   * @returns An iterator over the message entities.
   * @example
   * ```ts
   * for (const entity of entities) console.log(entity.type, entity.search);
   * ```
   */
  [Symbol.iterator](): Generator<
    SearchResult &
      (
        | {
            type:
              | "mention"
              | "hashtag"
              | "cashtag"
              | "botCommand"
              | "url"
              | "email"
              | "phoneNumber"
              | "bankCardNumber"
              | "tonAddress"
              | "bold"
              | "italic"
              | "underline"
              | "strikethrough"
              | "spoiler"
              | "blockquote"
              | "expandableBlockquote"
              | "code";
          }
        | { type: "pre"; language?: LanguageCode }
        | { type: "textLink"; url: string }
        | { type: "textMention"; user: User }
        | { type: "customEmoji"; customEmojiId: string }
        | {
            type: "dateTime";
            unixTime: number;
            timeFormat: "r" | `${"w" | ""}${"d" | "D" | ""}${"t" | "T" | ""}`;
          }
      )
  >;
}

export declare class ReactionType {
  /** @param data - Data about the describes the type of a reaction */
  constructor(
    data:
      | import("@telegram.ts/types").ReactionType
      | {
          customEmojiId: string;
        },
  );
  /** Reaction emoji. Currently, it can be one of "👍", "👎", "❤", "🔥", "🥰", "👏", "😁", "🤔", "🤯", "😱", "🤬", "😢", "🎉", "🤩", "🤮", "💩", "🙏", "👌", "🕊", "🤡", "🥱", "🥴", "😍", "🐳", "❤‍🔥", "🌚", "🌭", "💯", "🤣", "⚡", "🍌", "🏆", "💔", "🤨", "😐", "🍓", "🍾", "💋", "🖕", "😈", "😴", "😭", "🤓", "👻", "👨‍💻", "👀", "🎃", "🙈", "😇", "😨", "🤝", "✍", "🤗", "🫡", "🎅", "🎄", "☃", "💅", "🤪", "🗿", "🆒", "💘", "🙉", "🦄", "😘", "💊", "🙊", "😎", "👾", "🤷‍♂", "🤷", "🤷‍♀", "😡" */
  emoji?:
    | "\uD83D\uDC4D"
    | "\uD83D\uDC4E"
    | "\u2764"
    | "\uD83D\uDD25"
    | "\uD83E\uDD70"
    | "\uD83D\uDC4F"
    | "\uD83D\uDE01"
    | "\uD83E\uDD14"
    | "\uD83E\uDD2F"
    | "\uD83D\uDE31"
    | "\uD83E\uDD2C"
    | "\uD83D\uDE22"
    | "\uD83C\uDF89"
    | "\uD83E\uDD29"
    | "\uD83E\uDD2E"
    | "\uD83D\uDCA9"
    | "\uD83D\uDE4F"
    | "\uD83D\uDC4C"
    | "\uD83D\uDD4A"
    | "\uD83E\uDD21"
    | "\uD83E\uDD71"
    | "\uD83E\uDD74"
    | "\uD83D\uDE0D"
    | "\uD83D\uDC33"
    | "\u2764\u200D\uD83D\uDD25"
    | "\uD83C\uDF1A"
    | "\uD83C\uDF2D"
    | "\uD83D\uDCAF"
    | "\uD83E\uDD23"
    | "\u26A1"
    | "\uD83C\uDF4C"
    | "\uD83C\uDFC6"
    | "\uD83D\uDC94"
    | "\uD83E\uDD28"
    | "\uD83D\uDE10"
    | "\uD83C\uDF53"
    | "\uD83C\uDF7E"
    | "\uD83D\uDC8B"
    | "\uD83D\uDD95"
    | "\uD83D\uDE08"
    | "\uD83D\uDE34"
    | "\uD83D\uDE2D"
    | "\uD83E\uDD13"
    | "\uD83D\uDC7B"
    | "\uD83D\uDC68\u200D\uD83D\uDCBB"
    | "\uD83D\uDC40"
    | "\uD83C\uDF83"
    | "\uD83D\uDE48"
    | "\uD83D\uDE07"
    | "\uD83D\uDE28"
    | "\uD83E\uDD1D"
    | "\u270D"
    | "\uD83E\uDD17"
    | "\uD83E\uDEE1"
    | "\uD83C\uDF85"
    | "\uD83C\uDF84"
    | "\u2603"
    | "\uD83D\uDC85"
    | "\uD83E\uDD2A"
    | "\uD83D\uDDFF"
    | "\uD83C\uDD92"
    | "\uD83D\uDC98"
    | "\uD83D\uDE49"
    | "\uD83E\uDD84"
    | "\uD83D\uDE18"
    | "\uD83D\uDC8A"
    | "\uD83D\uDE4A"
    | "\uD83D\uDE0E"
    | "\uD83D\uDC7E"
    | "\uD83E\uDD37\u200D\u2642"
    | "\uD83E\uDD37"
    | "\uD83E\uDD37\u200D\u2640"
    | "\uD83D\uDE21";
  /** Custom emoji identifier */
  customEmojiId?: string;

  /**
   * @example
   * ```ts
   * if (reactionType.isEmoji()) console.log(reactionType.emoji);
   * ```
   */
  isEmoji(): this is this & {
    emoji: import("@telegram.ts/types").ReactionTypeEmoji["emoji"];
    customEmojiId?: undefined;
  };

  /**
   * @example
   * ```ts
   * if (reactionType.isCustomEmoji()) console.log(reactionType.customEmojiId);
   * ```
   */
  isCustomEmoji(): this is this & {
    customEmojiId: string;
    emoji?: undefined;
  };

  /**
   * @example
   * ```ts
   * if (reactionType.isPaid()) console.log("A paid reaction");
   * ```
   */
  isPaid(): this is this & {
    customEmojiId?: undefined;
    emoji?: undefined;
  };
}

/** Collector class for handling messages in a specific chat. */
export declare class MessageCollector extends Collector<string, Message> {
  readonly client: TelegramClient;
  readonly chat: Chat;
  readonly options: ICollectorOptions<string, Message>;
  /** The number of received messages. */
  received: number;
  /**
   * Creates an instance of MessageCollector.
   * @param client - The TelegramClient instance.
   * @param chat - The chat in which messages are being collected.
   * @param options - The options for the collector.
   */
  constructor(
    client: TelegramClient,
    chat: Chat,
    options?: ICollectorOptions<string, Message>,
  );
  /**
   * Collects a message.
   * @param message - The message context.
   * @returns The ID of the message or null.
   * @example
   * ```ts
   * // Returns the message id or null if the message is from another chat
   * const id = collector.collect(msg);
   * ```
   */
  collect(message: Message): string | null;
  /**
   * Disposes of a message.
   * @param message - The message context.
   * @returns The ID of the message or null.
   * @example
   * ```ts
   * const id = collector.dispose(msg);
   * ```
   */
  dispose(message: Message): string | null;
  /**
   * Gets the reason for ending the collector.
   * @returns The reason for ending the collector or null.
   */
  get endReason(): string | null;
}

/** Interface for reaction event collector. */
export interface IReactionEventCollector extends ICollectorEvent<
  string,
  MessageReactionUpdated
> {
  /**
   * Event emitted when a user reacts.
   * @param data - The collection of user reactions.
   */
  user: (
    data: ReadonlyCollection<string, MessageReactionUpdated[]>,
  ) => PossiblyAsync<void>;
  /**
   * Event emitted when a reaction is created.
   * @param data - The reaction context.
   */
  create: (data: MessageReactionUpdated) => PossiblyAsync<void>;
}

/** Collector class for handling message reactions in a specific chat. */
export declare class ReactionCollector extends Collector<
  string,
  MessageReactionUpdated
> {
  readonly client: TelegramClient;
  readonly chat: Chat;
  readonly options: ICollectorOptions<string, MessageReactionUpdated>;
  /** The number of received reactions. */
  received: number;
  /** Collection of users and their reactions. */
  users: Collection<string, MessageReactionUpdated[]>;
  /**
   * Creates an instance of ReactionCollector.
   * @param client - The TelegramClient instance.
   * @param chat - The chat in which reactions are being collected.
   * @param options - The options for the collector.
   */
  constructor(
    client: TelegramClient,
    chat: Chat,
    options?: ICollectorOptions<string, MessageReactionUpdated>,
  );
  /**
   * Registers an event listener for reaction events.
   * @param event - The event name.
   * @param listener - The event listener.
   * @returns The current instance of ReactionCollector.
   * @example
   * ```ts
   * reactionCollector.on("collect", (reaction) => console.log(reaction.emojiSummary?.added));
   * ```
   */
  on<K extends keyof IReactionEventCollector>(
    event: K,
    listener: IReactionEventCollector[K],
  ): this;
  /**
   * Registers a one-time event listener for reaction events.
   * @param event - The event name.
   * @param listener - The event listener.
   * @returns The current instance of ReactionCollector.
   * @example
   * ```ts
   * reactionCollector.once("end", (collected, reason) => console.log(collected.size, reason));
   * ```
   */
  once<K extends keyof IReactionEventCollector>(
    event: K,
    listener: IReactionEventCollector[K],
  ): this;
  /**
   * Collects a reaction.
   * @param reaction - The reaction context.
   * @returns The key of the reaction or null.
   * @example
   * ```ts
   * const id = reactionCollector.collect(reaction);
   * ```
   */
  collect(reaction: MessageReactionUpdated): string | null;
  /**
   * Disposes of a reaction.
   * @param reaction - The reaction context.
   * @returns The key of the reaction or null.
   * @example
   * ```ts
   * const id = reactionCollector.dispose(reaction);
   * ```
   */
  dispose(reaction: MessageReactionUpdated): string | null;
  /**
   * Handles users' reactions.
   * @param reaction - The reaction context.
   * @example
   * ```ts
   * reactionCollector.on("user", (reactions) => console.log(reactions.size));
   * reactionCollector.handleUsers(reaction);
   * ```
   */
  handleUsers(reaction: MessageReactionUpdated): void;
  /**
   * Gets the reason for ending the collector.
   * @returns The reason for ending the collector or null.
   */
  get endReason(): string | null;
}

export declare class Location extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a point on the map
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Location,
  );
  /** Latitude as defined by sender */
  latitude: number;
  /** Longitude as defined by sender */
  longitude: number;
  /** The radius of uncertainty for the location, measured in meters; 0-1500 */
  horizontalAccuracy?: number;
  /** Time relative to the message sending date, during which the location can be updated; in seconds. For active live locations only */
  livePeriod?: number;
  /** The direction in which user is moving, in degrees; 1-360. For active live locations only */
  heading?: number;
  /** The maximum distance for proximity alerts about approaching another chat member, in meters. For sent live locations only */
  proximityAlertRadius?: number;
}

export declare class MessageReactionUpdated extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a change of a reaction on a message performed by a user
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").MessageReactionUpdated,
  );
  /** Unique identifier of the message inside the chat */
  id: string;
  /** The chat containing the message the user reacted to */
  chat: Chat;
  /** The user that changed the reaction, if the user isn't anonymous */
  user?: User;
  /** The chat on behalf of which the reaction was changed, if the user is anonymous */
  actorChat: Chat;
  /** Date of the change in Unix time */
  createdUnixTime: number;
  /** Summary of emoji reactions */
  emojiSummary?: {
    added: (
      | "\uD83D\uDC4D"
      | "\uD83D\uDC4E"
      | "\u2764"
      | "\uD83D\uDD25"
      | "\uD83E\uDD70"
      | "\uD83D\uDC4F"
      | "\uD83D\uDE01"
      | "\uD83E\uDD14"
      | "\uD83E\uDD2F"
      | "\uD83D\uDE31"
      | "\uD83E\uDD2C"
      | "\uD83D\uDE22"
      | "\uD83C\uDF89"
      | "\uD83E\uDD29"
      | "\uD83E\uDD2E"
      | "\uD83D\uDCA9"
      | "\uD83D\uDE4F"
      | "\uD83D\uDC4C"
      | "\uD83D\uDD4A"
      | "\uD83E\uDD21"
      | "\uD83E\uDD71"
      | "\uD83E\uDD74"
      | "\uD83D\uDE0D"
      | "\uD83D\uDC33"
      | "\u2764\u200D\uD83D\uDD25"
      | "\uD83C\uDF1A"
      | "\uD83C\uDF2D"
      | "\uD83D\uDCAF"
      | "\uD83E\uDD23"
      | "\u26A1"
      | "\uD83C\uDF4C"
      | "\uD83C\uDFC6"
      | "\uD83D\uDC94"
      | "\uD83E\uDD28"
      | "\uD83D\uDE10"
      | "\uD83C\uDF53"
      | "\uD83C\uDF7E"
      | "\uD83D\uDC8B"
      | "\uD83D\uDD95"
      | "\uD83D\uDE08"
      | "\uD83D\uDE34"
      | "\uD83D\uDE2D"
      | "\uD83E\uDD13"
      | "\uD83D\uDC7B"
      | "\uD83D\uDC68\u200D\uD83D\uDCBB"
      | "\uD83D\uDC40"
      | "\uD83C\uDF83"
      | "\uD83D\uDE48"
      | "\uD83D\uDE07"
      | "\uD83D\uDE28"
      | "\uD83E\uDD1D"
      | "\u270D"
      | "\uD83E\uDD17"
      | "\uD83E\uDEE1"
      | "\uD83C\uDF85"
      | "\uD83C\uDF84"
      | "\u2603"
      | "\uD83D\uDC85"
      | "\uD83E\uDD2A"
      | "\uD83D\uDDFF"
      | "\uD83C\uDD92"
      | "\uD83D\uDC98"
      | "\uD83D\uDE49"
      | "\uD83E\uDD84"
      | "\uD83D\uDE18"
      | "\uD83D\uDC8A"
      | "\uD83D\uDE4A"
      | "\uD83D\uDE0E"
      | "\uD83D\uDC7E"
      | "\uD83E\uDD37\u200D\u2642"
      | "\uD83E\uDD37"
      | "\uD83E\uDD37\u200D\u2640"
      | "\uD83D\uDE21"
    )[];
    kept: (
      | "\uD83D\uDC4D"
      | "\uD83D\uDC4E"
      | "\u2764"
      | "\uD83D\uDD25"
      | "\uD83E\uDD70"
      | "\uD83D\uDC4F"
      | "\uD83D\uDE01"
      | "\uD83E\uDD14"
      | "\uD83E\uDD2F"
      | "\uD83D\uDE31"
      | "\uD83E\uDD2C"
      | "\uD83D\uDE22"
      | "\uD83C\uDF89"
      | "\uD83E\uDD29"
      | "\uD83E\uDD2E"
      | "\uD83D\uDCA9"
      | "\uD83D\uDE4F"
      | "\uD83D\uDC4C"
      | "\uD83D\uDD4A"
      | "\uD83E\uDD21"
      | "\uD83E\uDD71"
      | "\uD83E\uDD74"
      | "\uD83D\uDE0D"
      | "\uD83D\uDC33"
      | "\u2764\u200D\uD83D\uDD25"
      | "\uD83C\uDF1A"
      | "\uD83C\uDF2D"
      | "\uD83D\uDCAF"
      | "\uD83E\uDD23"
      | "\u26A1"
      | "\uD83C\uDF4C"
      | "\uD83C\uDFC6"
      | "\uD83D\uDC94"
      | "\uD83E\uDD28"
      | "\uD83D\uDE10"
      | "\uD83C\uDF53"
      | "\uD83C\uDF7E"
      | "\uD83D\uDC8B"
      | "\uD83D\uDD95"
      | "\uD83D\uDE08"
      | "\uD83D\uDE34"
      | "\uD83D\uDE2D"
      | "\uD83E\uDD13"
      | "\uD83D\uDC7B"
      | "\uD83D\uDC68\u200D\uD83D\uDCBB"
      | "\uD83D\uDC40"
      | "\uD83C\uDF83"
      | "\uD83D\uDE48"
      | "\uD83D\uDE07"
      | "\uD83D\uDE28"
      | "\uD83E\uDD1D"
      | "\u270D"
      | "\uD83E\uDD17"
      | "\uD83E\uDEE1"
      | "\uD83C\uDF85"
      | "\uD83C\uDF84"
      | "\u2603"
      | "\uD83D\uDC85"
      | "\uD83E\uDD2A"
      | "\uD83D\uDDFF"
      | "\uD83C\uDD92"
      | "\uD83D\uDC98"
      | "\uD83D\uDE49"
      | "\uD83E\uDD84"
      | "\uD83D\uDE18"
      | "\uD83D\uDC8A"
      | "\uD83D\uDE4A"
      | "\uD83D\uDE0E"
      | "\uD83D\uDC7E"
      | "\uD83E\uDD37\u200D\u2642"
      | "\uD83E\uDD37"
      | "\uD83E\uDD37\u200D\u2640"
      | "\uD83D\uDE21"
    )[];
    removed: (
      | "\uD83D\uDC4D"
      | "\uD83D\uDC4E"
      | "\u2764"
      | "\uD83D\uDD25"
      | "\uD83E\uDD70"
      | "\uD83D\uDC4F"
      | "\uD83D\uDE01"
      | "\uD83E\uDD14"
      | "\uD83E\uDD2F"
      | "\uD83D\uDE31"
      | "\uD83E\uDD2C"
      | "\uD83D\uDE22"
      | "\uD83C\uDF89"
      | "\uD83E\uDD29"
      | "\uD83E\uDD2E"
      | "\uD83D\uDCA9"
      | "\uD83D\uDE4F"
      | "\uD83D\uDC4C"
      | "\uD83D\uDD4A"
      | "\uD83E\uDD21"
      | "\uD83E\uDD71"
      | "\uD83E\uDD74"
      | "\uD83D\uDE0D"
      | "\uD83D\uDC33"
      | "\u2764\u200D\uD83D\uDD25"
      | "\uD83C\uDF1A"
      | "\uD83C\uDF2D"
      | "\uD83D\uDCAF"
      | "\uD83E\uDD23"
      | "\u26A1"
      | "\uD83C\uDF4C"
      | "\uD83C\uDFC6"
      | "\uD83D\uDC94"
      | "\uD83E\uDD28"
      | "\uD83D\uDE10"
      | "\uD83C\uDF53"
      | "\uD83C\uDF7E"
      | "\uD83D\uDC8B"
      | "\uD83D\uDD95"
      | "\uD83D\uDE08"
      | "\uD83D\uDE34"
      | "\uD83D\uDE2D"
      | "\uD83E\uDD13"
      | "\uD83D\uDC7B"
      | "\uD83D\uDC68\u200D\uD83D\uDCBB"
      | "\uD83D\uDC40"
      | "\uD83C\uDF83"
      | "\uD83D\uDE48"
      | "\uD83D\uDE07"
      | "\uD83D\uDE28"
      | "\uD83E\uDD1D"
      | "\u270D"
      | "\uD83E\uDD17"
      | "\uD83E\uDEE1"
      | "\uD83C\uDF85"
      | "\uD83C\uDF84"
      | "\u2603"
      | "\uD83D\uDC85"
      | "\uD83E\uDD2A"
      | "\uD83D\uDDFF"
      | "\uD83C\uDD92"
      | "\uD83D\uDC98"
      | "\uD83D\uDE49"
      | "\uD83E\uDD84"
      | "\uD83D\uDE18"
      | "\uD83D\uDC8A"
      | "\uD83D\uDE4A"
      | "\uD83D\uDE0E"
      | "\uD83D\uDC7E"
      | "\uD83E\uDD37\u200D\u2642"
      | "\uD83E\uDD37"
      | "\uD83E\uDD37\u200D\u2640"
      | "\uD83D\uDE21"
    )[];
  };
  /** Summary of custom emoji reactions */
  customEmojiSummary?: {
    added: string[];
    kept: string[];
    removed: string[];
  };
  /** Summary of paid emoji reactions */
  paidEmoji?: {
    added: boolean;
    removed: boolean;
  };
  /** Return the timestamp change, in milliseconds */
  get createdTimestamp(): number;
  /** Date of the change */
  get createdAt(): Date;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const collector = reaction.createMessageCollector({ time: 60000, max: 5 });
   * collector.on("collect", (answer) => console.log(answer.content));
   * collector.on("end", (collected, reason) => console.log(collected.size, reason));
   * ```
   */
  createMessageCollector(
    options?: ICollectorOptions<string, Message>,
  ): MessageCollector;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const [answers] = await reaction.awaitMessage({ time: 30000 });
   * console.log(answers.first()?.content);
   * ```
   */
  awaitMessage(
    options?: ICollectorOptions<string, Message>,
  ): Promise<
    [import("@telegram.ts/collection").Collection<string, Message>, string]
  >;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const answers = await reaction.awaitMessages({ time: 60000, max: 3 });
   * console.log(answers.size);
   * ```
   */
  awaitMessages(
    options?: ICollectorOptions<string, Message> & {
      errors?: string[];
    },
  ): Promise<import("@telegram.ts/collection").Collection<string, Message>>;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * // Add "message_reaction" to allowedUpdates to receive reactions
   * const collector = reaction.createReactionCollector({ time: 60000 });
   * collector.on("collect", (reaction) => console.log(reaction.emojiSummary?.added));
   * ```
   */
  createReactionCollector(
    options?: ICollectorOptions<string, MessageReactionUpdated>,
  ): ReactionCollector;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * const [reactions] = await reaction.awaitReaction({ time: 30000 });
   * console.log(reactions.size);
   * ```
   */
  awaitReaction(
    options?: ICollectorOptions<string, MessageReactionUpdated>,
  ): Promise<
    [
      import("@telegram.ts/collection").Collection<
        string,
        MessageReactionUpdated
      >,
      string,
    ]
  >;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * const reactions = await reaction.awaitReactions({ time: 60000, max: 3 });
   * console.log(reactions.size);
   * ```
   */
  awaitReactions(
    options?: ICollectorOptions<string, MessageReactionUpdated> & {
      errors?: string[];
    },
  ): Promise<
    import("@telegram.ts/collection").Collection<string, MessageReactionUpdated>
  >;
  /**
   * Collects only the buttons pressed under this message.
   * @param options - inline keyboard collector options
   * @example
   * ```ts
   * const collector = reaction.createMessageComponentCollector({ time: 60000 });
   * collector.on("collect", async (query) => {
   *   await query.send(`You pressed ${query.data}`);
   * });
   * ```
   */
  createMessageComponentCollector(
    options?: ICollectorOptions<string, CallbackQuery>,
  ): InlineKeyboardCollector;
  /**
   * Reply to the current message
   * @param text - Text of the message to be sent, 1-4096 characters after entities parsing
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await reaction.reply("<b>Hello!</b>", { parseMode: "HTML" });
   * ```
   */
  reply(
    text: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    Message & {
      content: string;
    }
  >;
  /**
   * Reply to the current message
   * @param richMessage - The message to be sent
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await reaction.replyRich({ markdown: "# Report\n\nAll tests passed." });
   * ```
   */
  replyRich(
    richMessage: InputRichMessage,
    options?: Omit<
      MethodParameters["sendRichMessage"],
      "richMessage" | "chatId"
    >,
  ): Promise<
    Message & {
      richMessage: RichMessage;
    }
  >;
  /**
   * Use this method to change the chosen reactions on a message. Service messages can't be reacted to. Automatically forwarded messages from a channel to its discussion group have the same available reactions as messages in the channel. In albums, bots must react to the first message.
   * @param reaction - A JSON-serialized list of reaction types to set on the message. Currently, as non-premium users, bots can set up to one reaction per message. A custom emoji reaction can be used if it is either already present on the message or explicitly allowed by chat administrators. Paid reactions can't be used by bots
   * @param isBig - Pass True to set the reaction with a big animation
   * @returns Returns True on success.
   * @example
   * ```ts
   * await reaction.react("👍");
   * ```
   */
  react(
    reaction:
      | string
      | import("@telegram.ts/types").ReactionType
      | import("@telegram.ts/types").ReactionType[]
      | ReactionType
      | ReactionType[],
    isBig?: boolean,
  ): Promise<true>;
  /**
   * Use this method to edit text, rich and game messages.
   * @param text - New text of the message, 1-4096 characters after entities parsing
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await reaction.edit("Done ✅");
   * ```
   */
  edit(
    text: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "text" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        content: string;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to edit rich message and game messages.
   * @param richMessage - New rich content of the message; required if text isn't specified
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await reaction.editRich({ markdown: "**Done** ✅" });
   * ```
   */
  editRich(
    richMessage: InputRichMessage,
    options?: Omit<
      MethodParameters["editMessageText"],
      "richMessage" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        content: string;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
    | (Message & {
        richMessage: RichMessage;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to edit captions of messages.
   * @param caption - New caption of the message, 0-1024 characters after entities parsing
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await reaction.editCaption("New caption");
   * ```
   */
  editCaption(
    caption?: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "caption" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        caption?: string;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to edit animation, audio, document, live photo, photo, or video messages, or to replace a text or a rich message with a media. If a message is part of a message album, then it can be edited only to an audio for audio albums, only to a document for document albums and to a photo, a live photo, or a video otherwise. When an inline message is edited, a new file can't be uploaded; use a previously uploaded file via its file_id or specify a URL.
   * @param media - An object for a new media content of the message
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await reaction.editMedia({ type: "photo", media: "https://example.com/new.jpg" });
   * ```
   */
  editMedia(
    media: MethodParameters["editMessageMedia"]["media"],
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        media: InputMedia;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "media" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to edit only the reply markup of messages.
   * @param replyMarkup - An object for an inline keyboard
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await reaction.editReplyMarkup(new InlineKeyboardBuilder().text("Done", "done"));
   * ```
   */
  editReplyMarkup(
    replyMarkup: InlineKeyboardMarkup,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "media" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to forward messages of any kind. Service messages and messages with protected content can't be forwarded.
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await reaction.forward(chatId);
   * ```
   */
  forward(
    chatId: number | string,
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        fromChatId: number | string;
        videoStartTimestamp?: number;
        disableNotification?: boolean;
        protectContent?: boolean;
        suggestedPostParameters?: SuggestedPostParameters;
        messageId: string | number;
      },
      "chatId" | "messageId" | "fromChatId"
    >,
  ): Promise<Message>;
  /**
   * Use this method to copy messages of any kind. Service messages, paid media messages, giveaway messages, giveaway winners messages, and invoice messages can't be copied. A quiz poll can be copied only if the value of the field correct_option_id is known to the bot. The method is analogous to the method forwardMessage, but the copied message doesn't have a link to the original message.
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param options - out parameters
   * @returns Returns the message id of the sent message on success.
   * @example
   * ```ts
   * await reaction.copy(chatId, { caption: "New caption" });
   * ```
   */
  copy(
    chatId: number | string,
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        fromChatId: number | string;
        videoStartTimestamp?: number;
        messageId: string | number;
        caption?: string;
        parseMode?: ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "chatId" | "messageId" | "fromChatId"
    >,
  ): Promise<number>;
  /**
   * Use this method to add a message to the list of pinned messages in a chat. In private chats and channel direct messages chats, all non-service messages can be pinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to pin messages in groups and channels respectively. Returns True on success.
   * @param options - options for pinned message
   * @returns Returns True on success.
   * @example
   * ```ts
   * await reaction.pin({ disableNotification: true });
   * ```
   */
  pin(options?: {
    /** Pass True if it is not necessary to send a notification to all chat members about the new pinned message. Notifications are always disabled in channels and private chats */
    disableNotification?: boolean;
    /** @deprecated Use `disableNotification`, it has the same meaning */
    notification?: boolean;
    /** Unique identifier of the business connection on behalf of which the message will be pinned */
    businessConnectionId?: string;
  }): Promise<true>;
  /**
   * Use this method to remove a message from the list of pinned messages in a chat. In private chats and channel direct messages chats, all messages can be unpinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to unpin messages in groups and channels respectively.
   * @param businessConnectionId - Unique identifier of the business connection on behalf of which the message will be unpinned
   * @returns Returns True on success.
   * @example
   * ```ts
   * await reaction.unpin();
   * ```
   */
  unpin(businessConnectionId?: string): Promise<true>;
  /**
   * Use this method to delete a message, including service messages, with the following limitations:
   * - A message can only be deleted if it was sent less than 48 hours ago.
   * - Service messages about a supergroup, channel, or forum topic creation can't be deleted.
   * - A dice message in a private chat can only be deleted if it was sent more than 24 hours ago.
   * - Bots can delete outgoing messages in private chats, groups, and supergroups.
   * - Bots can delete incoming messages in private chats.
   * - Bots granted can_post_messages permissions can delete outgoing messages in channels.
   * - If the bot is an administrator of a group, it can delete any message there.
   * - If the bot has can_delete_messages administrator right in a supergroup or a channel, it can delete any message there.
   * - If the bot has can_manage_direct_messages administrator right in a channel, it can delete any message in the corresponding direct messages chat.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await reaction.delete();
   * ```
   */
  delete(): Promise<true>;
  /**
   * Use this method to remove a reaction from a message in a group or a supergroup chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @param options - Options for deleting reaction
   * @returns Returns True on success.
   * @example
   * ```ts
   * await reaction.deleteReaction({ userId });
   * ```
   */
  deleteReaction(options?: {
    /** Identifier of the user whose reaction will be removed, if the reaction was added by a user. */
    userId?: number | string;
    /** Identifier of the chat whose reaction will be removed, if the reaction was added by a chat. */
    actorChatId?: number | string;
  }): Promise<true>;
  /** Use this method to remove up to 10000 recent reactions in a group or a supergroup chat added by a given user or chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @param options - Options for deleting reactions
   * @returns Returns True on success.
   * @example
   * ```ts
   * await reaction.deleteAllReactions({ userId });
   * ```
   */
  deleteAllReactions(options?: {
    /** Identifier of the user whose reaction will be removed, if the reaction was added by a user. */
    userId?: number | string;
    /** Identifier of the chat whose reaction will be removed, if the reaction was added by a chat. */
    actorChatId?: number | string;
  }): Promise<true>;
  /**
   * Use this method to edit a checklist on behalf of a connected business account.
   * @param businessConnectionId - Unique identifier of the business connection on behalf of which the message will be sent.
   * @param checklist - An object for the new checklist.
   * @param options - out parameters.
   * @returns On success, the edited Message is returned.
   * @example
   * ```ts
   * await reaction.editChecklist(businessConnectionId, {
   *   title: "Shopping",
   *   tasks: [{ id: 1, text: "Milk and bread" }],
   * });
   * ```
   */
  editChecklist(
    businessConnectionId: string,
    checklist: InputChecklist,
    options?: Omit<
      {
        businessConnectionId: string;
        chatId: number | string;
        messageId: number | string;
        checklist: InputChecklist;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "messageId" | "chatId" | "checklist" | "businessConnectionId"
    >,
  ): Promise<
    Message & {
      checklist: Checklist;
    }
  >;
  /**
   * Use this method to edit live location messages. A location can be edited until its live_period expires or editing is explicitly disabled by a call to stopMessageLiveLocation.
   * @param latitude - Latitude of new location
   * @param longitude - Longitude of new location
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned.
   * @example
   * ```ts
   * await reaction.editLiveLocation(50.4502, 30.5236);
   * ```
   */
  editLiveLocation(
    latitude: number,
    longitude: number,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        latitude: number;
        longitude: number;
        livePeriod?: number;
        horizontalAccuracy?: number;
        heading?: number;
        proximityAlertRadius?: number;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "chatId" | "messageId" | "latitude" | "longitude"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
        location: Location;
      })
  >;
  /**
   * Use this method to stop updating a live location message before live_period expires.
   * @param options - out parameters
   * @returns On success, if the message is not an inline message, the edited Message is returned, otherwise True is returned.
   * @example
   * ```ts
   * await reaction.stopLiveLocation();
   * ```
   */
  stopLiveLocation(
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
        location: Location;
      })
  >;
}

export declare class MessageOrigin extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the describes the origin of a message
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").MessageOrigin,
  );
  /** Date the message was sent originally in Unix time */
  createdUnixTime: number;
  /**
   * @param data - Data about the describes the origin of a message
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").MessageOrigin,
  ): import("@telegram.ts/types").MessageOrigin;
  /** Unique message identifier inside this chat. In specific instances (e.g., message containing a video sent to a big chat), the server might automatically schedule a message instead of sending it immediately. In such cases, this field will be 0 and the relevant message will be unusable until it is actually sent */
  id?: string;
  /** User that sent the message originally */
  senderUser?: User;
  /** Name of the user that sent the message originally */
  username?: string;
  /** Chat that sent the message originally */
  senderChat?: Chat;
  /** Channel chat to which the message was originally sent */
  chat?: Chat;
  /** Signature of the original post author */
  authorSignature?: string;

  /**
   * @example
   * ```ts
   * if (origin.isUser()) console.log(origin.senderUser.firstName);
   * ```
   */
  isUser(): this is this & {
    senderUser: User;
  };

  /**
   * @example
   * ```ts
   * if (origin.isHiddenUser()) console.log(origin.username);
   * ```
   */
  isHiddenUser(): this is this & {
    username: string;
  };

  /**
   * @example
   * ```ts
   * if (origin.isChat()) console.log(origin.senderChat.title);
   * ```
   */
  isChat(): this is this & {
    senderChat: Chat;
    authorSignature?: string;
  };

  /**
   * @example
   * ```ts
   * if (origin.isChennel()) console.log(origin.chat.title);
   * ```
   */
  isChennel(): this is this & {
    id: string;
    chat: Chat;
    authorSignature?: string;
  };
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const collector = origin.createMessageCollector({ time: 60000, max: 5 });
   * collector.on("collect", (answer) => console.log(answer.content));
   * collector.on("end", (collected, reason) => console.log(collected.size, reason));
   * ```
   */
  createMessageCollector(
    options?: ICollectorOptions<string, Message>,
  ): MessageCollector;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const [answers] = await origin.awaitMessage({ time: 30000 });
   * console.log(answers.first()?.content);
   * ```
   */
  awaitMessage(
    options?: ICollectorOptions<string, Message>,
  ): Promise<
    [import("@telegram.ts/collection").Collection<string, Message>, string]
  >;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const answers = await origin.awaitMessages({ time: 60000, max: 3 });
   * console.log(answers.size);
   * ```
   */
  awaitMessages(
    options?: ICollectorOptions<string, Message> & {
      errors?: string[];
    },
  ): Promise<import("@telegram.ts/collection").Collection<string, Message>>;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * // Add "message_reaction" to allowedUpdates to receive reactions
   * const collector = origin.createReactionCollector({ time: 60000 });
   * collector.on("collect", (reaction) => console.log(reaction.emojiSummary?.added));
   * ```
   */
  createReactionCollector(
    options?: ICollectorOptions<string, MessageReactionUpdated>,
  ): ReactionCollector;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * const [reactions] = await origin.awaitReaction({ time: 30000 });
   * console.log(reactions.size);
   * ```
   */
  awaitReaction(
    options?: ICollectorOptions<string, MessageReactionUpdated>,
  ): Promise<
    [
      import("@telegram.ts/collection").Collection<
        string,
        MessageReactionUpdated
      >,
      string,
    ]
  >;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * const reactions = await origin.awaitReactions({ time: 60000, max: 3 });
   * console.log(reactions.size);
   * ```
   */
  awaitReactions(
    options?: ICollectorOptions<string, MessageReactionUpdated> & {
      errors?: string[];
    },
  ): Promise<
    import("@telegram.ts/collection").Collection<string, MessageReactionUpdated>
  >;
  /**
   * Collects only the buttons pressed under this message.
   * @param options - inline keyboard collector options
   * @example
   * ```ts
   * const collector = origin.createMessageComponentCollector({ time: 60000 });
   * collector.on("collect", async (query) => {
   *   await query.send(`You pressed ${query.data}`);
   * });
   * ```
   */
  createMessageComponentCollector(
    options?: ICollectorOptions<string, CallbackQuery>,
  ): InlineKeyboardCollector;
  /**
   * Reply to the current message
   * @param text - Text of the message to be sent, 1-4096 characters after entities parsing
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await origin.reply("<b>Hello!</b>", { parseMode: "HTML" });
   * ```
   */
  reply(
    text: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    Message & {
      content: string;
    }
  >;
  /**
   * Reply to the current message
   * @param richMessage - The message to be sent
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await origin.replyRich({ markdown: "# Report\n\nAll tests passed." });
   * ```
   */
  replyRich(
    richMessage: InputRichMessage,
    options?: Omit<
      MethodParameters["sendRichMessage"],
      "richMessage" | "chatId"
    >,
  ): Promise<
    Message & {
      richMessage: RichMessage;
    }
  >;
  /**
   * Use this method to change the chosen reactions on a message. Service messages can't be reacted to. Automatically forwarded messages from a channel to its discussion group have the same available reactions as messages in the channel. In albums, bots must react to the first message.
   * @param reaction - A JSON-serialized list of reaction types to set on the message. Currently, as non-premium users, bots can set up to one reaction per message. A custom emoji reaction can be used if it is either already present on the message or explicitly allowed by chat administrators. Paid reactions can't be used by bots
   * @param isBig - Pass True to set the reaction with a big animation
   * @returns Returns True on success.
   * @example
   * ```ts
   * await origin.react("👍");
   * ```
   */
  react(
    reaction:
      | string
      | import("@telegram.ts/types").ReactionType
      | import("@telegram.ts/types").ReactionType[]
      | ReactionType
      | ReactionType[],
    isBig?: boolean,
  ): Promise<true>;
  /**
   * Use this method to edit text, rich and game messages.
   * @param text - New text of the message, 1-4096 characters after entities parsing
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await origin.edit("Done ✅");
   * ```
   */
  edit(
    text: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "text" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        content: string;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to edit rich message and game messages.
   * @param richMessage - New rich content of the message; required if text isn't specified
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await origin.editRich({ markdown: "**Done** ✅" });
   * ```
   */
  editRich(
    richMessage: InputRichMessage,
    options?: Omit<
      MethodParameters["editMessageText"],
      "richMessage" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        content: string;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
    | (Message & {
        richMessage: RichMessage;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to edit captions of messages.
   * @param caption - New caption of the message, 0-1024 characters after entities parsing
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await origin.editCaption("New caption");
   * ```
   */
  editCaption(
    caption?: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "caption" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        caption?: string;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   *Use this method to edit animation, audio, document, live photo, photo, or video messages, or to replace a text or a rich message with a media. If a message is part of a message album, then it can be edited only to an audio for audio albums, only to a document for document albums and to a photo, a live photo, or a video otherwise. When an inline message is edited, a new file can't be uploaded; use a previously uploaded file via its file_id or specify a URL.
   * @param media - An object for a new media content of the message
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await origin.editMedia({ type: "photo", media: "https://example.com/new.jpg" });
   * ```
   */
  editMedia(
    media: MethodParameters["editMessageMedia"]["media"],
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        media: InputMedia;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "media" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to edit only the reply markup of messages.
   * @param replyMarkup - An object for an inline keyboard
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await origin.editReplyMarkup(new InlineKeyboardBuilder().text("Done", "done"));
   * ```
   */
  editReplyMarkup(
    replyMarkup: InlineKeyboardMarkup,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "media" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to forward messages of any kind. Service messages and messages with protected content can't be forwarded.
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await origin.forward(chatId);
   * ```
   */
  forward(
    chatId: number | string,
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        fromChatId: number | string;
        videoStartTimestamp?: number;
        disableNotification?: boolean;
        protectContent?: boolean;
        suggestedPostParameters?: SuggestedPostParameters;
        messageId: string | number;
      },
      "chatId" | "messageId" | "fromChatId"
    >,
  ): Promise<Message>;
  /**
   * Use this method to copy messages of any kind. Service messages, paid media messages, giveaway messages, giveaway winners messages, and invoice messages can't be copied. A quiz poll can be copied only if the value of the field correct_option_id is known to the bot. The method is analogous to the method forwardMessage, but the copied message doesn't have a link to the original message.
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param options - out parameters
   * @returns Returns the message id of the sent message on success.
   * @example
   * ```ts
   * await origin.copy(chatId, { caption: "New caption" });
   * ```
   */
  copy(
    chatId: number | string,
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        fromChatId: number | string;
        videoStartTimestamp?: number;
        messageId: string | number;
        caption?: string;
        parseMode?: ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "chatId" | "messageId" | "fromChatId"
    >,
  ): Promise<number>;
  /**
   * Use this method to add a message to the list of pinned messages in a chat. In private chats and channel direct messages chats, all non-service messages can be pinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to pin messages in groups and channels respectively. Returns True on success.
   * @param options - options for pinned message
   * @returns Returns True on success.
   * @example
   * ```ts
   * await origin.pin({ disableNotification: true });
   * ```
   */
  pin(options?: {
    /** Pass True if it is not necessary to send a notification to all chat members about the new pinned message. Notifications are always disabled in channels and private chats */
    disableNotification?: boolean;
    /** @deprecated Use `disableNotification`, it has the same meaning */
    notification?: boolean;
    /** Unique identifier of the business connection on behalf of which the message will be pinned */
    businessConnectionId?: string;
  }): Promise<true>;
  /**
   * Use this method to remove a message from the list of pinned messages in a chat. In private chats and channel direct messages chats, all messages can be unpinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to unpin messages in groups and channels respectively.
   * @param businessConnectionId - Unique identifier of the business connection on behalf of which the message will be unpinned
   * @returns Returns True on success.
   * @example
   * ```ts
   * await origin.unpin();
   * ```
   */
  unpin(businessConnectionId?: string): Promise<true>;
  /**
   * Use this method to delete a message, including service messages, with the following limitations:
   * - A message can only be deleted if it was sent less than 48 hours ago.
   * - Service messages about a supergroup, channel, or forum topic creation can't be deleted.
   * - A dice message in a private chat can only be deleted if it was sent more than 24 hours ago.
   * - Bots can delete outgoing messages in private chats, groups, and supergroups.
   * - Bots can delete incoming messages in private chats.
   * - Bots granted can_post_messages permissions can delete outgoing messages in channels.
   * - If the bot is an administrator of a group, it can delete any message there.
   * - If the bot has can_delete_messages administrator right in a supergroup or a channel, it can delete any message there.
   * - If the bot has can_manage_direct_messages administrator right in a channel, it can delete any message in the corresponding direct messages chat.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await origin.delete();
   * ```
   */
  delete(): Promise<true>;
  /**
   * Use this method to remove a reaction from a message in a group or a supergroup chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @param options - Options for deleting reaction
   * @returns Returns True on success.
   * @example
   * ```ts
   * await origin.deleteReaction({ userId });
   * ```
   */
  deleteReaction(options?: {
    /** Identifier of the user whose reaction will be removed, if the reaction was added by a user. */
    userId?: number | string;
    /** Identifier of the chat whose reaction will be removed, if the reaction was added by a chat. */
    actorChatId?: number | string;
  }): Promise<true>;
  /** Use this method to remove up to 10000 recent reactions in a group or a supergroup chat added by a given user or chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @param options - Options for deleting reactions
   * @returns Returns True on success.
   * @example
   * ```ts
   * await origin.deleteAllReactions({ userId });
   * ```
   */
  deleteAllReactions(options?: {
    /** Identifier of the user whose reaction will be removed, if the reaction was added by a user. */
    userId?: number | string;
    /** Identifier of the chat whose reaction will be removed, if the reaction was added by a chat. */
    actorChatId?: number | string;
  }): Promise<true>;
  /**
   * Use this method to edit a checklist on behalf of a connected business account.
   * @param businessConnectionId - Unique identifier of the business connection on behalf of which the message will be sent.
   * @param checklist - An object for the new checklist.
   * @param options - out parameters.
   * @returns On success, the edited Message is returned.
   * @example
   * ```ts
   * await origin.editChecklist(businessConnectionId, {
   *   title: "Shopping",
   *   tasks: [{ id: 1, text: "Milk and bread" }],
   * });
   * ```
   */
  editChecklist(
    businessConnectionId: string,
    checklist: InputChecklist,
    options?: Omit<
      {
        businessConnectionId: string;
        chatId: number | string;
        messageId: number | string;
        checklist: InputChecklist;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "messageId" | "chatId" | "checklist" | "businessConnectionId"
    >,
  ): Promise<
    Message & {
      checklist: Checklist;
    }
  >;
  /**
   * Use this method to approve a suggested post in a direct messages chat. The bot must have the 'can_post_messages' administrator right in the corresponding channel chat.
   * @param sendDate - Point in time (Unix timestamp) when the post is expected to be published; omit if the date has already been specified when the suggested post was created. If specified, then the date must be not more than 2678400 seconds (30 days) in the future.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await origin.approveSuggestedPost();
   * ```
   */
  approveSuggestedPost(sendDate?: number): Promise<true>;
  /**
   * Use this method to decline a suggested post in a direct messages chat. The bot must have the 'can_manage_direct_messages' administrator right in the corresponding channel chat.
   * @param comment - Comment for the creator of the suggested post; 0-128 characters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await origin.declineSuggestedPost("Please add a picture");
   * ```
   */
  declineSuggestedPost(comment?: string): Promise<true>;
  /**
   * Use this method to edit live location messages. A location can be edited until its live_period expires or editing is explicitly disabled by a call to stopMessageLiveLocation.
   * @param latitude - Latitude of new location
   * @param longitude - Longitude of new location
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned.
   * @example
   * ```ts
   * await origin.editLiveLocation(50.4502, 30.5236);
   * ```
   */
  editLiveLocation(
    latitude: number,
    longitude: number,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        latitude: number;
        longitude: number;
        livePeriod?: number;
        horizontalAccuracy?: number;
        heading?: number;
        proximityAlertRadius?: number;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "chatId" | "messageId" | "latitude" | "longitude"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
        location: Location;
      })
  >;
  /**
   * Use this method to stop updating a live location message before live_period expires.
   * @param options - out parameters
   * @returns On success, if the message is not an inline message, the edited Message is returned, otherwise True is returned.
   * @example
   * ```ts
   * await origin.stopLiveLocation();
   * ```
   */
  stopLiveLocation(
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
        location: Location;
      })
  >;
  /** Return the timestamp message was sent originally, in milliseconds */
  get createdTimestamp(): number;
  /** Date the message was sent originally */
  get createdAt(): Date;
}

export declare class LinkPreviewOptions {
  /** @param data - Data about the options used for link preview generation */
  constructor(data: import("@telegram.ts/types").LinkPreviewOptions);
  /** True, if the link preview is disabled */
  disabled?: boolean;
  /** URL to use for the link preview. If empty, then the first URL found in the message text will be used */
  url?: string;
  /** True, if the media in the link preview is suppposed to be shrunk; ignored if the URL isn't explicitly specified or media size change isn't supported for the preview */
  smallMedia?: boolean;
  /** True, if the media in the link preview is suppposed to be enlarged; ignored if the URL isn't explicitly specified or media size change isn't supported for the preview */
  largeMedia?: boolean;
  /** True, if the link preview must be shown above the message text; otherwise, the link preview will be shown below the message text */
  aboveText?: boolean;
}

export declare class LivePhoto extends InputFile {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a live photo.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").PhotoSize,
  );
  /** Available sizes of the corresponding static photo */
  photo?: Photo[];
  /** Video width as defined by the sender */
  width: number;
  /** Video height as defined by the sender */
  height: number;
  /** Duration of the video in seconds as defined by the sender */
  duration: number;
  /** MIME type of the file as defined by the sender */
  mimeType?: string;
}

export class PollMedia extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains information about a optional fields can be present in any given object
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").PollMedia,
  );
  /** Media is an animation, information about the animation */
  animation?: Animation;
  /** Media is an audio file, information about the file; currently, can't be received in a poll option */
  audio?: Audio;
  /** Media is a general file, information about the file; currently, can't be received in a poll option */
  document?: Document;
  /** URL of the link */
  link?: string;
  /** Media is a live photo, information about the live photo */
  livePhoto?: LivePhoto;
  /** Media is a shared location, information about the location */
  location?: Location;
  /** Media is a photo, available sizes of the photo */
  photo?: Photo[];
  /** Media is a sticker, information about the sticker; currently, for poll options only */
  sticker?: Sticker;
  /** Media is a venue, information about the venue */
  venue?: Venue;
  /** Media is a video, information about the video */
  video?: Video;
}

export declare class Animation extends InputFile {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents an animation file (GIF or H.264/MPEG-4 AVC video without sound)
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Animation,
  );
  /** Video width as defined by sender */
  width: number;
  /** Video height as defined by sender */
  height: number;
  /** Duration of the video in seconds as defined by sender */
  duration: number;
  /** Original animation filename as defined by sender */
  name?: string;
  /** Animation thumbnail as defined by sender */
  thumbnail?: Photo;
  /** MIME type of the file as defined by sender */
  mimeType?: string;
}

export declare class Audio extends InputFile {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents an audio file to be treated as music by the Telegram clients
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Audio,
  );
  /** Duration of the audio in seconds as defined by sender */
  duration: number;
  /** Performer of the audio as defined by sender or by audio tags */
  performer?: string;
  /** Title of the audio as defined by sender or by audio tags */
  title?: string;
  /** Original filename as defined by sender */
  name?: string;
  /** Thumbnail of the album cover to which the music file belongs */
  thumbnail?: Photo;
  /** MIME type of the file as defined by sender */
  mimeType?: string;
}

export declare class Document extends InputFile {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a general file (as opposed to photos, voice messages and audio files)
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Document,
  );
  /** Original filename as defined by sender */
  name?: string;
  /** Document thumbnail as defined by sender */
  thumbnail?: Photo;
  /** MIME type of the file as defined by sender */
  mimeType?: string;
}

export declare class Sticker extends InputFile {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a sticker
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Sticker,
  );
  /** Type of the sticker, currently one of “regular”, “mask”, “custom_emoji”. The type of the sticker is independent from its format, which is determined by the fields is_animated and is_video. */
  type: "regular" | "custom_emoji" | "mask";
  /** Sticker width */
  width: number;
  /** Sticker height */
  height: number;
  /** True, if the sticker is animated */
  animated: boolean;
  /** True, if the sticker is a video sticker */
  video: boolean;
  /** Sticker thumbnail in the .WEBP or .JPG format */
  thumbnail?: Photo;
  /** Emoji associated with the sticker */
  emoji?: string;
  /** Name of the sticker set to which the sticker belongs */
  setName?: string;
  /** For premium regular stickers, premium animation for the sticker */
  animation?: InputFile;
  /** For mask stickers, the position where the mask should be placed */
  mask?: import("@telegram.ts/types").MaskPosition;
  /** For custom emoji stickers, unique identifier of the custom emoji */
  emojiId?: string;
  /**
   * Moves the sticker to a specific position in its set. The set must be created by the bot.
   * @param position - New sticker position in the set, zero-based
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sticker.setPosition(0);
   * ```
   */
  setPosition(position: number): Promise<true>;
  /**
   * Changes the list of emoji assigned to a regular or custom emoji sticker and updates `emoji`.
   * @param emojiList - A list of 1-20 emoji associated with the sticker
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sticker.setEmojiList(["😺", "🐱"]);
   * ```
   */
  setEmojiList(emojiList: string[]): Promise<true>;
  /**
   * Changes search keywords assigned to a regular or custom emoji sticker. Without keywords they are removed.
   * @param keywords - A list of 0-20 search keywords for the sticker
   * @returns Returns True on success.
   */
  setKeywords(keywords?: string[]): Promise<true>;
  /**
   * Changes the mask position of a mask sticker. Without a position it is removed.
   * @param maskPosition - The position where the mask should be placed on faces
   * @returns Returns True on success.
   */
  setMaskPosition(
    maskPosition?: import("@telegram.ts/types").MaskPosition,
  ): Promise<true>;
  /**
   * Deletes the sticker from its set. The set must be created by the bot.
   * @returns Returns True on success.
   */
  delete(): Promise<true>;
}

export declare class Story extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a story
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Story,
  );
  /** Unique identifier for the story in the chat */
  id: number;
  /** Chat that posted the story */
  chat: Chat;
  /**
   * Edits a story previously posted by the bot on behalf of a managed business account. Requires the can_manage_stories business bot right.
   * @param content - Content of the story.
   * @param businessConnectionId - Unique identifier of the business connection.
   * @param options - out parameters.
   * @returns Returns Story on success.
   */
  edit(
    content: import("@telegram.ts/types").InputStoryContent,
    businessConnectionId: string,
    options?: Omit<
      MethodParameters["editStory"],
      "businessConnectionId" | "storyId" | "content"
    >,
  ): Promise<Story>;
  /**
   * Deletes a story previously posted by the bot on behalf of a managed business account. Requires the can_manage_stories business bot right.
   * @param businessConnectionId - Unique identifier of the business connection.
   * @returns Returns True on success.
   */
  delete(businessConnectionId: string): Promise<true>;
  /**
   * Reposts the story on behalf of a business account. The story must have been posted (or reposted) by the bot on another business account managed by the same bot. Requires the can_manage_stories business bot right for both business accounts.
   * @param businessConnectionId - Unique identifier of the business connection that will repost the story.
   * @param activePeriod - Period after which the story is moved to the archive, in seconds; must be one of 6 * 3600, 12 * 3600, 86400, or 2 * 86400.
   * @param options - out parameters.
   * @returns Returns the reposted Story on success.
   * @example
   * ```ts
   * const story = await connectionA.postStory(content, 86400);
   * await story.repost(connectionB.id, 86400, { postToChatPage: true });
   * ```
   */
  repost(
    businessConnectionId: string,
    activePeriod: number,
    options?: Omit<
      MethodParameters["repostStory"],
      "businessConnectionId" | "fromChatId" | "fromStoryId" | "activePeriod"
    >,
  ): Promise<Story>;
}

export declare class Video extends InputFile {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a video file
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Video,
  );
  /** Video width as defined by sender */
  width: number;
  /** Video height as defined by sender */
  height: number;
  /** Duration of the video in seconds as defined by sender */
  duration: number;
  /** Available sizes of the cover of the video in the message */
  cover?: Photo[];
  /** Timestamp in seconds from which the video will play in the message */
  startedTimestamp?: number;
  /** Original filename as defined by sender */
  name?: string;
  /** Video thumbnail */
  thumbnail?: Photo;
  /** MIME type of the file as defined by sender */
  mimeType?: string;
  /** List of available qualities of the video */
  qualities?: Collection<string, VideoQuality>;
  /** Date the video was sent. Timestamp in seconds from which the video will play in the message */
  get createdAt(): Date | null;
}

export declare class VideoQuality extends InputFile {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents video file of a specific quality
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").VideoQuality,
  );
  /** Photo width */
  width: number;
  /** Photo height */
  height: number;
  /** Codec that was used to encode the video, for example, “h264”, “h265”, or “av01” */
  codec: string;
}

export declare class VideoNote extends InputFile {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a video message (available in Telegram apps as of v.4.0)
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").VideoNote,
  );
  /** Video width and height (diameter of the video message) as defined by sender */
  length: number;
  /** Duration of the video in seconds as defined by sender */
  duration: number;
  /** Video thumbnail */
  thumbnail?: Photo;
}

export declare class Voice extends InputFile {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a voice note
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Voice,
  );
  /** Duration of the audio in seconds as defined by sender */
  duration: number;
  /** MIME type of the file as defined by sender */
  mimeType?: string;
}

export declare class Contact {
  /** @param data - Data about the represents a phone contact */
  constructor(data: import("@telegram.ts/types").Contact);
  /** Contact's phone number */
  phoneNumber: string;
  /** Contact's first name */
  firstName: string;
  /** Contact's last name */
  lastName?: string;
  /** Contact's user identifier in Telegram */
  userId?: string;
  /** Additional data about the contact in the form of a vCard */
  vcard?: string;
}

export declare class Dice {
  /** @param data - Data about the represents an animated emoji that displays a random value */
  constructor(data: import("@telegram.ts/types").Dice);
  /** Emoji on which the dice throw animation is based */
  emoji: string;
  /** Value of the dice, 1-6 for "🎲", "🎯" and "🎳" base emoji, 1-5 for "🏀" and "⚽" base emoji, 1-64 for "🎰" base Emoji */
  value: number;
}

export declare class GameHighScore extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents one row of the high scores table for a game
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").GameHighScore,
  );
  /** Position in high score table for the game */
  position: number;
  /** Score */
  score: number;
  /** User */
  user: User;
}

export declare class Game extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a game. Use BotFather to create and edit games, their short names will act as unique identifiers
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Game,
  );
  /** Title of the game */
  title: string;
  /** Description of the game */
  description: string;
  /** Photo that will be displayed in the game message in chats */
  photo: Photo[];
  /** Brief description of the game or high scores included in the game message. Can be automatically edited to include current high scores for the game when the bot calls setGameScore, or manually edited using editMessageText. 0-4096 characters */
  text: string;
  /** Special entities that appear in text, such as usernames, URLs, bot commands, etc */
  entities: MessageEntities;
  /** Animation that will be displayed in the game message in chats. Upload via BotFather */
  animation: Animation;
  /**
   * Use this method to set the score of the specified user in a game message. On success, if the message is not an inline message, the Message is returned, otherwise True is returned.
   * @param userId - User identifier
   * @param score - New score, must be non-negative
   * @param options - out parameters
   * @returns On success, if the message is not an inline message, the Message is returned, otherwise True is returned. Returns an error, if the new score is not greater than the user's current score in the chat and force is False.
   * @example
   * ```ts
   * await game.setScore(userId, 100, { chatId, messageId });
   * ```
   */
  setScore(
    userId: string | number,
    score: number,
    options?: Omit<
      {
        userId: string | number;
        score: number;
        force?: boolean;
        disableEditMessage?: boolean;
        chatId?: string | number;
        messageId?: string | number;
        inlineMessageId?: string;
      },
      "userId" | "score"
    >,
  ): Promise<
    | boolean
    | (Message & {
        game: Game;
        editedTimestamp: number;
      })
  >;
  /**
   * Use this method to get data for high score tables. Will return the score of the specified user and several of their neighbors in a game.
   * @param userId - Target user id
   * @param options - out parameters
   * @returns  Returns an Array of GameHighScore objects.
   * This method will currently return scores for the target user, plus two of their closest neighbors on each side. Will also return the top three users if the user and their neighbors are not among them. Please note that this behavior is subject to change.
   * @example
   * ```ts
   * const scores = await game.fetchHighScores(userId, { chatId, messageId });
   * ```
   */
  fetchHighScores(
    userId: string | number,
    options?: Omit<
      {
        userId: string | number;
        chatId?: string | number;
        messageId?: string | number;
        inlineMessageId?: string;
      },
      "userId"
    >,
  ): Promise<GameHighScore[]>;
}

export declare class Gift extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the gift that can be sent by the bot.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Gift,
  );
  /** Unique identifier of the gift */
  id: string;
  /** Information about the chat that published the gift */
  publisherChat?: Chat;
  /** The sticker that represents the gift */
  sticker: Sticker;
  /** Background of the gift */
  backgroundColor?: {
    /** Center color of the background in RGB format */
    center: number;
    /** Edge color of the background in RGB format */
    edge: number;
    /** Text color of the background in RGB format */
    text: number;
  };
  /** True, if the gift can only be purchased by Telegram Premium subscribers */
  isPremium?: true;
  /** True, if the gift can be used (after being upgraded) to customize a user's appearance */
  hasColors?: true;
  /** The number of Telegram Stars that must be paid to send the sticker */
  startCount: number;
  /** The number of Telegram Stars that must be paid to upgrade the gift to a unique one */
  upgradeStarCount?: number;
  /** The total number of different unique gifts that can be obtained by upgrading the gift */
  uniqueGiftVariantCount?: number;
  /** The total number of gifts of this type that can be sent by all users; for limited gifts only */
  totalCount?: number;
  /** The number of remaining gifts of this type that can be sent by all users; for limited gifts only */
  remainingCount?: number;
  /** The total number of gifts of this type that can be sent by the bot; for limited gifts only */
  personalTotalCount?: number;
  /** The number of remaining gifts of this type that can be sent by the bot; for limited gifts only */
  personalRemainingCount?: number;

  /** Sends a gift to the given user. The gift can't be converted to Telegram Stars by the user.
   * @param userId - Unique identifier of the target user that will receive the gift.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await gift.send(userId, { text: "Thank you!" });
   * ```
   */
  send(
    userId: string | number,
    options?: Omit<MethodParameters["sendGift"], "giftId" | "userId">,
  ): Promise<true>;
  /**
   * Checks if this gift is equal to another gift.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of Gift and are equal based on key properties, otherwise false.
   * @example
   * ```ts
   * console.log(gift.equals(otherGift));
   * ```
   */
  equals(other: Gift): boolean;
}

export class GiftInfo extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the message about a regular gift that was sent or received.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").GiftInfo,
  );
  /** Information about the regular gift */
  gift: Gift;
  /** Unique identifier of the gift for the bot; for gifts received on behalf of business accounts only */
  ownedGiftId?: string;
  /** True, if the gift's upgrade was purchased after the gift was sent */
  isUpgradeSeparate?: true;
  /** Unique number reserved for this gift when upgraded. See the number field in UniqueGift */
  uniqueGiftNumber?: number;
  /** Text of the message that was added to the gift */
  content?: string;
  /** Special entities that appear in the text */
  entities?: MessageEntities;
  /** True, if the sender and gift text are shown only to the gift receiver; otherwise, everyone will be able to see them */
  isPrivate?: true;
  /** True, if the gift can be upgraded to a unique gift; for gifts received on behalf of business accounts only */
  beUpgraded?: true;
  /** Number of Telegram Stars that can be claimed by the receiver instead of the gift; omitted if the gift cannot be converted to Telegram Stars */
  convertStarCount?: number;
  /** Number of Telegram Stars that were paid by the sender for the ability to upgrade the gift */
  prepaidUpgradeStarCount?: number;
}

export declare class Gifts {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the list of gifts.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Gifts,
  );
  /** The list of gifts */
  gifts: Collection<string, Gift>;
  /**
   * Checks if this gifts is equal to another gifts.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of Gifts and are equal based on key properties, otherwise false.
   * @example
   * ```ts
   * console.log(gifts.equals(await client.getAvailableGifts()));
   * ```
   */
  equals(other: Gifts): boolean;
  /**
   * Makes the class iterable, returning each `Gift` object.
   * @example
   * ```ts
   * for (const gift of gifts) console.log(gift.id, gift.startCount);
   * ```
   */
  [Symbol.iterator](): IterableIterator<Gift>;
}

export class OwnedGiftRegular extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the regular gift owned by a user or a chat.
   * @param businessConnectionId - Identifier of the business connection the gift was fetched with
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").OwnedGiftRegular,
    businessConnectionId?: string,
  );
  /** Identifier of the business connection the gift was fetched with; needed to manage the gift */
  businessConnectionId?: string;
  /** Type of the gift, always “regular” */
  type: "regular";
  /** Information about the regular gift */
  gift: Gift;
  /** Unique identifier of the gift for the bot; for gifts received on behalf of business accounts only */
  ownedGiftId?: string;
  /** Sender of the gift if it is a known user */
  senderUser: User;
  /** Date the gift was sent in Unix time */
  senderUnixTime: number;
  /** Unique number reserved for this gift when upgraded. See the number field in UniqueGift */
  uniqueGiftNumber?: number;
  /** Text of the message that was added to the gift */
  content?: string;
  /** Special entities that appear in the text */
  entities?: MessageEntities;
  /** True, if the sender and gift text are shown only to the gift receiver; otherwise, everyone will be able to see them */
  isPrivate?: true;
  /** True, if the gift is displayed on the account's profile page; for gifts received on behalf of business accounts only */
  isSaved?: true;
  /** True, if the gift can be upgraded to a unique gift; for gifts received on behalf of business accounts only */
  beUpgraded?: true;
  /** True, if the gift's upgrade was purchased after the gift was sent */
  isUpgradeSeparate?: true;
  /** True, if the gift was refunded and isn't available anymore */
  wasRefunded?: true;
  /** Number of Telegram Stars that can be claimed by the receiver instead of the gift; omitted if the gift cannot be converted to Telegram Stars */
  convertStarCount?: number;
  /** Number of Telegram Stars that were paid by the sender for the ability to upgrade the gift */
  prepaidUpgradeStarCount?: number;
  /** Return the timestamp message was sent, in milliseconds */
  get senderTimestamp(): number;
  /** Date the message was sent. It is always a positive number, representing a valid date */
  get senderAt(): Date;
  /**
   * Converts the gift to Telegram Stars. Requires the can_convert_gifts_to_stars business bot right.
   * Rejects with `GIFT_NOT_MANAGEABLE` unless the gift was fetched with `getBusinessAccountGifts`.
   * @returns Returns True on success.
   * @example
   * ```ts
   * const { gifts } = await client.getBusinessAccountGifts({ businessConnectionId });
   * for (const gift of gifts ?? []) {
   *   if (gift.type === "regular" && gift.convertStarCount) await gift.convertToStars();
   * }
   * ```
   */
  convertToStars(): Promise<true>;
  /**
   * Upgrades the gift to a unique gift. Requires the can_transfer_and_upgrade_gifts business bot right, and the can_transfer_stars right if the upgrade is paid.
   * Rejects with `GIFT_NOT_MANAGEABLE` unless the gift was fetched with `getBusinessAccountGifts`.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await gift.upgrade({ keepOriginalDetails: true, starCount: 0 });
   * ```
   */
  upgrade(
    options?: Omit<
      MethodParameters["upgradeGift"],
      "businessConnectionId" | "ownedGiftId"
    >,
  ): Promise<true>;
  /**
   * Deletes the gift without receiving Telegram Stars for it. Requires the can_convert_gifts_to_stars business bot right. Only gifts that aren't limited and weren't refunded can be deleted.
   * Rejects with `GIFT_NOT_MANAGEABLE` unless the gift was fetched with `getBusinessAccountGifts`.
   * @returns Returns True on success.
   */
  delete(): Promise<true>;
}

export class OwnedGifts extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the list of gifts received and owned by a user or a chat.
   * @param businessConnectionId - Identifier of the business connection the gifts were fetched with
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").OwnedGifts,
    businessConnectionId?: string,
  );
  /** The total number of gifts owned by the user or the chat */
  totalCount: number;
  /** The list of gifts */
  gifts?: (OwnedGiftUnique | OwnedGiftRegular)[];
  /** Offset for the next request. If empty, then there are no more results */
  nextOffset?: string;
}

export class OwnedGiftUnique extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the unique gift received and owned by a user or a chat.
   * @param businessConnectionId - Identifier of the business connection the gift was fetched with
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").OwnedGiftUnique,
    businessConnectionId?: string,
  );
  /** Identifier of the business connection the gift was fetched with; needed to manage the gift */
  businessConnectionId?: string;
  /** Type of the gift, always “unique” */
  type: "unique";
  /** Information about the unique gift */
  gift: UniqueGift;
  /** Unique identifier of the gift for the bot; for gifts received on behalf of business accounts only */
  ownedGiftId?: string;
  /** Sender of the gift if it is a known user */
  senderUser: User;
  /** Date the gift was sent in Unix time */
  senderUnixTime: number;
  /** True, if the gift is displayed on the account's profile page; for gifts received on behalf of business accounts only */
  isSaved?: true;
  /** True, if the gift can be transferred to another owner; for gifts received on behalf of business accounts only */
  beTransferred?: true;
  /** Number of Telegram Stars that must be paid to transfer the gift; omitted if the bot cannot transfer the gift */
  transferStarCount?: number;
  /** Point in time (Unix timestamp) when the gift can be transferred. If it is in the past, then the gift can be transferred now */
  nextTransferUnixTime?: number;
  /** Return the timestamp gift can be transferred. If it is in the past, then the gift can be transferred now */
  get nextTransferTimestamp(): number | null;
  /** Date the gift can be transferred. If it is in the past, then the gift can be transferred now */
  get nextTransferAt(): null | Date;
  /** Return the timestamp message was sent, in milliseconds */
  get senderTimestamp(): number;
  /** Date the message was sent. It is always a positive number, representing a valid date */
  get senderAt(): Date;
  /**
   * Transfers the gift to another user. Requires the can_transfer_and_upgrade_gifts business bot right, and the can_transfer_stars right if the transfer is paid.
   * Rejects with `GIFT_NOT_MANAGEABLE` unless the gift was fetched with `getBusinessAccountGifts`.
   * @param newOwnerChatId - Unique identifier of the chat which will own the gift. The chat must be active in the last 24 hours.
   * @param starCount - The amount of Telegram Stars that will be paid for the transfer from the business account balance, see `transferStarCount`
   * @returns Returns True on success.
   * @example
   * ```ts
   * await gift.transfer(chatId, gift.transferStarCount ?? 0);
   * ```
   */
  transfer(newOwnerChatId: number, starCount: number): Promise<true>;
}

export class UniqueGift extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about unique gift that was upgraded from a regular gift.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").UniqueGift,
  );
  /** Identifier of the regular gift from which the gift was upgraded */
  id: string;
  /** Human-readable name of the regular gift from which this unique gift was upgraded */
  baseName: string;
  /** Unique name of the gift. This name can be used in https://t.me/nft/... links and story areas */
  name: string;
  /** Information about the chat that published the gift */
  publisherChat?: Chat;
  /** True, if the original regular gift was exclusively purchaseable by Telegram Premium subscribers */
  isPremium?: true;
  /** True, if the gift is assigned from the TON blockchain and can't be resold or transferred in Telegram */
  isAuthorBlockchain?: true;
  /** Unique number of the upgraded gift among gifts upgraded from the same regular gift */
  number: number;
  /** Model of the gift */
  model: {
    /** Name of the model */
    name: string;
    /** The sticker that represents the unique gift */
    sticker: Sticker;
    /** The number of unique gifts that receive this model for every 1000 gift upgrades. Always 0 for crafted gifts */
    rarityPerMille: number;
    /** Rarity of the model if it is a crafted model. Currently, can be “uncommon”, “rare”, “epic”, or “legendary” */
    rarity?: "uncommon" | "rare" | "epic" | "legendary";
  };
  /** Symbol of the gift */
  symbol: {
    /** Name of the model */
    name: string;
    /** The sticker that represents the unique gift */
    sticker: Sticker;
    /** The number of unique gifts that receive this model for every 1000 gift upgrades. Always 0 for crafted gifts */
    rarityPerMille: number;
  };
  /** Backdrop of the gift */
  backdrop: {
    /** Name of the backdrop */
    name: string;
    /** Colors of the backdrop */
    colors: {
      /** The color in the center of the backdrop in RGB format */
      center: number;
      /** The color on the edges of the backdrop in RGB format */
      edge: number;
      /** The color to be applied to the symbol in RGB format */
      symbol: number;
      /** The color for the text on the backdrop in RGB format */
      text: number;
    };
    /** The number of unique gifts that receive this model for every 1000 gift upgrades. Always 0 for crafted gifts */
    rarityPerMille: number;
  };
  /** The color scheme that can be used by the gift's owner for the chat's name, replies to messages and link previews */
  colors?: {
    /** Custom emoji identifier of the unique gift's model */
    modelCustomEmojiId: string;
    /** Custom emoji identifier of the unique gift's symbol */
    symbolCustomEmojiId: string;
    /** Light theme colors */
    lightTheme: {
      /** Main color used in light theme; RGB format */
      mainColor: number;
      /** List of 1-3 additional colors used in light theme; RGB format */
      otherColors: number[];
    };
    /** Dark theme colors */
    darkTheme: {
      /** Main color used in dark theme; RGB format */
      mainColor: number;
      /** List of 1-3 additional colors used in dark theme; RGB format */
      otherColors: number[];
    };
  };
  /** True, if the gift was used to craft another gift and isn't available anymore */
  isBurned?: true;

  /**
   * Checks if this unique gift is equal to another unique gift.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of UniqueGift and are equal based on key properties, otherwise false.
   * @example
   * ```ts
   * console.log(uniqueGift.equals(otherUniqueGift));
   * ```
   */
  equals(other: UniqueGift): boolean;
}

export class UniqueGiftInfo extends Base {
  /**
   * @param client - The client that instantiated this
   * @param {import("@telegram.ts/types").UniqueGiftInfo} data - Data about the message about a unique gift that was sent or received.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").UniqueGiftInfo,
  );
  /** Information about the gift */
  gift: UniqueGift;
  /** Origin of the gift. Currently, either “upgrade” for gifts upgraded from regular gifts, “transfer” for gifts transferred from other users or channels, “resale” for gifts bought from other users, “gifted_upgrade” for upgrades purchased after the gift was sent, or “offer” for gifts bought or sold through gift purchase offers */
  origin: "upgrade" | "transfer" | "resale" | "gifted_upgrade" | "offer";
  /** Text of the message that was added to the gift  */
  content?: string;
  /** Special entities that appear in the text */
  entities?: MessageEntities;
  /** Unique identifier of the received gift for the bot; only present for gifts received on behalf of business accounts */
  ownedGiftId?: string;
  /** Number of Telegram Stars that must be paid to transfer the gift; omitted if the bot cannot transfer the gift */
  transferStarCount?: number;
  /** For gifts bought from other users, the currency in which the payment for the gift was done. Currently, one of “XTR” for Telegram Stars or “TON” for TON grams. */
  lastResaleCurrency?: "XTR" | "TON";
  /** For gifts bought from other users, the price paid for the gift in either Telegram Stars or nanograms */
  lastResaleAmount?: number;
  /**  Point in time (Unix timestamp) when the gift can be transferred. If it is in the past, then the gift can be transferred now */
  nextTransferUnixTime?: number;
  /** True, if the sender and gift text are shown only to the gift receiver; otherwise, everyone will be able to see them */
  isPrivate: boolean;
  /** Return the timestamp gift can be transferred. If it is in the past, then the gift can be transferred now */
  get nextTransferTimestamp(): number | null;
  /** Date the gift can be transferred. If it is in the past, then the gift can be transferred now */
  get nextTransferAt(): null | Date;
}

export declare class Giveaway extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a message about a scheduled giveaway
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Giveaway,
  );
  /** The list of chats which the user must join to participate in the giveaway */
  chats: Collection<string, Chat>;
  /** Point in time (Unix timestamp) when winners of the giveaway will be selected */
  selectedUnixTime: number;
  /** The number of users which are supposed to be selected as winners of the giveaway */
  winnerCount: number;
  /** True, if only users who join the chats after the giveaway started should be eligible to win */
  onlyNewMembers?: true;
  /** True, if the list of giveaway winners will be visible to everyone */
  publicWinners?: true;
  /** Description of additional giveaway prize */
  description?: string;
  /** A list of two-letter ISO 3166-1 alpha-2 country codes indicating the countries from which eligible users for the giveaway must come. If empty, then all users can participate in the giveaway. Users with a phone number that was bought on Fragment can always participate in giveaways */
  countryCodes?: string[];
  /** The number of Telegram Stars to be split between giveaway winners; for Telegram Star giveaways only */
  starCount?: number;
  /** The number of months the Telegram Premium subscription won from the giveaway will be active for; for Telegram Premium giveaways only */
  subscriptionMonthCount?: number;
  /** Return the timestamp winners of the giveaway will be selected, in milliseconds */
  get selectedTimestamp(): number;
  /** Point in time when winners of the giveaway will be selected */
  get selectedAt(): Date;
  /**
   * Checks if this giveaway is equal to another giveaway.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of Giveaway and are equal based on key properties, otherwise false.
   * @example
   * ```ts
   * console.log(giveaway.equals(otherGiveaway));
   * ```
   */
  equals(other: Giveaway): boolean;
}

export declare class GiveawayWinners extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a message about the completion of a giveaway with public winners
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").GiveawayWinners,
  );
  /** The chat that created the giveaway */
  chat: Chat;
  /** Identifier of the messsage with the giveaway in the chat */
  messageId: string;
  /** Point in time (Unix timestamp) when winners of the giveaway were selected */
  selectionUnixTime: number;
  /** Total number of winners in the giveaway */
  count: number;
  /** List of up to 100 winners of the giveaway */
  winners: Collection<string, User>;
  /**
   * @param data - Data about the represents a message about the completion of a giveaway with public winners
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").GiveawayWinners,
  ): import("@telegram.ts/types").GiveawayWinners;
  /** The number of other chats the user had to join in order to be eligible for the giveaway */
  addChatCount?: number;
  /** The number of Telegram Stars to be split between giveaway winners; for Telegram Star giveaways only */
  starCount?: number;
  /** The number of Telegram Stars to be split between giveaway winners; for Telegram Star giveaways only */
  subscriptionMonthCount?: number;
  /** Number of undistributed prizes */
  unclaimedPrizeCount?: number;
  /** True, if only users who had joined the chats after the giveaway started were eligible to win */
  onlyNewMembers?: boolean;
  /** True, if the giveaway was canceled because the payment for it was refunded */
  refunded?: true;
  /** Description of additional giveaway prize */
  description?: string;
  /** Return the timestamp winners of the giveaway were selected, in milliseconds */
  get selectionTimestamp(): number;
  /** Point in time when winners of the giveaway were selected */
  get selectionAt(): Date;
  /**
   * Checks if this giveaway winners object is equal to another giveaway winners object.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of GiveawayWinners and are equal based on key properties, otherwise false.
   * @example
   * ```ts
   * console.log(winners.equals(otherWinners));
   * ```
   */
  equals(other: GiveawayWinners): boolean;
  /**
   * Makes the class iterable, returning each `User` object.
   * @example
   * ```ts
   * for (const user of winners) console.log(user.firstName);
   * ```
   */
  [Symbol.iterator](): IterableIterator<User>;
}

export declare class AffiliateInfo {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the affiliate that received a commission via this transaction.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").AffiliateInfo,
  );
  /** The bot or the user that received an affiliate commission if it was received by a bot or a user */
  user?: User;
  /** The chat that received an affiliate commission if it was received by a chat */
  chat?: Chat;
  /** The number of Telegram Stars received by the affiliate for each 1000 Telegram Stars received by the bot from referred users */
  commissionRate: number;
  /** Integer amount of Telegram Stars received by the affiliate from the transaction, rounded to 0; can be negative for refunds */
  amount: number;
  /** The number of 1/1000000000 shares of Telegram Stars received by the affiliate; can be negative for refunds */
  nanostarAmount?: number;
}

export declare class Invoice extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains basic information about an invoice
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Invoice,
  );
  /** Product name */
  title: string;
  /** Product description */
  description: string;
  /** Unique bot deep-linking parameter that can be used to generate this invoice */
  startParameter: string;
  /** Three-letter ISO 4217 currency code, or “XTR” for payments in Telegram Stars */
  currency: string;
  /** Total price in the smallest units of the currency (integer, not float/double). For example, for a price of US$ 1.45 pass amount = 145. See the exp parameter in currencies.json, it shows the number of digits past the decimal point for each currency (2 for the majority of currencies). */
  totalAmount: number;
  /**
   * Use this method to create a link for an invoice.
   * @param payload - Bot-defined invoice payload, 1-128 bytes. This will not be displayed to the user, use for your internal processes
   * @param prices - Price breakdown, a list of components (e.g. product price, tax, discount, delivery cost, delivery tax, bonus, etc.)
   * @param options - out parameters
   * @returns Returns the created invoice link as String on success.
   * @example
   * ```ts
   * const link = await invoice.create("coffee", [{ label: "Coffee", amount: 10 }]);
   * ```
   */
  create(
    payload: string,
    prices: LabeledPrice[],
    options?: Omit<
      {
        title: string;
        description: string;
        payload: string;
        providerToken?: string;
        currency: string;
        prices: LabeledPrice[];
        maxTipAmount?: number;
        suggestedTipAmounts?: number[];
        providerData?: string;
        photoUrl?: string;
        photoSize?: number;
        photoWidth?: number;
        photoHeight?: number;
        needName?: boolean;
        needPhoneNumber?: boolean;
        needEmail?: boolean;
        needShippingAddress?: boolean;
        sendPhoneNumberToProvider?: boolean;
        sendEmailToProvider?: boolean;
        isFlexible?: boolean;
      },
      | "currency"
      | "description"
      | "title"
      | "payload"
      | "prices"
      | "maxTipAmount"
    >,
  ): Promise<string>;
}

export declare class PaidMedia extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the describes paid media
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").PaidMedia,
  );
  /**
   * @param data - Data about the describes paid media
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").PaidMedia,
  ): import("@telegram.ts/types").PaidMedia;
  /** Media width as defined by the sender */
  width?: number;
  /** Media height as defined by the sender */
  height?: number;
  /** Duration of the media in seconds as defined by the sender */
  duration?: number;
  /** The photo */
  photo?: Photo[];
  /** The video */
  video?: Video;
  /** The live photo */
  livePhoto?: LivePhoto;

  /**
   * @example
   * ```ts
   * if (paidMedia.isPreview()) console.log(paidMedia.width, paidMedia.height);
   * ```
   */
  isPreview(): this is this & {
    video?: undefined;
    photo?: undefined;
    livePhoto?: undefined;
  };

  /**
   * @example
   * ```ts
   * if (paidMedia.isPhoto()) console.log(paidMedia.photo.length);
   * ```
   */
  isPhoto(): this is this & {
    photo: Photo[];
  };

  /**
   * @example
   * ```ts
   * if (paidMedia.isVideo()) console.log(paidMedia.video.duration);
   * ```
   */
  isVideo(): this is this & {
    video: Video;
  };

  /**
   * @example
   * ```ts
   * if (paidMedia.isLivePhoto()) console.log(paidMedia.livePhoto.duration);
   * ```
   */
  isLivePhoto(): this is this & {
    livePhoto: LivePhoto;
  };
}

export declare class PaidMediaInfo {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the describes the paid media added to a message
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").PaidMediaInfo,
  );
  /** The number of Telegram Stars that must be paid to buy access to the media */
  starCount: number;
  /** Information about the paid media */
  media: ReadonlyCollection<number, PaidMedia>;
  /**
   * Makes the class iterable, returning each `PaidMedia` object.
   * @example
   * ```ts
   * for (const media of paidMediaInfo) console.log(media.isVideo());
   * ```
   */
  [Symbol.iterator](): IterableIterator<PaidMedia>;
}

export declare class Poll extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains information about a poll
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Poll,
  );
  /** Unique poll identifier */
  id: string;
  /** Poll question, 1-300 characters */
  question: string;
  /** Total number of users that voted in the poll */
  totalVoterCount: number;
  /** True, if the poll is closed */
  closed: boolean;
  /** True, if the poll is anonymous */
  anonymous: boolean;
  /** Poll type, currently can be “regular” or “quiz” */
  type: "quiz" | "regular";
  /** True, if the poll allows multiple answers */
  allowAnswers: boolean;
  /** True, if the poll allows to change the chosen answer options */
  allowsRevoting: boolean;
  /** True if voting is limited to users who have been members of the chat where the poll was originally sent for more than 24 hours */
  isOnlyMembers: boolean;

  /**
   * @param data - Data about the contains information about a poll
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").Poll,
  ): import("@telegram.ts/types").Poll;
  /** Special entities that appear in the question. Currently, only custom emoji entities are allowed in poll questions */
  questionEntities?: MessageEntities;
  /** List of poll options */
  options?: {
    /** Option text, 1-100 characters */
    text: string;
    /** Media added to the poll option */
    media?: PollMedia;
    /** Special entities that appear in the option text. Currently, only custom emoji entities are allowed in poll option texts */
    entities: MessageEntities;
    /** Number of users that voted for this option */
    voterCount: number;
  }[];
  /** Array of 0-based identifiers of the correct answer options. Available only for polls in quiz mode which are closed or were sent (not forwarded) by the bot or to the private chat with the bot. */
  correctOptionIds?: number[];
  /** Description of the poll; for polls inside the Message object only */
  description?: string;
  /** Special entities like usernames, URLs, bot commands, etc. that appear in the description */
  descriptionEntities?: MessageEntity[];
  /** A list of two-letter ISO 3166-1 alpha-2 country codes indicating the countries from which users can vote in the poll. The country code “FT” is used for users with anonymous numbers. If omitted, then users from any country can participate in the poll. */
  countryCodes?: string[];
  /** Media added to the poll description; for polls inside the Message object only */
  media?: PollMedia;
  /** Text that is shown when a user chooses an incorrect answer or taps on the lamp icon in a quiz-style poll, 0-200 characters */
  explanation?: string;
  /** Special entities like usernames, URLs, bot commands, etc. that appear in the explanation */
  explanationEntities?: MessageEntities;
  /** Media added to the quiz explanation */
  explanationMedia?: PollMedia;
  /** Amount of time in seconds the poll will be active after creation */
  openPeriod?: number;
  /** Point in time (Unix timestamp) when the poll will be automatically closed */
  closeUnixTime?: number;

  /** Return the timestamp poll will be automatically closed, in milliseconds */
  get closeTimestamp(): number | null;
  /** Point in time when the poll will be automatically closed */
  get closedAt(): Date | null;
  /**
   * Use this method to stop a poll which was sent by the bot. ONLY BOT POLL
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username).
   * @param messageId -Identifier of the original message with the poll.
   * @param options - options for stopping poll
   * @return On success, the stopped Poll is returned
   * @example
   * ```ts
   * await poll.close(chatId, messageId);
   * ```
   */
  close(
    chatId: number | string,
    messageId: number | string,
    options?: {
      /** Unique identifier of the business connection on behalf of which the message to be edited was sent. */
      businessConnectionId?: string;
      /** An object for a new message inline keyboard. */
      replyMarkup?: InlineKeyboardMarkup;
    },
  ): Promise<Omit<Poll, "close">>;
}

export declare class Venue extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a venue
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Venue,
  );
  /** Venue location. Can't be a live location */
  location: Location;
  /** Name of the venue */
  title: string;
  /** Address of the venue */
  address: string;
  /** Foursquare identifier of the venue */
  foursquareId?: string;
  /** Foursquare type of the venue. (For example, “arts_entertainment/default”, “arts_entertainment/aquarium” or “food/icecream”.) */
  foursquareType?: string;
  /** Google Places identifier of the venue */
  googlePlaceId?: string;
  /** Google Places type of the venue. (See supported types.) */
  googlePlaceType?: string;
}

export declare class ExternalReplyInfo extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains information about a message that is being replied to, which may come from another chat or forum topic
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ExternalReplyInfo,
  );
  /** Origin of the message replied to by the given message */
  origin: MessageOrigin;
  /**
   * @param data - Data about the contains information about a message that is being replied to, which may come from another chat or forum topic
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").ExternalReplyInfo,
  ): import("@telegram.ts/types").ExternalReplyInfo;
  /** Chat the original message belongs to. Available only if the chat is a supergroup or a channel */
  chat?: Chat;
  /** Unique message identifier inside the original chat. Available only if the original chat is a supergroup or a channel */
  messageId?: string;
  /** Options used for link preview generation for the original message, if it is a text message */
  linkPreviewOpts?: LinkPreviewOptions;
  /** Message is an animation, information about the animation */
  animation?: Animation;
  /** Message is an audio file, information about the file */
  audio?: Audio;
  /** Message is a general file, information about the file */
  document?: Document;
  /** Message is a live photo, information about the live photo */
  livePhoto?: LivePhoto;
  /** Message is a photo, available sizes of the photo */
  photo?: Photo[];
  /** Message is a sticker, information about the sticker */
  sticker?: Sticker;
  /** Message is a forwarded story */
  story?: Story;
  /** Message is a video, information about the video */
  video?: Video;
  /** Message is a video note, information about the video message */
  videoNote?: VideoNote;
  /** Message is a voice message, information about the file */
  voice?: Voice;
  /** Message is an HTML widget, information about the widget */
  widget?: Widget;
  /** True, if the message media is covered by a spoiler animation */
  mediaSpoiler?: true;
  /** Message is a shared contact, information about the contact */
  contact?: Contact;
  /** Message is a dice with random value */
  dice?: Dice;
  /** Message is a game, information about the game. */
  game?: Game;
  /** Message is a scheduled giveaway, information about the giveaway */
  giveaway?: Giveaway;
  /** A giveaway with public winners was completed */
  giveawayWinners?: GiveawayWinners;
  /** Message is an invoice for a payment, information about the invoice. */
  invoice?: Invoice;
  /** Message is a shared location, information about the location */
  location?: Location;
  /** Message contains paid media; information about the paid media */
  paidMedia?: PaidMediaInfo;
  /** Message is a native poll, information about the poll */
  poll?: Poll;
  /** Message is a checklist */
  checklist?: Checklist;
  /** Message is a venue, information about the venue */
  venue?: Venue;
}

export declare class TextQuote {
  /**
   * @param client - The client that instantiated this.
   * @param data - Data about the contains information about the quoted part of a message that is replied to by the given message
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").TextQuote,
  );
  /** Text of the quoted part of a message that is replied to by the given message; may be empty if the quote was chosen from a rich message */
  text: string;
  /** Special entities that appear in the quote. Currently, only bold, italic, underline, strikethrough, spoiler, custom_emoji, and date_time entities are kept in quotes. */
  entities?: MessageEntities;
  /** Rich text of the quote if it was chosen from a rich message. May contain only plain text, RichTextBold, RichTextItalic, RichTextUnderline, RichTextStrikethrough, RichTextSpoiler, RichTextSubscript, RichTextSuperscript, RichTextDateTime, RichTextCustomEmoji, RichTextMathematicalExpression, and arrays of them. */
  richTexts?: import("@telegram.ts/types").RichText[];
  /** Approximate quote position in the original message in UTF-16 code units as specified by the sender. For quotes from rich messages, it is the position in the text formed by joining plain texts of all quotable texts of the message, separated by line feeds. */
  position: number;
  /** True, if the quote was chosen manually by the message sender. Otherwise, the quote was added automatically by the server. */
  manual?: true;
}

export declare class Forum extends Base {
  /**
   * @param client - The client that instantiated this
   * @param threadId - Unique identifier of a message thread or forum topic to which the message belongs; for supergroups and private chats only
   * @param chatId - Unique identifier for this chat
   */
  constructor(
    client: TelegramClient | BaseClient,
    threadId: number | string,
    chatId: number | string,
  );
  /** Unique identifier of a message thread or forum topic to which the message belongs; for supergroups and private chats only */
  threadId: string;
  /** Unique identifier for this chat */
  chatId: string;
  /**
   * Use this method to edit name and icon of a topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have can_manage_topics administrator rights, unless it is the creator of the topic.
   * @param options - Options for edited forum topic.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await forum.edit({ name: "Help" });
   * ```
   */
  edit(options?: {
    /** New topic name, 0-128 characters. If not specified or empty, the current name of the topic will be kept */
    name?: string;
    /** New unique identifier of the custom emoji shown as the topic icon. Use getForumTopicIconStickers to get all allowed custom emoji identifiers. Pass an empty string to remove the icon. If not specified, the current icon will be kept */
    customEmojiId?: string;
  }): Promise<true>;
  /**
   * Use this method to close an open topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights, unless it is the creator of the topic.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await forum.close();
   * ```
   */
  close(): Promise<true>;
  /**
   * Use this method to reopen a closed topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights, unless it is the creator of the topic.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await forum.reopen();
   * ```
   */
  reopen(): Promise<true>;
  /**
   * Use this method to delete a forum topic along with all its messages in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_delete_messages administrator rights.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await forum.delete();
   * ```
   */
  delete(): Promise<true>;
  /**
   * Use this method to clear the list of pinned messages in a chat. In private chats and channel direct messages chats, no additional rights are required to unpin all pinned messages. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to unpin all pinned messages in groups and channels respectively.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await forum.unpinAllMessages();
   * ```
   */
  unpinAllMessages(): Promise<true>;
}

export declare class OrderInfo {
  /** @param data - Data about the represents information about an order */
  constructor(data: import("@telegram.ts/types").OrderInfo);
  /** User name */
  name?: string;
  /** User's phone number */
  phoneNumber?: string;
  /** User email */
  email?: string;
  /** This object represents a shipping address */
  shippingAddress?: {
    /** Two-letter ISO 3166-1 alpha-2 country code */
    countryCode: string;
    /** State, if applicable */
    state: string;
    /** City */
    city: string;
    /** First line for the address */
    streetLine1: string;
    /** Second line for the address */
    streetLine2: string;
    /** Address post code */
    postCode: string;
  };
}

export declare class SuccessfulPayment extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains basic information about a successful payment. Note that if the buyer initiates a chargeback with the relevant payment provider following this transaction, the funds may be debited from your balance. This is outside of Telegram's control.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").SuccessfulPayment,
  );
  /** Three-letter ISO 4217 currency code, or “XTR” for payments in Telegram Stars */
  currency: string;
  /** Total price in the smallest units of the currency (integer, not float/double). For example, for a price of US$ 1.45 pass amount = 145. See the exp parameter in currencies.json, it shows the number of digits past the decimal point for each currency (2 for the majority of currencies). */
  totalAmount: number;
  /** Bot specified invoice payload */
  payload: string;
  /** Expiration date of the subscription, in Unix time; for recurring payments only */
  subscriptionExpirationUnixTime?: number;
  /** True, if the payment is a recurring payment for a subscription */
  isRecurring: boolean;
  /** True, if the payment is the first payment for a subscription */
  isFirstRecurring: boolean;
  /** Identifier of the shipping option chosen by the user */
  shippingId?: string;
  /** Order information provided by the user */
  orderInfo?: OrderInfo;
  /** Telegram payment identifier */
  telegramPaymentId: string;
  /** Provider payment identifier */
  providedPaymentId: string;
  /** Return the timestamp subscription, in milliseconds */
  get subscriptionExpirationTimestamp(): null | number;
  /** Expiration date of the subscription */
  get subscriptionExpirationAt(): null | Date;
  /**
   * Refunds a successful payment in Telegram Stars.
   * @param userId - Identifier of the user whose payment will be refunded
   * @returns Returns True on success.
   * @example
   * ```ts
   * await payment.refundStarPayment(userId);
   * ```
   */
  refundStarPayment(userId: string | number): Promise<true>;
  /** Allows the bot to cancel or re-enable extension of a subscription paid in Telegram Stars.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await payment.editStarSubscription({ userId, isCanceled: true });
   * ```
   */
  editStarSubscription(options: {
    /** Identifier of the user whose subscription will be edited. */
    userId: number | string;
    /** Pass True to cancel extension of the user subscription; the subscription must be active up to the end of the current subscription period. Pass False to allow the user to re-enable a subscription that was previously canceled by the bot. */
    isCanceled: boolean;
  }): Promise<true>;
}

export declare class RefundedPayment extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains basic information about a refunded payment
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RefundedPayment,
  );
  /** Three-letter ISO 4217 currency code, or “XTR” for payments in Telegram Stars. Currently, always “XTR” */
  currency: string;
  /** Total refunded price in the smallest units of the currency (integer, not float/double). For example, for a price of US$ 1.45, total_amount = 145. See the exp parameter in currencies.json, it shows the number of digits past the decimal point for each currency (2 for the majority of currencies). */
  totalAmount: number;
  /** Bot-specified invoice payload */
  invoicePayload: string;
  /** Telegram payment identifier */
  telegramChargeId: string;
  /** Provider payment identifier */
  providerChargeId?: string;
  /**
   * Refunds a successful payment in Telegram Stars.
   * @param userId - Identifier of the user whose payment will be refunded
   * @returns Returns True on success.
   * @example
   * ```ts
   * await refundedPayment.refundStarPayment(userId);
   * ```
   */
  refundStarPayment(userId: string | number): Promise<true>;
}

export declare class SharedUser extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains information about a user that was shared with the bot using a KeyboardButtonRequestUser button
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").SharedUser,
  );
  /** Identifier of the shared user. The bot may not have access to the user and could be unable to use this identifier, unless the user is already known to the bot by some other means. */
  userId: string;
  /**
   * @param data - Data about the contains information about a user that was shared with the bot using a KeyboardButtonRequestUser button
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").SharedUser,
  ): import("@telegram.ts/types").SharedUser;
  /** First name of the user, if the name was requested by the bot */
  firstName?: string;
  /** Last name of the user, if the name was requested by the bot */
  lastName?: string;
  /** Username of the user, if the username was requested by the bot */
  username?: string;
  /** Available sizes of the chat photo, if the photo was requested by the bot */
  photo?: Photo[];
  /**
   * Fetches this user
   * @param options - options for fetch user
   * @example
   * ```ts
   * const fresh = await sharedUser.fetch();
   * const full = await sharedUser.fetch({ fullInfo: true });
   * console.log(full.bio);
   * ```
   */
  fetch(
    options?: Omit<IFetchOptions, "cache" | "fullInfo"> & { fullInfo?: false },
  ): Promise<User>;
  /**
   * Fetches this user
   * @param options - options for fetch user
   */
  fetch(
    options?: Omit<IFetchOptions, "cache" | "fullInfo"> & { fullInfo: true },
  ): Promise<ChatFullInfo>;
  /**
   * Fetches this user
   * @param options - options for fetch user
   */
  fetch(options?: Omit<IFetchOptions, "cache">): Promise<User | ChatFullInfo>;
  /**
   * Use this method to send text messages.
   * @param text - Text of the message to be sent, 1-4096 characters after entities parsing and media group options
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedUser.send("Your order is ready!");
   * ```
   */
  send(
    text: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    Message & {
      content: string;
    }
  >;
  send(
    text: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        media: ReadonlyArray<
          | InputMediaAudio
          | InputMediaDocument
          | InputMediaLivePhoto
          | InputMediaPhoto
          | InputMediaVideo
        >;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
      },
      "chatId"
    >,
  ): Promise<
    Array<
      | (Message & {
          audio: Audio;
        })
      | (Message & {
          document: Document;
        })
      | (Message & {
          photo: Photo;
        })
      | (Message & {
          livePhoto: LivePhoto;
        })
      | (Message & {
          video: Video;
        })
    >
  >;
  send(
    text:
      | string
      | Omit<
          {
            businessConnectionId?: string;
            chatId: number | string;
            messageThreadId?: string | number;
            directMessagesTopicId?: number;
            media: ReadonlyArray<
              | InputMediaAudio
              | InputMediaDocument
              | InputMediaLivePhoto
              | InputMediaPhoto
              | InputMediaVideo
            >;
            disableNotification?: boolean;
            protectContent?: boolean;
            messageEffectId?: string;
            suggestedPostParameters?: SuggestedPostParameters;
            replyParameters?: ReplyParameters;
          },
          "chatId"
        >,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    | (Message & {
        content: string;
      })
    | Array<
        | (Message & {
            audio: Audio;
          })
        | (Message & {
            document: Document;
          })
        | (Message & {
            photo: Photo;
          })
        | (Message & {
            livePhoto: LivePhoto;
          })
        | (Message & {
            video: Video;
          })
      >
  >;
  /**
   * Send to the current message
   * @param richMessage - The message to be sent
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedUser.sendRich({ markdown: "# Order\n\nIt is **ready**." });
   * ```
   */
  sendRich(
    richMessage: InputRichMessage,
    options?: Omit<
      MethodParameters["sendRichMessage"],
      "richMessage" | "chatId"
    >,
  ): Promise<
    Message & {
      richMessage: RichMessage;
    }
  >;
  /**
   * Sends a gift to the given user or channel chat. The gift can't be converted to Telegram Stars by the receive.
   * @param giftId - Identifier of the gift.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedUser.sendGift(giftId, { text: "Thank you!" });
   * ```
   */
  sendGift(
    giftId: string,
    options?: Omit<MethodParameters["sendGift"], "giftId" | "userId">,
  ): Promise<true>;
  /**
   * Gifts a Telegram Premium subscription to the given user.
   * @param monthCount - Number of months the Telegram Premium subscription will be active for the user; must be one of 3, 6, or 12.
   * @param starCount - Number of Telegram Stars to pay for the Telegram Premium subscription; must be 1000 for 3 months, 1500 for 6 months, and 2500 for 12 months.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedUser.giftPremiumSubscription(3, 1000, { text: "Enjoy!" });
   * ```
   */
  giftPremiumSubscription(
    monthCount: 3 | 6 | 12,
    starCount: 1000 | 1500 | 2500,
    options?: Omit<
      MethodParameters["giftPremiumSubscription"],
      "monthCount" | "starCount" | "userId"
    >,
  ): Promise<true>;
  /**
   * Stores a message that can be sent by a user of a Mini App.
   * @param result - An object describing the message to be sent.
   * @param options - out parameters.
   * @returns Returns a PreparedInlineMessage object.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.text("Join us!");
   * const prepared = await sharedUser.saveInlineMessage(
   *   InlineQueryResultBuilder.article("1", "Invitation", content),
   *   { allowUserChats: true },
   * );
   * ```
   */
  saveInlineMessage(
    result: InlineQueryResult,
    options?: Omit<
      MethodParameters["savePreparedInlineMessage"],
      "userId" | "result"
    >,
  ): Promise<PreparedInlineMessage>;
  /**
   * Stores a keyboard button that can be used by a user within a Mini App.
   * @param button - An object describing the button to be saved. The button must be of the type request_users, request_chat, or request_managed_bot.
   * @returns Returns a unique identifier of the keyboard button.
   * @example
   * ```ts
   * const id = await sharedUser.saveKeyboardButton(KeyboardBuilder.requestManagedBot("Create a bot", 1));
   * ```
   */
  saveKeyboardButton(
    button: MethodParameters["savePreparedKeyboardButton"]["button"],
  ): Promise<string>;
  /**
   * Allows the bot to cancel or re-enable extension of a subscription paid in Telegram Stars.
   * @param telegramPaymentChargeId - Telegram payment identifier for the subscription.
   * @param isCanceled - Pass True to cancel extension of the user subscription; the subscription must be active up to the end of the current subscription period. Pass False to allow the user to re-enable a subscription that was previously canceled by the bot.
   * @returns Returns True on success.
   * @example
   * ```ts
   * // Cancel the renewal of the subscription
   * await sharedUser.setStarSubscription(paymentId, true);
   * ```
   */
  setStarSubscription(
    telegramPaymentChargeId: string,
    isCanceled: boolean,
  ): Promise<true>;
  /**
   * Refunds a successful payment in Telegram Stars.
   * @param telegramPaymentId - Telegram payment identifier
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedUser.refundStarPayment(paymentId);
   * ```
   */
  refundStarPayment(telegramPaymentId: string): Promise<true>;
  /**
   * Informs a user that some of the Telegram Passport elements they provided contains errors. The user will not be able to re-submit their Passport to you until the errors are fixed (the contents of the field for which you returned the error must change).
   * @param errors - An array describing the errors
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedUser.setPassportErrors([
   *   {
   *     source: "data",
   *     type: "passport",
   *     field_name: "document_no",
   *     data_hash: dataHash,
   *     message: "The passport has expired",
   *   },
   * ]);
   * ```
   */
  setPassportErrors(errors: readonly PassportElementError[]): Promise<true>;
  /**
   * Use this method to get a list of profile pictures for a user.
   * @param offset - Sequential number of the first photo to be returned. By default, all photos are returned
   * @param limit - Limits the number of photos to be retrieved. Values between 1-100 are accepted. Defaults to 100
   * @returns Returns a UserProfilePhotos object.
   * @example
   * ```ts
   * const photos = await sharedUser.fetchProfilePhotos(0, 5);
   * ```
   */
  fetchProfilePhotos(
    offset?: number,
    limit?: number,
  ): Promise<UserProfilePhotos>;
  /**
   * Use this method to get a list of profile audios for a user.
   * @param offset - Sequential number of the first audio to be returned. By default, all audios are returned
   * @param limit - Limits the number of audios to be retrieved. Values between 1-100 are accepted. Defaults to 100
   * @returns Returns a UserProfileAudios object.
   * @example
   * ```ts
   * const audios = await sharedUser.fetchProfileAudios(0, 5);
   * for (const audio of audios) console.log(audio.performer, audio.name);
   * ```
   */
  fetchProfileAudios(
    offset?: number,
    limit?: number,
  ): Promise<UserProfileAudios>;
  /**
   *  Use this method to get the last messages from the personal chat (i.e., the chat currently added to their profile) of a given user.
   * @param limit - The maximum number of messages to return; 1-20
   * @returns On success, an Array of Message objects is returned.
   * @example
   * ```ts
   * const messages = await sharedUser.fetchPersonalChatMessages(5);
   * ```
   */
  fetchPersonalChatMessages(limit?: number): Promise<Message[]>;
  /**
   * Use this method to get the list of boosts added to a chat by a user. Requires administrator rights in the chat.
   * @param chatId - Unique identifier for the chat or username of the channel (bot, supergroup or channel in the format @username).
   * @returns Returns a UserChatBoosts object.
   * @example
   * ```ts
   * const boosts = await sharedUser.fetchChatBoosts(chatId);
   * ```
   */
  fetchChatBoosts(chatId: number | string): Promise<UserChatBoosts>;
  /**
   * Returns the gifts owned and hosted by a user.
   * @param options - out parameters.
   * @returns Returns OwnedGifts on success.
   * @example
   * ```ts
   * const gifts = await sharedUser.fetchUserGifts({ sortByPrice: true });
   * ```
   */
  fetchUserGifts(
    options?: Omit<MethodParameters["getUserGifts"], "userId">,
  ): Promise<OwnedGifts>;
  /**
   * Changes the emoji status for a given user that previously allowed the bot to manage their emoji status via the Mini App method requestEmojiStatusAccess.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedUser.setEmojiStatus({ emojiStatusCustomEmojiId: customEmojiId });
   * ```
   */
  setEmojiStatus(options?: {
    /** Custom emoji identifier of the emoji status to set. Pass an empty string to remove the status. */
    emojiStatusCustomEmojiId?: string;
    /** Expiration date of the emoji status, if any */
    emojiStatusExpirationDate?: number;
  }): Promise<true>;
  /**
   * Verifies a user on behalf of the organization which is represented by the bot.
   * @param description - Custom description for the verification; 0-70 characters. Must be empty if the organization isn't allowed to provide a custom verification description.
   * @param options - Options for parsing entities in the custom description. Only “text_link” entities are supported.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedUser.verify("Official support");
   * ```
   */
  verify(
    description?: string,
    options?: Omit<
      MethodParameters["verifyUser"],
      "userId" | "customDescription"
    >,
  ): Promise<true>;
  /**
   * Removes verification from a user who is currently verified on behalf of the organization represented by the bot.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedUser.removeVerification();
   * ```
   */
  removeVerification(): Promise<true>;
  /**
   * Checks if this user is equal to another user.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of User and are equal based on key properties, otherwise false.
   * @example
   * ```ts
   * if (sharedUser.equals(otherSharedUser)) console.log("The same user");
   * ```
   */
  equals(other: SharedUser): boolean;
}

export class StarAmount {
  /** @param data - Data about the describes an amount of Telegram Stars. */
  constructor(data: import("@telegram.ts/types").StarAmount);
  /** Integer amount of Telegram Stars, rounded to 0; can be negative */
  amount: number;
  /** The number of 1/1000000000 shares of Telegram Stars; from -999999999 to 999999999; can be negative if and only if amount is non-positive */
  nanostarAmount?: number;
}

export declare class UsersShared {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains information about the user whose identifier was shared with the bot using a KeyboardButtonRequestUsers button
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").UsersShared,
  );
  /** Identifier of the request */
  requestId: number;
  /** Information about users shared with the bot. */
  users: Collection<string, SharedUser>;
  /**
   * Makes the class iterable, returning each `SharedUser` object.
   * @example
   * ```ts
   * for (const user of usersShared) console.log(user.firstName);
   * ```
   */
  [Symbol.iterator](): IterableIterator<SharedUser>;
}

export declare class ChatShared extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains information about a chat that was shared with the bot using a KeyboardButtonRequestChat button
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChatShared,
  );
  /** Identifier of the shared chat. The bot may not have access to the chat and could be unable to use this identifier, unless the chat is already known to the bot by some other means. */
  id: number;
  /** Identifier of the request */
  requestId: number;
  /** Title of the chat, if the title was requested by the bot. */
  title?: string;
  /** Username of the chat, if the username was requested by the bot and available. */
  username?: string;
  /** Available sizes of the chat photo, if the photo was requested by the bot */
  photo?: Photo[];
  /**
   * @example
   * ```ts
   * const me = await sharedChat.me();
   * console.log(me.status);
   * ```
   */
  me(): Promise<ChatMember>;
  /**
   * Fetches this chat
   * @param options - options for fetch chat
   * @example
   * ```ts
   * const fresh = await sharedChat.fetch();
   * const full = await sharedChat.fetch({ fullInfo: true });
   * ```
   */
  fetch(
    options?: Omit<IFetchOptions, "cache" | "fullInfo"> & { fullInfo?: false },
  ): Promise<Chat>;
  /**
   * Fetches this chat
   * @param options - options for fetch chat
   */
  fetch(
    options?: Omit<IFetchOptions, "cache" | "fullInfo"> & { fullInfo: true },
  ): Promise<ChatFullInfo>;
  /**
   * Fetches this chat
   * @param options - options for fetch chat
   */
  fetch(options?: Omit<IFetchOptions, "cache">): Promise<Chat | ChatFullInfo>;
  /**
   * Retrieves the permissions of a specific member in the chat.
   * @param member - The member object to check permissions for.
   * @param checkAdmin - A flag to check if the member is an admin or creator.
   * @returns The permissions object of the member or null if not available.
   * @example
   * ```ts
   * const permissions = await sharedChat.memberPermissions(userId);
   * if (permissions?.has("deleteMessages")) console.log("Can delete messages");
   * ```
   */
  memberPermissions(
    member: ChatMember | string,
    checkAdmin?: boolean,
  ): Promise<UserPermissions | null>;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const collector = sharedChat.createMessageCollector({ time: 60000, max: 5 });
   * collector.on("collect", (msg) => console.log(msg.content));
   * ```
   */
  createMessageCollector(
    options?: ICollectorOptions<string, Message>,
  ): MessageCollector;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const messages = await sharedChat.awaitMessages({ time: 60000, max: 3 });
   * console.log(messages.size);
   * ```
   */
  awaitMessages(
    options?: ICollectorOptions<string, Message> & {
      errors?: string[];
    },
  ): Promise<import("@telegram.ts/collection").Collection<string, Message>>;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * // Add "message_reaction" to allowedUpdates to receive reactions
   * const collector = sharedChat.createReactionCollector({ time: 60000 });
   * collector.on("collect", (reaction) => console.log(reaction.emojiSummary?.added));
   * ```
   */
  createReactionCollector(
    options?: ICollectorOptions<string, MessageReactionUpdated>,
  ): ReactionCollector;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * const reactions = await sharedChat.awaitReactions({ time: 60000, max: 3 });
   * console.log(reactions.size);
   * ```
   */
  awaitReactions(
    options?: ICollectorOptions<string, MessageReactionUpdated> & {
      errors?: string[];
    },
  ): Promise<
    import("@telegram.ts/collection").Collection<string, MessageReactionUpdated>
  >;
  /**
   * Collects only the buttons pressed in this chat.
   * @param options - inline keyboard collector options
   * @example
   * ```ts
   * const collector = sharedChat.createMessageComponentCollector({ time: 60000 });
   * collector.on("collect", async (query) => {
   *   await query.send(`You pressed ${query.data}`);
   * });
   * ```
   */
  createMessageComponentCollector(
    options?: ICollectorOptions<string, CallbackQuery>,
  ): InlineKeyboardCollector;
  /**
   * Use this method to send text messages.
   * @param text - Text of the message to be sent, 1-4096 characters after entities parsing and media group options
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.send("<b>Hello!</b>", { parseMode: "HTML" });
   * ```
   */
  send(
    text: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    Message & {
      content: string;
    }
  >;
  send(
    text: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        media: ReadonlyArray<
          | InputMediaAudio
          | InputMediaDocument
          | InputMediaLivePhoto
          | InputMediaPhoto
          | InputMediaVideo
        >;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
      },
      "chatId"
    >,
  ): Promise<
    Array<
      | (Message & {
          audio: Audio;
        })
      | (Message & {
          document: Document;
        })
      | (Message & {
          photo: Photo;
        })
      | (Message & {
          livePhoto: LivePhoto;
        })
      | (Message & {
          video: Video;
        })
    >
  >;
  send(
    text:
      | string
      | Omit<
          {
            businessConnectionId?: string;
            chatId: number | string;
            messageThreadId?: string | number;
            directMessagesTopicId?: number;
            media: ReadonlyArray<
              | InputMediaAudio
              | InputMediaDocument
              | InputMediaLivePhoto
              | InputMediaPhoto
              | InputMediaVideo
            >;
            disableNotification?: boolean;
            protectContent?: boolean;
            messageEffectId?: string;
            suggestedPostParameters?: SuggestedPostParameters;
            replyParameters?: ReplyParameters;
          },
          "chatId"
        >,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    | (Message & {
        content: string;
      })
    | Array<
        | (Message & {
            audio: Audio;
          })
        | (Message & {
            document: Document;
          })
        | (Message & {
            photo: Photo;
          })
        | (Message & {
            livePhoto: LivePhoto;
          })
        | (Message & {
            video: Video;
          })
      >
  >;
  /**
   * Send to the current message
   * @param richMessage - The message to be sent
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendRich({ markdown: "# Report\n\nAll tests passed." });
   * ```
   */
  sendRich(
    richMessage: InputRichMessage,
    options?: Omit<
      MethodParameters["sendRichMessage"],
      "richMessage" | "chatId"
    >,
  ): Promise<
    Message & {
      richMessage: RichMessage;
    }
  >;
  /**
   * Verifies a chat on behalf of the organization which is represented by the bot.
   * @param description - Custom description for the verification; 0-70 characters. Must be empty if the organization isn't allowed to provide a custom verification description.
   * @param options - Options for parsing entities in the custom description. Only “text_link” entities are supported.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedChat.verify("Official channel");
   * ```
   */
  verify(
    description?: string,
    options?: Omit<
      MethodParameters["verifyChat"],
      "chatId" | "customDescription"
    >,
  ): Promise<true>;
  /**
   * Removes verification from a chat that is currently verified on behalf of the organization represented by the bot. Returns True on success.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedChat.removeVerification();
   * ```
   */
  removeVerification(): Promise<true>;
  /**
   * Use this method for your bot to leave this group, supergroup or channel.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedChat.leave();
   * ```
   */
  leave(): Promise<true>;
  /**
   * Use this method to send a checklist on behalf of a connected business account.
   * @param businessConnectionId - Unique identifier of the business connection on behalf of which the message will be sent.
   * @param checklist - An object for the new checklist.
   * @param options - out parameters.
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendChecklist(businessConnectionId, {
   *   title: "Shopping",
   *   tasks: [{ id: 1, text: "Milk" }],
   * });
   * ```
   */
  sendChecklist(
    businessConnectionId: string,
    checklist: InputChecklist,
    options?: Omit<
      {
        businessConnectionId: string;
        chatId: number | string;
        checklist: InputChecklist;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        replyParameters?: ReplyParameters;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "chatId" | "checklist" | "businessConnectionId"
    >,
  ): Promise<
    Message & {
      checklist: Checklist;
    }
  >;
  /**
   * Use this method to approve a suggested post in a direct messages chat. The bot must have the 'can_post_messages' administrator right in the corresponding channel chat.
   * @param id - Unique identifier for the target direct messages chat.
   * @param sendDate - Point in time (Unix timestamp) when the post is expected to be published; omit if the date has already been specified when the suggested post was created. If specified, then the date must be not more than 2678400 seconds (30 days) in the future.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedChat.approveSuggestedPost(messageId);
   * ```
   */
  approveSuggestedPost(id: number | string, sendDate?: number): Promise<true>;
  /**
   * Use this method to decline a suggested post in a direct messages chat. The bot must have the 'can_manage_direct_messages' administrator right in the corresponding channel chat.
   * @param id - Identifier of a suggested post message to decline.
   * @param comment - Comment for the creator of the suggested post; 0-128 characters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedChat.declineSuggestedPost(messageId, "Please add a picture");
   * ```
   */
  declineSuggestedPost(id: number | string, comment?: string): Promise<true>;
  /**
   * Use this method to get a list of administrators in a chat. Returns an Array of ChatMember objects.
   * @param returnBots - Pass True to additionally receive all bots that are administrators of the chat. By default, bots other than the current bot are omitted.
   * @returns Returns an Array of ChatAdministratorRights objects.
   * @example
   * ```ts
   * const admins = await sharedChat.fetchAdmins();
   * console.log(admins.length);
   * ```
   */
  fetchAdmins(returnBots?: boolean): Promise<ChatAdministratorRights[]>;
  /**
   * Use this method to get the number of members in a chat.
   * @returns Returns Int on success.
   * @example
   * ```ts
   * const count = await sharedChat.membersCount();
   * ```
   */
  membersCount(): Promise<number>;
  /**
   * Use this method to get the list of boosts added to a chat by a user. Requires administrator rights in the chat.
   * @param userId - Unique identifier of the target user.
   * @returns Returns a UserChatBoosts object.
   * @example
   * ```ts
   * const boosts = await sharedChat.fetchUserBoosts(userId);
   * ```
   */
  fetchUserBoosts(userId: number | string): Promise<UserChatBoosts>;
  /**
   * Returns the gifts owned and hosted by a chat.
   * @param options - out parameters.
   * @returns Returns OwnedGifts on success.
   * @example
   * ```ts
   * const gifts = await sharedChat.fetchChatGifts({ limit: 20 });
   * ```
   */
  fetchChatGifts(
    options?: Omit<MethodParameters["getChatGifts"], "chatId">,
  ): Promise<OwnedGifts>;
  /**
   * Use this method to forward multiple messages of any kind. If some of the specified messages can't be found or forwarded, they are skipped. Service messages and messages with protected content can't be forwarded. Album grouping is kept for forwarded messages.
   * @param messageIds - A list of 1-100 identifiers of messages in the chat fromChatId to forward. The identifiers must be specified in a strictly increasing order
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param options - out parameters
   * @returns On success, an array of MessageId of the sent messages is returned.
   * @example
   * ```ts
   * await sharedChat.forwardMessages([10, 11, 12], chatId);
   * ```
   */
  forwardMessages(
    messageIds: (number | string)[],
    chatId: number | string,
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        fromChatId: number | string;
        messageIds: (string | number)[];
        disableNotification?: boolean;
        protectContent?: boolean;
      },
      "chatId" | "fromChatId" | "messageIds"
    >,
  ): Promise<number[]>;
  /**
   * Use this method to copy messages of any kind. If some of the specified messages can't be found or copied, they are skipped. Service messages, paid media messages, giveaway messages, giveaway winners messages,  and invoice messages can't be copied. A quiz poll can be copied only if the value of the field correctOptionId is known to the bot. The method is analogous to the method forwardMessages, but the copied messages don't have a link to the original message. Album grouping is kept for copied messages.
   * @param messageIds - A list of 1-100 identifiers of messages in the chat fromChatId to copy. The identifiers must be specified in a strictly increasing order
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param options - out parameters
   * @returns On success, an array of MessageId of the sent messages is returned.
   * @example
   * ```ts
   * await sharedChat.copyMessages([10, 11, 12], chatId);
   * ```
   */
  copyMessages(
    messageIds: (number | string)[],
    chatId: number | string,
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        fromChatId: number | string;
        messageIds: (string | number)[];
        disableNotification?: boolean;
        protectContent?: boolean;
        removeCaption?: boolean;
      },
      "chatId" | "fromChatId" | "messageIds"
    >,
  ): Promise<number[]>;
  /**
   * Use this method to delete a message, including service messages, with the following limitations:
   * - A message can only be deleted if it was sent less than 48 hours ago.
   * - Service messages about a supergroup, channel, or forum topic creation can't be deleted.
   * - A dice message in a private chat can only be deleted if it was sent more than 24 hours ago.
   * - Bots can delete outgoing messages in private chats, groups, and supergroups.
   * - Bots can delete incoming messages in private chats.
   * - Bots granted can_post_messages permissions can delete outgoing messages in channels.
   * - If the bot is an administrator of a group, it can delete any message there.
   * - If the bot has can_delete_messages administrator right in a supergroup or a channel, it can delete any message there.
   * - If the bot has can_manage_direct_messages administrator right in a channel, it can delete any message in the corresponding direct messages chat.
   * @param id - Identifier of the message to delete
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedChat.deleteMessage(messageId);
   * ```
   */
  deleteMessage(id: number | string): Promise<true>;
  /**
   * Use this method to delete multiple messages simultaneously.
   * @param ids - A list of 1-100 identifiers of messages to delete. See deleteMessage for limitations on which messages can be deleted
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedChat.deleteMessages([10, 11, 12]);
   * ```
   */
  deleteMessages(ids: (number | string)[]): Promise<true>;
  /**
   * Use this method to change the bot's menu button in a private chat, or the default menu button.
   * @param menuButton - An object for the bot's new menu button. Defaults to MenuButtonDefault
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedChat.setMenuButton({ type: "commands" });
   * ```
   */
  setMenuButton(
    menuButton?: import("@telegram.ts/types").MenuButton,
  ): Promise<true>;
  /**
   * Use this method to add a message to the list of pinned messages in a chat. In private chats and channel direct messages chats, all non-service messages can be pinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to pin messages in groups and channels respectively. Returns True on success.
   * @param messageId - Identifier of a message to pin
   * @param options - Options for pinned message
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedChat.pinMessage(messageId, { disableNotification: true });
   * ```
   */
  pinMessage(
    messageId: string | number,
    options?: {
      /** Pass True if it is not necessary to send a notification to all chat members about the new pinned message. Notifications are always disabled in channels and private chats */
      disableNotification?: boolean;
      /** @deprecated Use `disableNotification`, it has the same meaning */
      notification?: boolean;
      /** Unique identifier of the business connection on behalf of which the message will be pinned */
      businessConnectionId?: string;
    },
  ): Promise<true>;
  /**
   * Use this method to remove a message from the list of pinned messages in a chat. In private chats and channel direct messages chats, all messages can be unpinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to unpin messages in groups and channels respectively.
   * @param options - Options for unpinned message
   * @returns Returns True on success.
   * @example
   * ```ts
   * // Without an id the most recent pinned message is unpinned
   * await sharedChat.unpinMessage();
   * ```
   */
  unpinMessage(options?: {
    /** Identifier of the message to unpin. Required if business_connection_id is specified. If not specified, the most recent pinned message (by sending date) will be unpinned */
    messageId?: string | number;
    /** Unique identifier of the business connection on behalf of which the message will be pinned */
    businessConnectionId?: string;
  }): Promise<true>;
  /**
   * Use this method to clear the list of pinned messages in a chat. In private chats and channel direct messages chats, no additional rights are required to unpin all pinned messages. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to unpin all pinned messages in groups and channels respectively.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedChat.unpinAllMessages();
   * ```
   */
  unpinAllMessages(): Promise<true>;
  /**
   * Use this method to send photos.
   * @param photo - Photo to send. Pass a file_id as String to send a photo that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a photo from the Internet, or upload a new photo using multipart/form-data. The photo must be at most 10 MB in size. The photo's width and height must not exceed 10000 in total. Width and height ratio must be at most 20
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendPhoto("https://example.com/cat.jpg", { caption: "A cat" });
   * ```
   */
  sendPhoto(
    photo: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        photo: MediaDataParam;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        hasSpoiler?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "photo" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      photo: Photo[];
    }
  >;
  /**
   * Use this method to send live photos.
   * @param photo - Photo to send. Pass a file_id as String to send a photo that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a photo from the Internet, or upload a new photo using multipart/form-data. The photo must be at most 10 MB in size. The photo's width and height must not exceed 10000 in total. Width and height ratio must be at most 20
   * @param livePhoto - Live photo to send. Pass a file_id as String to send a live photo that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a live photo from the Internet, or upload a new live photo using multipart/form-data. The live photo must be at most 10 MB in size. The live photo's width and height must not exceed 10000 in total. Width and height ratio must be at most 20
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendLivePhoto({ source: { media: "./cat.jpg" } }, { source: { media: "./cat.mp4" } });
   * ```
   */
  sendLivePhoto(
    photo: MediaDataParam,
    livePhoto: MediaDataParam,
    options?: Omit<
      {
        /** Unique identifier of the business connection on behalf of which the message will be sent */
        businessConnectionId?: string;
        /** Unique identifier for the target chat or username of the target channel (in the format @channelusername) */
        chatId: number | string;
        /** Unique identifier for the target message thread (topic) of a forum; for forum supergroups and private chats of bots with forum topic mode enabled only */
        messageThreadId?: number | string;
        /** Identifier of the direct messages topic to which the message will be sent; required if the message is sent to a direct messages chat */
        directMessagesTopicId?: number | string;
        /** Live photo video to send. Pass a file_id as String to send a video that exists on the Telegram servers (recommended) or upload a new video using multipart/form-data. Sending live photos by a URL is currently unsupported. */
        livePhoto: MediaDataParam;
        /** The static photo to send. Pass a file_id as String to send a photo that exists on the Telegram servers (recommended) or upload a new video using multipart/form-data. Sending live photos by a URL is currently unsupported. */
        photo: MediaDataParam;
        /** Video caption (may also be used when resending videos by file_id), 0-1024 characters after entities parsing */
        caption?: string;
        /** Mode for parsing entities in the video caption. See formatting options for more details. */
        parseMode?: ParseMode;
        /** A list of special entities that appear in the caption, which can be specified instead of parse_mode */
        captionEntities?: MessageEntity[];
        /** Pass True, if the caption must be shown above the message media */
        showCaptionAboveMedia?: boolean;
        /** Pass True if the video needs to be covered with a spoiler animation */
        hasSpoiler?: boolean;
        /** Sends the message silently. Users will receive a notification with no sound. */
        disableNotification?: boolean;
        /** Protects the contents of the sent message from forwarding and saving */
        protectContent?: boolean;
        /** Pass True to allow up to 1000 messages per second, ignoring broadcasting limits for a fee of 0.1 Telegram Stars per message. The relevant Stars will be withdrawn from the bot's balance. */
        allowPaidBroadcast?: boolean;
        /** Unique identifier of the message effect to be added to the message; for private chats only */
        messageEffectId?: string;
        /** An object containing the parameters of the suggested post to send; for direct messages chats only. If the message is sent as a reply to another suggested post, then that suggested post is automatically declined. */
        suggestedPostParameters?: SuggestedPostParameters;
        /** Description of the message to reply to */
        replyParameters?: ReplyParameters;
        /** Additional interface options. An object for an inline keyboard, custom reply keyboard, instructions to remove a reply keyboard or to force a reply from the user. */
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "photo" | "livePhoto" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      livePhoto: LivePhoto;
    }
  >;
  /**
   * Use this method to send audio files, if you want Telegram clients to display them in the music player. Your audio must be in the .MP3 or .M4A format. On success, the sent Message is returned. Bots can currently send audio files of up to 50 MB in size, this limit may be changed in the future.
   * @param audio - Audio file to send. Pass a file_id as String to send an audio file that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get an audio file from the Internet, or upload a new one using multipart/form-data
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendAudio({ source: { media: "./song.mp3" } }, { performer: "Artist", title: "Song" });
   * ```
   */
  sendAudio(
    audio: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        audio: MediaDataParam;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        duration?: number;
        performer?: string;
        title?: string;
        thumbnail?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "audio" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      audio: Audio;
    }
  >;
  /**
   * Use this method to send paid media to channel chats.
   * @param media - An Array describing the media to be sent; up to 10 items
   * @param starCount - The number of Telegram Stars that must be paid to buy access to the media
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendPaidMedia([{ type: "photo", media: "https://example.com/photo.jpg" }], 5);
   * ```
   */
  sendPaidMedia(
    media: MethodParameters["sendPaidMedia"]["media"],
    starCount: number,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        starCount: number;
        media: InputPaidMedia[];
        caption?: string;
        parseMode?: ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "media" | "chatId" | "starCount"
    >,
  ): Promise<
    Message & {
      paidMedia: PaidMediaInfo;
    }
  >;
  /**
   * Use this method to send general files.
   * @param document - File to send. Pass a file_id as String to send a file that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a file from the Internet, or upload a new one using multipart/form-data
   * @param options - out parameters
   * @returns On success, the sent Message is returned. Bots can currently send files of any type of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await sharedChat.sendDocument({ source: { media: "./report.pdf" } }, { caption: "Monthly report" });
   * ```
   */
  sendDocument(
    document: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        document: MediaDataParam;
        thumbnail?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        disableContentTypeDetection?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "document" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      document: Document;
    }
  >;
  /**
   * Use this method to send video files, Telegram clients support MPEG4 videos (other formats may be sent as Document).
   * @param video - Video to send. Pass a file_id as String to send a video that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a video from the Internet, or upload a new video using multipart/form-data.
   * @param options - out parameters
   * @returns On success, the sent Message is returned. Bots can currently send video files of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await sharedChat.sendVideo({ source: { media: "./video.mp4" } }, { supportsStreaming: true });
   * ```
   */
  sendVideo(
    video: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        video: MediaDataParam;
        duration?: number;
        width?: number;
        height?: number;
        thumbnail?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        cover?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        startTimestamp?: number;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        hasSpoiler?: boolean;
        supportsStreaming?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "video" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      video: Video;
    }
  >;
  /**
   * Use this method to send animation files (GIF or H.264/MPEG-4 AVC video without sound).
   * @param animation - Animation to send. Pass a file_id as String to send an animation that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get an animation from the Internet, or upload a new animation using multipart/form-data
   * @param options - out parameters
   * @returns On success, the sent Message is returned. Bots can currently send animation files of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await sharedChat.sendAnimation("https://example.com/funny.gif");
   * ```
   */
  sendAnimation(
    animation: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        animation: MediaDataParam;
        duration?: number;
        width?: number;
        height?: number;
        thumbnail?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        hasSpoiler?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "animation" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      animation: Animation;
    }
  >;
  /**
   * Use this method to send audio files, if you want Telegram clients to display the file as a playable voice message. For this to work, your audio must be in an .OGG file encoded with OPUS, or in .MP3 format, or in .M4A format (other formats may be sent as Audio or Document).
   * @param voice - Audio file to send. Pass a file_id as String to send a file that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a file from the Internet, or upload a new one using multipart/form-data
   * @param options - out parameters
   * @returns On success, the sent Message is returned. Bots can currently send voice messages of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await sharedChat.sendVoice({ source: { media: "./voice.ogg" } });
   * ```
   */
  sendVoice(
    voice: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        voice: MediaDataParam;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        duration?: number;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "voice" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      voice: Voice;
    }
  >;
  /**
   * Use this method to send video messages.
   * @param videoNote - Video note to send. Pass a file_id as String to send a video note that exists on the Telegram servers (recommended) or upload a new video using multipart/form-data.. Sending video notes by a URL is currently unsupported
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendVideoNote({ source: { media: "./circle.mp4" } }, { length: 360 });
   * ```
   */
  sendVideoNote(
    videoNote: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        videoNote: MediaDataParam;
        duration?: number;
        length?: number;
        thumbnail?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "videoNote" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      videoNote: VideoNote;
    }
  >;
  /**
   * Use this method to send a group of photos, videos, documents or audios as an album. Documents and audio files can be only grouped in an album with messages of the same type.
   * @param media - media
   * @param options - out parameters
   * @returns On success, an array of Messages that were sent is returned.
   * @example
   * ```ts
   * await sharedChat.sendMediaGroup([
   *   { type: "photo", media: "https://example.com/1.jpg", caption: "Album" },
   *   { type: "photo", media: "https://example.com/2.jpg" },
   * ]);
   * ```
   */
  sendMediaGroup(
    media: MethodParameters["sendMediaGroup"]["media"],
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        media: ReadonlyArray<
          | InputMediaAudio
          | InputMediaDocument
          | InputMediaLivePhoto
          | InputMediaPhoto
          | InputMediaVideo
        >;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        replyParameters?: ReplyParameters;
      },
      "media" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Array<
      | (Message & {
          audio: Audio;
        })
      | (Message & {
          document: Document;
        })
      | (Message & {
          photo: Photo;
        })
      | (Message & {
          livePhoto: LivePhoto;
        })
      | (Message & {
          video: Video;
        })
    >
  >;
  /**
   * Use this method to send point on the map.
   * @param latitude - Latitude of the location
   * @param longitude - Longitude of the location
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendLocation(50.4501, 30.5234);
   * ```
   */
  sendLocation(
    latitude: number,
    longitude: number,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        latitude: number;
        longitude: number;
        horizontalAccuracy?: number;
        livePeriod?: number;
        heading?: number;
        proximityAlertRadius?: number;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "chatId" | "messageThreadId" | "latitude" | "longitude"
    >,
  ): Promise<
    Message & {
      location: Location;
    }
  >;
  /**
   * Use this method to send information about a venue.
   * @param latitude - Latitude of the location
   * @param longitude - Longitude of the location
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendVenue(50.4501, 30.5234, {
   *   title: "Coffee shop",
   *   address: "Khreshchatyk St, 1",
   * });
   * ```
   */
  sendVenue(
    latitude: number,
    longitude: number,
    options: Omit<
      MethodParameters["sendVenue"],
      "latitude" | "longitude" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      venue: Venue;
    }
  >;
  /**
   * Use this method to send phone contacts.
   * @param phoneNumber - Contact's phone number
   * @param firstName - Contact's first name
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendContact("+380000000000", "Ann");
   * ```
   */
  sendContact(
    phoneNumber: string,
    firstName: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        phoneNumber: string;
        firstName: string;
        lastName?: string;
        vcard?: string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "chatId" | "phoneNumber" | "firstName"
    >,
  ): Promise<
    Message & {
      contact: Contact;
    }
  >;
  /**
   * Use this method to send a native poll.
   * @param question - Poll question, 1-300 characters
   * @param options - A list of 2-10 answer options
   * @param other - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendPoll("Tabs or spaces?", [{ text: "Tabs" }, { text: "Spaces" }]);
   * ```
   */
  sendPoll(
    question: string,
    options: InputPollOption[],
    other?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        question: string;
        questionParseMode?: ParseMode;
        questionEntities?: MessageEntity[];
        options: InputPollOption[];
        isAnonymous?: boolean;
        type?: "quiz" | "regular";
        allowsMultipleAnswers?: boolean;
        allowsRevoting?: boolean;
        shuffleOptions?: boolean;
        allowAddingOptions?: boolean;
        hideResultsUntilCloses?: boolean;
        correctOptionIds?: number[];
        explanation?: string;
        explanationParseMode?: import("@telegram.ts/types").ParseMode;
        description?: string;
        descriptionParseMode?: import("@telegram.ts/types").ParseMode;
        descriptionEntities?: MessageEntity[];
        explanationEntities?: MessageEntity[];
        openPeriod?: number;
        closeDate?: number;
        isClosed?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "options" | "chatId" | "messageThreadId" | "question"
    >,
  ): Promise<
    Message & {
      poll: Poll;
    }
  >;
  /**
   * Use this method to send an animated emoji that will display a random value.
   * @param emoji - Emoji on which the dice throw animation is based. Currently, must be one of "🎲", "🎯", "🏀", "⚽", "🎳", or "🎰". Dice can have values 1-6 for "🎲", "🎯" and "🎳", values 1-5 for "🏀" and "⚽", and values 1-64 for "🎰".
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendDice("🎲");
   * ```
   */
  sendDice(
    emoji: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        emoji?: string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "emoji" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      dice: Dice;
    }
  >;
  /**
   * Use this method when you need to tell the user that something is happening on the bot's side. The status is set for 5 seconds or less (when a message arrives from your bot, Telegram clients clear its typing status).
   * @param action - Type of action to broadcast. Choose one, depending on what the user is about to receive: typing for text messages, upload_photo for photos, record_video or upload_video for videos, record_voice or upload_voice for voice notes, upload_document for general files, choose_sticker for stickers, find_location for location data, record_video_note or upload_video_note for video notes
   * @returns Returns True on success.
   * @example
   * ```ts
   * await sharedChat.sendAction("typing");
   * ```
   */
  sendAction(
    action?:
      | "typing"
      | "upload_photo"
      | "record_video"
      | "upload_video"
      | "record_voice"
      | "upload_voice"
      | "upload_document"
      | "choose_sticker"
      | "find_location"
      | "record_video_note"
      | "upload_video_note",
  ): Promise<true>;
  /**
   * Use this method to send static .WEBP, animated .TGS, or video .WEBM stickers.
   * @param sticker - Sticker to send. Pass a file_id as String to send a file that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a .WEBP sticker from the Internet, or upload a new .WEBP, .TGS, or .WEBM sticker using multipart/form-data. Video and animated stickers can't be sent via an HTTP URL
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendSticker(fileId);
   * ```
   */
  sendSticker(
    sticker: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        sticker: MediaDataParam;
        emoji?: string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "sticker" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      sticker: Sticker;
    }
  >;
  /**
   * Use this method to send invoices.
   * @param title - Product name, 1-32 characters
   * @param description - Product description, 1-255 characters
   * @param payload - Bot-defined invoice payload, 1-128 bytes. This will not be displayed to the user, use for your internal processes
   * @param currency - Three-letter ISO 4217 currency code, see more on currencies. Pass “XTR” for payments in Telegram Stars
   * @param prices - Price breakdown, a JSON-serialized list of components (e.g. product price, tax, discount, delivery cost, delivery tax, bonus, etc.). Must contain exactly one item for payments in Telegram Stars
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * // Telegram Stars don't need a provider token
   * await sharedChat.sendInvoice("Coffee", "A cup of coffee", "coffee", "XTR", [
   *   { label: "Coffee", amount: 10 },
   * ]);
   * ```
   */
  sendInvoice(
    title: string,
    description: string,
    payload: string,
    currency: string,
    prices: import("@telegram.ts/types").LabeledPrice[],
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        title: string;
        description: string;
        payload: string;
        providerToken?: string;
        currency: string;
        prices: readonly LabeledPrice[];
        maxTipAmount?: number;
        suggestedTipAmounts?: number[];
        startParameter?: string;
        providerData?: string;
        photoUrl?: string;
        photoSize?: number;
        photoWidth?: number;
        photoHeight?: number;
        needName?: boolean;
        needPhoneNumber?: boolean;
        needEmail?: boolean;
        needShippingAddress?: boolean;
        sendPhoneNumberToProvider?: boolean;
        sendEmailToProvider?: boolean;
        isFlexible?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?: InlineKeyboardMarkup;
      },
      | "currency"
      | "description"
      | "title"
      | "chatId"
      | "messageThreadId"
      | "payload"
      | "prices"
    >,
  ): Promise<
    Message & {
      invoice: Invoice;
    }
  >;
  /**
   * Use this method to send a game.
   * @param gameShortName - Short name of the game, serves as the unique identifier for the game. Set up your games via BotFather.
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await sharedChat.sendGame("my_game");
   * ```
   */
  sendGame(
    gameShortName: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: string | number;
        messageThreadId?: string | number;
        gameShortName: string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        replyParameters?: ReplyParameters;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "chatId" | "messageThreadId" | "gameShortName"
    >,
  ): Promise<
    Message & {
      game: Game;
    }
  >;
  /**
   * Checks if this chat is equal to another chat.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of ChatShared and are equal based on key properties, otherwise false.
   * @example
   * ```ts
   * console.log(sharedChat.equals(otherSharedChat));
   * ```
   */
  equals(other: ChatShared): boolean;
}

export declare class PassportFile extends InputFile {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a file uploaded to Telegram Passport. Currently, all Telegram Passport files are in JPEG format when decrypted and do not exceed 10MB
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").PassportFile,
  );
  /** Unix time when the file was uploaded */
  createdUnixTime: number;
  /** Return the timestamp file was uploaded, in milliseconds */
  get createdTimestamp(): number;
  /** Date when the file was uploaded */
  get createdAt(): Date;
}

export declare class EncryptedPassportElement extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the describes documents or other Telegram Passport elements shared with the bot by the user
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").EncryptedPassportElement,
  );
  /** Element type. Possible values are "personal_details", "passport", "driver_license", "identity_card", "internal_passport", "address", "utility_bill", "bank_statement", "rental_agreement", "passport_registration", "temporary_registration", "phone_number", and "email". */
  type:
    | "personal_details"
    | "passport"
    | "driver_license"
    | "identity_card"
    | "internal_passport"
    | "address"
    | "utility_bill"
    | "bank_statement"
    | "rental_agreement"
    | "passport_registration"
    | "temporary_registration"
    | "phone_number"
    | "email";
  /** Base64-encoded element hash for use in PassportElementErrorUnspecified. */
  hash: string;
  /**
   * @param data - Data about the describes documents or other Telegram Passport elements shared with the bot by the user
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").EncryptedPassportElement,
  ): import("@telegram.ts/types").EncryptedPassportElement;
  /** Base64-encoded encrypted Telegram Passport element data provided by the user; available only for “personal_details”, “passport”, “driver_license”, “identity_card”, “internal_passport” and “address” types. Can be decrypted and verified using the accompanying EncryptedCredentials */
  data?: string;
  /** User's verified phone number; available only for type "phone_number" */
  phoneNumber?: string;
  /** User's verified email address; available only for type "email" */
  email?: string;
  /** Collection of encrypted files with documents provided by the user; This array is available only for types "utility_bill", "bank_statement", "rental_agreement", "passport_registration", and "temporary_registration". The files can be decrypted and verified using the accompanying EncryptedCredentials */
  files?: ReadonlyCollection<string, InputFile>;
  /** Encrypted file with the front side of the document, provided by the user; This file is available only for types "passport", "driver_license", "identity_card", and "internal_passport". It can be decrypted and verified using the accompanying EncryptedCredentials */
  frontSide?: PassportFile;
  /** Encrypted file with the reverse side of the document, provided by the user; This file is available only for types "driver_license" and "identity_card". It can be decrypted and verified using the accompanying EncryptedCredentials */
  reverseSide?: PassportFile;
  /** Encrypted file with the selfie of the user holding a document, provided by the user. This file is available if requested for types "passport", "driver_license", "identity_card", and "internal_passport". It can be decrypted and verified using the accompanying EncryptedCredentials */
  selfie?: PassportFile;
  /**
   * Collection of encrypted files with translated versions of documents provided by the user; This array is available only for types "passport", "driver_license", "identity_card", "internal_passport", "utility_bill", "bank_statement", "rental_agreement", "passport_registration", and "temporary_registration".
   * The files can be decrypted and verified using the accompanying EncryptedCredentials
   */
  translation?: ReadonlyCollection<string, PassportFile>;
}

export class PassportData extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the describes the user's Telegram Passport data shared with the bot
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").PassportData,
  );
  /** Collection containing information about documents and other Telegram Passport elements shared with the bot. */
  data: ReadonlyCollection<number, EncryptedPassportElement>;
  /** Encrypted credentials required to decrypt the data. */
  credentials: {
    data: string;
    hash: string;
    secret: string;
  };
  /**
   * Informs a user that some of the Telegram Passport elements they provided contains errors. The user will not be able to re-submit their Passport to you until the errors are fixed (the contents of the field for which you returned the error must change).
   * @param userId - User identifier
   * @param errors - An array describing the errors
   * @returns Returns True on success.
   * @example
   * ```ts
   * await passport.setDataErrors(userId, [
   *   {
   *     source: "data",
   *     type: "passport",
   *     field_name: "document_no",
   *     data_hash: dataHash,
   *     message: "The passport has expired",
   *   },
   * ]);
   * ```
   */
  setDataErrors(
    userId: string | number,
    errors: readonly PassportElementError[],
  ): Promise<true>;
}

export declare class BackgroundFill {
  /** @param data - Data about the describes the way a background is filled based on the selected colors */
  constructor(data: import("@telegram.ts/types").BackgroundFill);
  /** The color of the background fill in the RGB24 format */
  color?: number;
  /** Top color of the gradient in the RGB24 format */
  topColor?: number;
  /** Bottom color of the gradient in the RGB24 format */
  bottomColor?: number;
  /** Clockwise rotation angle of the background fill in degrees; 0-359 */
  rotationAngle?: number;
  /** A list of the 3 or 4 base colors that are used to generate the freeform gradient in the RGB24 format */
  colors?: number[];

  /**
   * @example
   * ```ts
   * if (fill.isSolid()) console.log(fill.color);
   * ```
   */
  isSolid(): this is this & {
    color: number;
  };

  /**
   * @example
   * ```ts
   * if (fill.isGradient()) console.log(fill.topColor, fill.bottomColor);
   * ```
   */
  isGradient(): this is this & {
    topColor: number;
    bottomColor: number;
    rotationAngle: number;
  };

  /**
   * @example
   * ```ts
   * if (fill.isFreeformGradient()) console.log(fill.colors);
   * ```
   */
  isFreeformGradient(): this is this & {
    colors: number[];
  };
}

export declare class BackgroundType {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the describes the type of a background
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").BackgroundType,
  );
  /** The background fill */
  fill?: BackgroundFill;
  /** Dimming of the background in dark themes, as a percentage; 0-100 */
  darkDimming?: number;
  /** Document with the wallpaper */
  document?: Document;
  /** True, if the wallpaper is downscaled to fit in a 450x450 square and then box-blurred with radius 12 */
  blurred?: true;
  /** True, if the background moves slightly when the device is tilted */
  moving?: true;
  /** Intensity of the pattern when it is shown above the filled background; 0-100 */
  intensity: number;
  /** True, if the background fill must be applied only to the pattern itself. All other pixels are black in this case. For dark themes only */
  inverted?: true;
  /** Name of the chat theme, which is usually an emoji */
  themeName?: string;

  /**
   * @example
   * ```ts
   * if (background.isFill()) console.log(background.fill.color);
   * ```
   */
  isFill(): this is this & {
    fill: BackgroundFill;
    darkDimming: number;
  };

  /**
   * @example
   * ```ts
   * if (background.isWallpaper()) await background.document.write("./wallpaper.jpg");
   * ```
   */
  isWallpaper(): this is this & {
    document: Document;
    darkDimming: number;
  };

  /**
   * @example
   * ```ts
   * if (background.isPattern()) console.log(background.intensity);
   * ```
   */
  isPattern(): this is this & {
    fill: BackgroundFill;
    document: Document;
    intensity: number;
  };
}

export declare class ChatBackground {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a chat background
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChatBackground,
  );
  /** Type of the background */
  type: BackgroundType;
}

export declare class ForumTopic extends Forum {
  /**
   * @param client - The client that instantiated this
   * @param threadId - Unique identifier of a message thread or forum topic to which the message belongs; for supergroups and private chats only
   * @param chatId - Unique identifier for this chat
   * @param data - Unique identifier for this
   */
  constructor(
    client: TelegramClient | BaseClient,
    threadId: string | number,
    chatId: string | number,
    data:
      | import("@telegram.ts/types").ForumTopic
      | import("@telegram.ts/types").ForumTopicEdited,
  );
  /** Name of the topic */
  name: string | null;
  /** True, if the name of the topic wasn't specified explicitly by its creator and likely needs to be changed by the bot */
  nameImplicit?: true;
  /** Color of the topic icon in RGB format */
  iconColor: number | null;
  /** Unique identifier of the custom emoji shown as the topic icon */
  iconEmojiId?: string;
}

export declare class GiveawayCompleted {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a service message about the completion of a giveaway without public winners
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").GiveawayCompleted,
  );
  /** Number of winners in the giveaway */
  count: number;
  /** Number of undistributed prizes */
  unclaimedPrizeCount?: number;
  /** Message with the giveaway that was completed, if it wasn't deleted */
  message?: Message;
  /** True, if the giveaway is a Telegram Star giveaway. Otherwise, currently, the giveaway is a Telegram Premium giveaway */
  startedGiveaway?: boolean;
}

export declare class VideoChatScheduled {
  /** @param data - Data about the represents a service message about a video chat scheduled in the chat */
  constructor(data: import("@telegram.ts/types").VideoChatScheduled);
  /** Point in time (Unix timestamp) when the video chat is supposed to be started by a chat administrator */
  startedUnixTime: number;
  /** Return the timestamp video chat is supposed to be started by a chat administrator */
  get startedTimestamp(): number;
  /** Point in time when the video chat is supposed to be started by a chat administrator */
  get startedAt(): Date;
}

export class Checklist extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about a checklist.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Checklist,
  );
  /** Title of the checklist */
  title: string;
  /** Special entities that appear in the checklist title */
  entities?: MessageEntities;
  /** Collection of tasks in the checklist */
  tasks: ReadonlyCollection<number, ChecklistTask>;
  /** True, if users other than the creator of the list can add tasks to the list */
  othersCanAddTasks?: true;
  /** True, if users other than the creator of the list can mark tasks as done or not done */
  othersCanMarkTasksAsDone?: true;
  /** Get completed tasks */
  get completedTasks(): ReadonlyCollection<
    number,
    ChecklistTask & {
      completionUnixTime: number;
      completionTimestamp: number;
      isCompleted: true;
      completedByUser: User;
    }
  >;
  /** Get pending tasks */
  get pendingTasks(): ReadonlyCollection<
    number,
    ChecklistTask & {
      completionUnixTime: undefined;
      completionTimestamp: undefined;
      isCompleted: false;
      completedByUser: undefined;
    }
  >;
  /** Get total number of tasks */
  get totalTasks(): number;
  /** Get number of completed tasks */
  get completedTasksCount(): number;
  /**
   * Makes the class iterable, returning each check task list
   * @example
   * ```ts
   * for (const task of receivedChecklist) console.log(task.id, task.text);
   * ```
   */
  [Symbol.iterator](): IterableIterator<ChecklistTask>;
}

export class ChecklistTask extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about a task in a checklist.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChecklistTask,
  );
  /** Unique identifier of the task */
  id: number;
  /** Text of the task */
  text: string;
  /** Special entities that appear in the task text */
  entities?: MessageEntities;
  /** User that completed the task; omitted if the task wasn't completed by a user */
  completedByUser?: User;
  /** Chat that completed the task; omitted if the task wasn't completed by a chat */
  completedByChat?: Chat;
  /** Point in time (Unix timestamp) when the task was completed; 0 if the task wasn't completed */
  completionUnixTime?: number;
  /** Return the timestamp task was completed, in milliseconds */
  get completionTimestamp(): number | null;
  /** Date the task was completed */
  get completedAt(): null | Date;
  /** True if the task is completed */
  get isCompleted(): boolean;
}

export class ChecklistTasksAdded extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about a service message about tasks added to a checklist.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChecklistTasksAdded,
  );
  /** Message containing the checklist to which the tasks were added */
  checklistMessage?: Message;
  /** List of tasks added to the checklist */
  tasks: ChecklistTask[];
  /** Get number of tasks added */
  get addedTasksCount(): number;
  /** Get task IDs that were added */
  get addedTaskIds(): number[];
  /**
   * Get task by ID
   * @param id - Task ID
   * @example
   * ```ts
   * const task = tasksAdded.getTaskById(1);
   * console.log(task?.text);
   * ```
   */
  getTaskById(id: number): ChecklistTask | null;
  /**
   * Get tasks by completion status
   * @param completed - Whether to get completed or pending tasks
   * @example
   * ```ts
   * const done = tasksAdded.getTasksByStatus(true);
   * ```
   */
  getTasksByStatus(completed: boolean): ChecklistTask[];
  /** Get completed tasks from added tasks */
  get completedTasks(): ChecklistTask[];
  /** Get pending tasks from added tasks */
  get pendingTasks(): ChecklistTask[];
  /**
   * Makes the class iterable, returning each check task list
   * @example
   * ```ts
   * for (const task of tasksAdded) console.log(task.id, task.text);
   * ```
   */
  [Symbol.iterator](): IterableIterator<ChecklistTask>;
}

export class ChecklistTasksDone extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about a service message about checklist tasks marked as done or not done.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChecklistTasksDone,
  );
  /** Message containing the checklist whose tasks were marked as done or not done */
  checklistMessage?: Message;
  /** Identifiers of the tasks that were marked as done */
  markedAsDoneTaskIds?: number[];
  /** Identifiers of the tasks that were marked as not done */
  markedAsNotDoneTaskIds?: number[];
  /** Get all affected task IDs */
  get allAffectedTaskIds(): number[];
  /** Get total number of tasks affected */
  get totalAffectedTasks(): number;
  /** Get number of tasks marked as done */
  get doneTasksCount(): number;
  /** Get number of tasks marked as not done */
  get notDoneTasksCount(): number;
}

export class InputChecklistTask extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about a task to add to a checklist.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").InputChecklistTask,
  );
  /** Unique identifier of the task; must be positive and unique among all task identifiers currently present in the checklist */
  id: number;
  /** Text of the task; 1-100 characters after entities parsing */
  text: string;
  /** Mode for parsing entities in the text. See formatting options for more details. */
  parseMode?: import("@telegram.ts/types").ParseMode;
  /** List of special entities that appear in the text, which can be specified instead of parse_mode */
  entities?: MessageEntities;
}

export declare class VideoChatParticipantsInvited extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a service message about new members invited to a video chat
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").VideoChatParticipantsInvited,
  );
  /** New members that were invited to the video chat */
  users: Collection<string, User>;
  /**
   * Makes the class iterable, returning each `User` object.
   * @example
   * ```ts
   * for (const user of invited) console.log(user.firstName);
   * ```
   */
  [Symbol.iterator](): IterableIterator<User>;
}

export declare class Message extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the message
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Message,
  );
  /** Unique message identifier inside this chat. In specific instances (e.g., message containing a video sent to a big chat), the server might automatically schedule a message instead of sending it immediately. In such cases, this field will be 0 and the relevant message will be unusable until it is actually sent */
  id: string;
  /** Date the message was sent in Unix time. It is always a positive number, representing a valid date */
  createdUnixTime: number;
  /** Date the message was last edited in Unix time */
  editedUnixTime?: number;
  /**
   * @param data - Data about the message
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").Message,
  ): import("@telegram.ts/types").Message;
  /** Unique identifier of a message thread or forum topic to which the message belongs; for supergroups and private chats only */
  threadId?: string;
  /** Sender of the message; may be empty for messages sent to channels. For backward compatibility, if the message was sent on behalf of a chat, the field contains a fake sender user in non-channel chats */
  author?: User;
  /** Sender of the message when sent on behalf of a chat. For example, the supergroup itself for messages sent by its anonymous administrators or a linked channel for messages automatically forwarded to the channel's discussion group. For backward compatibility, if the message was sent on behalf of a chat, the field *from* contains a fake sender user in non-channel chats. */
  chat?: Chat;
  /** Member that were added to the message group or supergroup and information about them */
  member?: ChatMember;
  /** For ephemeral messages, the user who received the message */
  receiverUser?: User;
  /** For ephemeral messages, identifier of the ephemeral message inside this chat. The identifier may be reused for another ephemeral message after the message is deleted or expires. */
  ephemeralMessageId?: number;
  /** For text messages, the actual UTF-8 text of the message */
  content?: string;
  /** Caption for the animation, audio, document, live photo, paid media, photo, video, voice, or widget */
  caption?: string;
  /** For messages with a caption, special entities like usernames, URLs, bot commands, etc. that appear in the caption */
  captionEntities?: MessageEntities;
  /** For text messages, special entities like usernames, URLs, bot commands, etc. that appear in the text */
  entities?: MessageEntities;
  /** Message is a rich formatted message */
  richMessage?: RichMessage;
  /** If the sender of the message boosted the chat, the number of boosts added by the user */
  senderBoostCount?: number;
  /** The bot that actually sent the message on behalf of the business account. Available only for outgoing messages sent on behalf of the connected business account. */
  senderBusinessBot?: User;
  /** For messages in channels and replies to channel messages in supergroups, the tag of the message sender */
  senderTag?: string;
  /** Information about the original message for forwarded messages */
  forwardOrigin?: MessageOrigin;
  /** True, if the message is a channel post that was automatically forwarded to the connected discussion group */
  automaticForward?: boolean;
  /** For replies in the same chat and message thread, the original message. Note that the Message object in this field will not contain further reply_to_message fields even if it itself is a reply. If the message is a reply to an ephemeral message, then this field may be omitted. */
  originalMessage?: Message;
  /** Identifier of the specific checklist task that is being replied to */
  checklistTaskId?: number;
  /** Persistent identifier of the specific poll option that is being replied to */
  pollOptionId?: string;
  /** True, if the message is a paid post. Note that such posts must not be deleted for 24 hours to receive the payment and can't be edited. */
  isPaidPost?: true;
  /** Information about the message that is being replied to, which may come from another chat or forum topic */
  externalReply?: ExternalReplyInfo;
  /** For replies that quote part of the original message, the quoted part of the message */
  quote?: TextQuote;
  /** Message is a forwarded story */
  story?: Story;
  /** For replies to a story, the original story */
  originalStory?: Story;
  /** The unique identifier inside this chat of a media message group this message belongs to */
  mediaGroupId?: string;
  /** True, if the message media is covered by a spoiler animation */
  mediaSpoiler?: true;
  /** Inline keyboard attached to the message. login_url buttons are represented as ordinary url buttons. */
  replyMarkup?: import("@telegram.ts/types").InlineKeyboardMarkup;
  /** Bot through which the message was sent */
  viaBot?: User;
  /** For a message sent by a guest bot, this is the user whose original message triggered the bot's response. */
  guestBotCallerUser?: User;
  /** For a message sent by a guest bot, this is the chat whose original message triggered the bot's response. */
  guestBotCallerChat?: Chat;
  /** True, if the message can't be forwarded */
  protectedContent?: true;
  /** True, if the caption must be shown above the message media or the widget */
  showAboveMedia?: true;
  /** True, if the message was sent by an implicit action, for example, as an away or a greeting business message, or as a scheduled message */
  authorOffline?: true;
  /** Signature of the post author for messages in channels, or the custom title of an anonymous group administrator */
  authorSignature?: string;
  /** Options used for link preview generation for the message, if it is a text message and link preview options were changed */
  linkPreviewOpts?: LinkPreviewOptions;
  /** Unique identifier of the message effect added to the message */
  effectId?: string;
  /** The number of Telegram Stars that were paid by the sender of the message to send it */
  paidStarCount?: number;
  /** Chat that sent the message originally */
  senderChat?: Chat;
  /** The unique identifier for the guest query. Use this identifier with the method answerGuestQuery to send a response message. If non-empty, the message belongs to the chat where the guest bot was summoned, which may not coincide with other existing bot chats sharing the same identifier. */
  guestQueryId?: string;
  /** Unique identifier of the business connection from which the message was received. If non-empty, the message belongs to a chat of the corresponding business account that is independent from any potential bot chat which might share the same identifier */
  businessId?: string;
  /** If the message is sent to a forum topic */
  forum?: Forum;
  /** True, if the message is sent to a topic in a forum supergroup or a private chat with the bot */
  inTopic?: boolean;
  /** Information about the direct messages chat topic that contains the message. */
  directMessagesTopic?: {
    /** Unique identifier of the topic. */
    id: number;
    /** Information about the user that created the topic. Currently, it is always present. */
    user: User;
  };
  /** New members that were added to the group or supergroup and information about them (the bot itself may be one of these members) */
  newChatMembers?: Collection<string, User>;
  /** A member was removed from the group, information about them (this member may be the bot itself) */
  leftChatMember?: User;
  /** Service message: the specified message was pinned */
  pinnedMessage?: Message;
  /** A chat title was changed to this value */
  newChatTitle?: string;
  /** A chat photo was change to this value */
  newChatPhoto?: Photo[];
  /** Service message: the chat photo was deleted */
  deleteChatPhoto?: true;
  /** Service message: the group has been created */
  groupChatCreated?: true;
  /** Service message: the supergroup has been created. This field can't be received in a message coming through updates, because bot can't be a member of a supergroup when it is created. It can only be found in reply_to_message if someone replies to a very first message in a directly created supergroup */
  supergroupChatCreated?: true;
  /** Service message: the channel has been created. This field can't be received in a message coming through updates, because bot can't be a member of a channel when it is created. It can only be found in reply_to_message if someone replies to a very first message in a channel */
  channelChatCreated?: true;
  /** User created a bot that will be managed by the current bot. */
  managedBotCreated?: User;
  /** Answer option was added to a poll */
  pollOptionAdded?: {
    /** Message containing the poll to which the option was added. Note that the Message object in this field will not contain the reply_to_message field even if it itself is a reply. */
    message?: Message;
    /** Unique identifier of the added option. */
    persistentId: string;
    /** Optional text */
    text: string;
    /** Special entities that appear in the option_text. */
    entities?: MessageEntities;
  };
  /** Answer option was deleted from a poll */
  pollOptionDeleted?: {
    /** Message containing the poll from which the option was deleted. Note that the Message object in this field will not contain the reply_to_message field even if it itself is a reply. */
    message?: Message;
    /** Unique identifier of the deleted option. */
    persistentId: string;
    /** Option text */
    text: string;
    /** Special entities that appear in the option_text. */
    entities?: MessageEntities;
  };
  /** Service message: auto-delete timer settings changed in the chat */
  autoDelTimerChanged?: {
    /** New auto-delete time for messages in the chat; in seconds */
    autoDelTime: number;
  };
  /** The group has been migrated to a supergroup with the specified identifier */
  migrateToChatId?: string;
  /** The supergroup has been migrated from a group with the specified identifier */
  migrateFromChatId?: string;
  /** Message is an invoice for a payment, information about the invoice. */
  invoice?: Invoice;
  /** Message is a service message about a successful payment, information about the payment. */
  successfulPayment?: SuccessfulPayment;
  /** Message is a service message about a refunded payment, information about the payment. */
  refundedPayment?: RefundedPayment;
  /** Service message: users were shared with the bot */
  usersShared?: UsersShared;
  /** Service message: a chat was shared with the bot */
  chatShared?: ChatShared;
  /** The domain name of the website on which the user has logged in. */
  connectedWebsite?: string;
  /** Service message: the user allowed the bot to write messages after adding it to the attachment or side menu, launching a Web App from a link, or accepting an explicit request from a Web App sent by the method requestWriteAccess, or the user was invited to the private chat with the bot by the owner of the bot */
  writeAccessAllowed?: {
    /** True, if the access was granted after the user accepted an explicit request from a Web App sent by the method requestWriteAccess */
    authorRequest?: boolean;
    /** Name of the Web App, if the access was granted when the Web App was launched from a link */
    appName?: string;
    /** The owner of the bot, if the access was granted when the owner invited the user to the private chat with the bot. Bot owners can invite up to 10 users at once by pressing the link https://t.me/botinvite/<bot_username> */
    inviter?: User;
    /** True, if the access was granted when the bot was added to the attachment or side menu */
    authorAttachmentMenu?: boolean;
  };
  /** Telegram Passport data */
  passport?: PassportData;
  /** Service message. A user in the chat triggered another user's proximity alert while sharing Live Location */
  proximityAlertTriggered?: {
    /** User that triggered the alert */
    traveler: User;
    /** User that set the alert */
    watcher: User;
    /** The distance between the users */
    distance: number;
  };
  /** Service message: user boosted the chat */
  boostAdded?: {
    /** Number of boosts added by the user */
    count: number;
  };
  /** Service message: chat background set */
  chatBackgroundSet?: ChatBackground;
  /** Service message: forum topic created */
  forumCreated?: ForumTopic;
  /** Service message: forum topic edited */
  forumEdited?: ForumTopic;
  /** Service message: forum topic closed */
  forumClosed?: true;
  /** Service message: forum topic reopened */
  forumTopicReopened?: true;
  /** Service message: the 'General' forum topic hidden */
  generalForumHidden?: true;
  /** Service message: the 'General' forum topic unhidden */
  generalForumUnhidden?: true;
  /** Service message: a scheduled giveaway was created */
  giveawayCreated?: {
    /** The number of Telegram Stars to be split between giveaway winners; for Telegram Star giveaways only */
    starCount?: number;
  };
  /** The message is a scheduled giveaway message */
  giveaway?: Giveaway;
  /** A giveaway with public winners was completed */
  giveawayWinners?: GiveawayWinners;
  /** Service message: a giveaway without public winners was completed */
  giveawayCompleted?: GiveawayCompleted;
  /** Service message: a regular gift was sent or received */
  gift?: GiftInfo;
  /** Service message: upgrade of a gift was purchased after the gift was sent */
  giftUpgradeSent?: GiftInfo;
  /** Service message: a unique gift was sent or received */
  uniqueGift?: UniqueGiftInfo;
  /** Service message: the price for paid messages has changed in the chat; The new number of Telegram Stars that must be paid by non-administrator users of the supergroup chat for each sent message */
  paidPriceStartCount?: number;
  /** Service message: the sender of the message used a link of the other user, which allows sending messages to the user without paying Telegram Stars */
  paidMessagesWaived?: {};
  /** Service message: the price for paid messages in the corresponding direct messages chat of a channel has changed */
  directMessagePriceChanged?: {
    /** True, if direct messages are enabled for the channel chat; false otherwise. */
    messagesEnabled: boolean;
    /** The new number of Telegram Stars that must be paid by users for each direct message sent to the channel. Defaults to 0. */
    messageStarCount?: number;
  };
  /** Service message: video chat scheduled */
  videoChatScheduled?: VideoChatScheduled;
  /** Service message: video chat started */
  videoChatStarted?: true;
  /** Service message: video chat ended */
  videoChatEnded?: {
    /** Video chat duration in seconds */
    duration: number;
  };
  /** Service message: new participants invited to a video chat */
  videoChatParticiInvited?: VideoChatParticipantsInvited;
  /** Service message: data sent by a Web App */
  webApp?: {
    /** The data. Be aware that a bad client can send arbitrary data in this field */
    data: string;
    /** Text of the web_app keyboard button from which the Web App was opened. Be aware that a bad client can send arbitrary data in this field */
    text: string;
  };
  /** Message is a shared location, information about the location */
  location?: Location;
  /** Message contains paid media; information about the paid media */
  paidMedia?: PaidMediaInfo;
  /** Service message: some tasks in a checklist were marked as done or not done */
  checklistTasksDone?: ChecklistTasksDone;
  /** Service message: tasks were added to a checklist */
  checklistTasksAdded?: ChecklistTasksAdded;
  /** Service message: chat added to a Community */
  communityChatAdded: {
    /** Unique identifier for this community */
    id: number;
    /** Name of the community */
    title: string;
  };
  /** Service message: chat removed from a Community */
  communityChatRemoved?: {};
  /** Service message: chat was joined by a user from a Community */
  communityChatJoined: {
    /** Unique identifier for this community */
    id: number;
    /** Name of the community */
    title: string;
  };
  /** Information about suggested post parameters if the message is a suggested post in a channel direct messages chat. If the message is an approved or declined suggested post, then it can't be edited. */
  suggestedPostInfo?: SuggestedPostInfo;
  /** Service message: a suggested post was approved */
  suggestedPostApproved?: SuggestedPostApproved;
  /** Service message: approval of a suggested post has failed */
  suggestedPostApprovalFailed?: SuggestedPostApprovalFailed;
  /** Service message: a suggested post was declined */
  suggestedPostDeclined?: SuggestedPostDeclined;
  /** Service message: payment for a suggested post was received */
  suggestedPostPaid?: SuggestedPostPaid;
  /** Service message: chat owner has left */
  ownerLeft?: User;
  /** Service message: chat owner has changed */
  ownerChanged?: User;
  /** Service message: payment for a suggested post was refunded */
  suggestedPostRefunded?: SuggestedPostRefunded;
  /** Service message: a transfer with a TON wallet */
  tonWalletTransfer?: {
    /** Unique identifier of the transaction; may be empty if the transfer hasn't been sent yet */
    transactionId: string;
    /** Address of the transfer peer in the TON blockchain */
    peerAddress: string;
    /** The amount of transferred cryptocurrency, in the smallest units of the cryptocurrency, as a decimal number; negative for outgoing transfers */
    amount: string;
    /** Comment added to the transfer; omitted if the comment is encrypted */
    comment?: string;
  };
  /** Message is an animation, information about the animation. For backward compatibility, when this field is set, the document field will also be set */
  animation?: Animation;
  /** Message is an audio file, information about the file */
  audio?: Audio;
  /** Message is a general file, information about the file */
  document?: Document;
  /** Message is a photo, available sizes of the photo */
  photo?: Photo[];
  /** Message is a live photo, information about the live photo. For backward compatibility, when this field is set, the photo field will also be set */
  livePhoto?: LivePhoto;
  /** Message is a video, information about the video */
  video?: Video;
  /** Message is a video note, information about the video message */
  videoNote?: VideoNote;
  /** Message is a voice message, information about the file */
  voice?: Voice;
  /** Message is an HTML widget, information about the widget */
  widget?: Widget;
  /** Message is a sticker, information about the sticker */
  sticker?: Sticker;
  /** Message is a shared contact, information about the contact */
  contact?: Contact;
  /** Message is a native poll, information about the poll */
  poll?: Poll;
  /** Message is a checklist */
  checklist?: Checklist;
  /** Message is a venue, information about the venue */
  venue?: Venue;
  /** Message is a game, information about the game. */
  game?: Game;
  /** Message is a dice with random value */
  dice?: Dice;

  /**
   * Checking if the message has been edited
   * @example
   * ```ts
   * if (msg.isEdited()) console.log("Edited at", msg.editedAt);
   * ```
   */
  isEdited(): this is this & {
    editedUnixTime: number;
    editedTimestamp: number;
    editedAt: Date;
  };
  /**
   * Checking if the message video has been pending.
   * @remarks The check will only be valid on December 1, 2024.
   * @example
   * ```ts
   * if (msg.isPendingVideoMessage()) console.log("The video is still being processed");
   * ```
   */
  isPendingVideoMessage(): boolean;
  /** Return the timestamp message was sent, in milliseconds */
  get createdTimestamp(): number;
  /** Date the message was sent. It is always a positive number, representing a valid date */
  get createdAt(): Date;
  /** Return the timestamp message was last edited, in milliseconds */
  get editedTimestamp(): number | null;
  /** Date the message was last edited */
  get editedAt(): Date | null;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const collector = msg.createMessageCollector({ time: 60000, max: 5 });
   * collector.on("collect", (answer) => console.log(answer.content));
   * collector.on("end", (collected, reason) => console.log(collected.size, reason));
   * ```
   */
  createMessageCollector(
    options?: ICollectorOptions<string, Message>,
  ): MessageCollector;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const [answers] = await msg.awaitMessage({ time: 30000 });
   * console.log(answers.first()?.content);
   * ```
   */
  awaitMessage(
    options?: ICollectorOptions<string, Message>,
  ): Promise<
    [import("@telegram.ts/collection").Collection<string, Message>, string]
  >;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const answers = await msg.awaitMessages({ time: 60000, max: 3 });
   * console.log(answers.size);
   * ```
   */
  awaitMessages(
    options?: ICollectorOptions<string, Message> & {
      errors?: string[];
    },
  ): Promise<import("@telegram.ts/collection").Collection<string, Message>>;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * // Add "message_reaction" to allowedUpdates to receive reactions
   * const collector = msg.createReactionCollector({ time: 60000 });
   * collector.on("collect", (reaction) => console.log(reaction.emojiSummary?.added));
   * ```
   */
  createReactionCollector(
    options?: ICollectorOptions<string, MessageReactionUpdated>,
  ): ReactionCollector;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * const [reactions] = await msg.awaitReaction({ time: 30000 });
   * console.log(reactions.size);
   * ```
   */
  awaitReaction(
    options?: ICollectorOptions<string, MessageReactionUpdated>,
  ): Promise<
    [
      import("@telegram.ts/collection").Collection<
        string,
        MessageReactionUpdated
      >,
      string,
    ]
  >;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * const reactions = await msg.awaitReactions({ time: 60000, max: 3 });
   * console.log(reactions.size);
   * ```
   */
  awaitReactions(
    options?: ICollectorOptions<string, MessageReactionUpdated> & {
      errors?: string[];
    },
  ): Promise<
    import("@telegram.ts/collection").Collection<string, MessageReactionUpdated>
  >;
  /**
   * Collects only the buttons pressed under this message.
   * @param options - inline keyboard collector options
   * @example
   * ```ts
   * const collector = msg.createMessageComponentCollector({ time: 60000 });
   * collector.on("collect", async (query) => {
   *   await query.send(`You pressed ${query.data}`);
   * });
   * ```
   */
  createMessageComponentCollector(
    options?: ICollectorOptions<string, CallbackQuery>,
  ): InlineKeyboardCollector;
  /**
   * Waits for a single press of a button under this message.
   * @param options - inline keyboard collector options
   * @returns Rejects with TelegramError if the time runs out.
   * @example
   * ```ts
   * const sent = await msg.reply("Continue?", {
   *   replyMarkup: new InlineKeyboardBuilder().text("Yes", "yes").text("No", "no"),
   * });
   * const query = await sent.awaitMessageComponent({ time: 30000 });
   * await query.send(query.data === "yes" ? "Let's go!" : "Cancelled");
   * ```
   */
  awaitMessageComponent(
    options?: Omit<
      ICollectorOptions<string, CallbackQuery>,
      "max" | "maxProcessed" | "dispose"
    >,
  ): Promise<CallbackQuery>;
  /**
   * Reply to the current message
   * @param text - Text of the message to be sent, 1-4096 characters after entities parsing
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await msg.reply("<b>Hello!</b>", { parseMode: "HTML" });
   * ```
   */
  reply(
    text: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      content: string;
    }
  >;
  /**
   * Send to the current message
   * @param richMessage - The message to be sent
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await msg.sendRich({ markdown: "# Report\n\nAll tests passed." });
   * ```
   */
  sendRich(
    richMessage: InputRichMessage,
    options?: Omit<
      MethodParameters["sendRichMessage"],
      "richMessage" | "chatId"
    >,
  ): Promise<
    Message & {
      richMessage: RichMessage;
    }
  >;
  /**
   * Use this method to stream a partial message to a user while the message is being generated; supported only for bots with forum topic mode enabled.
   * @param text - Text of the message to be sent, 1-4096 characters after entities parsing
   * @param draftId - Unique identifier of the message draft; must be non-zero. Changes of drafts with the same identifier are animated
   * @param options - out parameters
   * @returns True on success.
   * @example
   * ```ts
   * await msg.sendDraft("Thinking…", "1");
   * ```
   */
  sendDraft(
    text: string,
    draftId: string,
    options?: Omit<
      {
        chatId: number | string;
        draftId: number;
        messageThreadId?: string | number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
      },
      "text" | "chatId" | "draftId"
    >,
  ): Promise<true>;
  /**
   * Use this method to stream a partial rich message to a user while the message is being generated. Note that the streamed draft is ephemeral and acts as a temporary 30-second preview - once the output is finalized, you must call sendRichMessage with the complete message to persist it in the user's chat.
   * @param richMessage - The partial message to be streamed
   * @param draftId - Unique identifier of the message draft; must be non-zero. Changes to drafts with the same identifier are animated.
   * @param options - out parameters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.sendRichDraft({ markdown: "**Thinking…**" }, 1, { canStop: true });
   * ```
   */
  sendRichDraft(
    richMessage: InputRichMessage,
    draftId: number,
    options?: Omit<
      MethodParameters["sendRichMessageDraft"],
      "richMessage" | "chatId" | "draftId"
    >,
  ): Promise<true>;
  /**
   * Use this method to change the chosen reactions on a message. Service messages can't be reacted to. Automatically forwarded messages from a channel to its discussion group have the same available reactions as messages in the channel. In albums, bots must react to the first message.
   * @param reaction - A JSON-serialized list of reaction types to set on the message. Currently, as non-premium users, bots can set up to one reaction per message. A custom emoji reaction can be used if it is either already present on the message or explicitly allowed by chat administrators. Paid reactions can't be used by bots
   * @param isBig - Pass True to set the reaction with a big animation
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.react("👍");
   * ```
   */
  react(
    reaction:
      | string
      | import("@telegram.ts/types").ReactionType
      | import("@telegram.ts/types").ReactionType[]
      | ReactionType
      | ReactionType[],
    isBig?: boolean,
  ): Promise<true>;
  /**
   * Use this method to edit text, rich and game messages.
   * @param text - New text of the message, 1-4096 characters after entities parsing
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await msg.edit("Done ✅");
   * ```
   */
  edit(
    text: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "text" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        content: string;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to edit rich message and game messages.
   * @param richMessage - New rich content of the message; required if text isn't specified
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await msg.editRich({ markdown: "**Done** ✅" });
   * ```
   */
  editRich(
    richMessage: InputRichMessage,
    options?: Omit<
      MethodParameters["editMessageText"],
      "richMessage" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        content: string;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
    | (Message & {
        richMessage: RichMessage;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to edit captions of messages.
   * @param caption - New caption of the message, 0-1024 characters after entities parsing
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await msg.editCaption("New caption");
   * ```
   */
  editCaption(
    caption?: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "caption" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        caption?: string;
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   *Use this method to edit animation, audio, document, live photo, photo, or video messages, or to replace a text or a rich message with a media. If a message is part of a message album, then it can be edited only to an audio for audio albums, only to a document for document albums and to a photo, a live photo, or a video otherwise. When an inline message is edited, a new file can't be uploaded; use a previously uploaded file via its file_id or specify a URL.
   * @param media - An object for a new media content of the message
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await msg.editMedia({ type: "photo", media: "https://example.com/new.jpg" });
   * ```
   */
  editMedia(
    media: MethodParameters["editMessageMedia"]["media"],
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        media: InputMedia;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "media" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to edit data of the widget in this message. Public data of a shared widget can be changed at most once per second.
   * @param data - New public data and/or new data of the widget, which is specific to the message; pass an empty string to remove the data. If omitted, then the data isn't changed.
   * @returns On success, True is returned.
   * @example
   * ```ts
   * await msg.editWidgetData({ publicData: JSON.stringify({ score: 10 }) });
   * ```
   */
  editWidgetData(data: {
    publicData?: string;
    chatData?: string;
  }): Promise<true>;
  /**
   * Use this method to edit only the reply markup of messages.
   * @param replyMarkup - An object for an inline keyboard
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await msg.editReplyMarkup(new InlineKeyboardBuilder().text("Done", "done"));
   * ```
   */
  editReplyMarkup(
    replyMarkup: InlineKeyboardMarkup,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "media" | "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
      })
  >;
  /**
   * Use this method to forward messages of any kind. Service messages and messages with protected content can't be forwarded.
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await msg.forward(chatId);
   * ```
   */
  forward(
    chatId: number | string,
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        fromChatId: number | string;
        videoStartTimestamp?: number;
        disableNotification?: boolean;
        protectContent?: boolean;
        suggestedPostParameters?: SuggestedPostParameters;
        messageId: string | number;
      },
      "chatId" | "messageThreadId" | "messageId" | "fromChatId"
    >,
  ): Promise<Message>;
  /**
   * Use this method to copy messages of any kind. Service messages, paid media messages, giveaway messages, giveaway winners messages, and invoice messages can't be copied. A quiz poll can be copied only if the value of the field correct_option_id is known to the bot. The method is analogous to the method forwardMessage, but the copied message doesn't have a link to the original message.
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param options - out parameters
   * @returns Returns the message id of the sent message on success.
   * @example
   * ```ts
   * await msg.copy(chatId, { caption: "New caption" });
   * ```
   */
  copy(
    chatId: number | string,
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        fromChatId: number | string;
        videoStartTimestamp?: number;
        messageId: string | number;
        caption?: string;
        parseMode?: ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "chatId" | "messageId" | "fromChatId"
    >,
  ): Promise<number>;
  /**
   * Use this method to add a message to the list of pinned messages in a chat. In private chats and channel direct messages chats, all non-service messages can be pinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to pin messages in groups and channels respectively. Returns True on success.
   * @param options - options for pinned message
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.pin({ disableNotification: true });
   * ```
   */
  pin(options?: {
    /** Pass True if it is not necessary to send a notification to all chat members about the new pinned message. Notifications are always disabled in channels and private chats */
    disableNotification?: boolean;
    /** @deprecated Use `disableNotification`, it has the same meaning */
    notification?: boolean;
    /** Unique identifier of the business connection on behalf of which the message will be pinned; defaults to the connection of this message */
    businessConnectionId?: string;
  }): Promise<true>;
  /**
   * Use this method to remove a message from the list of pinned messages in a chat. In private chats and channel direct messages chats, all messages can be unpinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to unpin messages in groups and channels respectively.
   * @param businessConnectionId - Unique identifier of the business connection on behalf of which the message will be unpinned; defaults to the connection of this message
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.unpin();
   * ```
   */
  unpin(businessConnectionId?: string): Promise<true>;
  /**
   * Use this method to delete a message, including service messages, with the following limitations:
   * - A message can only be deleted if it was sent less than 48 hours ago.
   * - Service messages about a supergroup, channel, or forum topic creation can't be deleted.
   * - A dice message in a private chat can only be deleted if it was sent more than 24 hours ago.
   * - Bots can delete outgoing messages in private chats, groups, and supergroups.
   * - Bots can delete incoming messages in private chats.
   * - Bots granted can_post_messages permissions can delete outgoing messages in channels.
   * - If the bot is an administrator of a group, it can delete any message there.
   * - If the bot has can_delete_messages administrator right in a supergroup or a channel, it can delete any message there.
   * - If the bot has can_manage_direct_messages administrator right in a channel, it can delete any message in the corresponding direct messages chat.
   *
   * A business message (with `businessId`) is deleted on behalf of the business account. It requires the can_delete_outgoing_messages business bot right for messages sent by the bot, or can_delete_all_messages for any message.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.delete();
   * ```
   */
  delete(): Promise<true>;
  /**
   * Marks a business message as read on behalf of the business account. Requires the can_read_messages business bot right. The chat must have been active in the last 24 hours.
   * Rejects with `NOT_BUSINESS_MESSAGE` if the message has no `businessId`.
   * @returns Returns True on success.
   * @example
   * ```ts
   * client.on("message", async (msg) => {
   *   if (msg.businessId) await msg.read();
   * });
   * ```
   */
  read(): Promise<true>;
  /**
   * Use this method to delete an ephemeral message. Note that it is not guaranteed that the user will receive the message deletion event, especially if they are offline.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.deleteEphemeral();
   * ```
   */
  deleteEphemeral(): Promise<true>;
  /**
   * Use this method to edit an ephemeral text message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param content - New text of the message, 1-4096 characters after entity parsing
   * @param options - out parameters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.editEphemeralText("Done ✅");
   * ```
   */
  editEphemeralText(
    content: string,
    options?: Omit<
      MethodParameters["editEphemeralMessageText"],
      "text" | "chatId" | "receiverUserId" | "ephemeralMessageId"
    >,
  ): Promise<true>;
  /**
   * Use this method to edit the media of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param media - An object for the new media content of the message. A new file can't be uploaded; use a previously uploaded file via its file_id or specify a URL.
   * @param options - out parameters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.editEphemeralMedia({ type: "photo", media: "https://example.com/new.jpg" });
   * ```
   */
  editEphemeralMedia(
    media: MethodParameters["editEphemeralMessageMedia"]["media"],
    options?: Omit<
      MethodParameters["editEphemeralMessageMedia"],
      "media" | "chatId" | "receiverUserId" | "ephemeralMessageId"
    >,
  ): Promise<true>;
  /**
   * Use this method to edit the caption of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param caption - New caption of the message, 0-1024 characters after entities parsing.
   * @param options - out parameters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.editEphemeralCaption("New caption");
   * ```
   */
  editEphemeralCaption(
    caption?: string,
    options?: Omit<
      MethodParameters["editEphemeralMessageCaption"],
      "caption" | "chatId" | "receiverUserId" | "ephemeralMessageId"
    >,
  ): Promise<true>;
  /**
   *  Use this method to edit only the reply markup of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param replyMarkup - An object for an inline keyboard
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.editEphemeralReplyMarkup(new InlineKeyboardBuilder().text("Done", "done"));
   * ```
   */
  editEphemeralReplyMarkup(replyMarkup: InlineKeyboardMarkup): Promise<true>;
  /**
   * Use this method to remove a reaction from a message in a group or a supergroup chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @param options - Options for deleting reaction
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.deleteReaction({ userId });
   * ```
   */
  deleteReaction(options?: {
    /** Identifier of the user whose reaction will be removed, if the reaction was added by a user. */
    userId?: number | string;
    /** Identifier of the chat whose reaction will be removed, if the reaction was added by a chat. */
    actorChatId?: number | string;
  }): Promise<true>;
  /** Use this method to remove up to 10000 recent reactions in a group or a supergroup chat added by a given user or chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @param options - Options for deleting reactions
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.deleteAllReactions({ userId });
   * ```
   */
  deleteAllReactions(options?: {
    /** Identifier of the user whose reaction will be removed, if the reaction was added by a user. */
    userId?: number | string;
    /** Identifier of the chat whose reaction will be removed, if the reaction was added by a chat. */
    actorChatId?: number | string;
  }): Promise<true>;
  /**
   *  Use this method to reply to a received guest message.
   * @param result - An object describing the message to be sent.
   * @returns On success, a Identifier of the sent inline message is returned.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.text("Hello!");
   * await msg.answerGuestQuery(InlineQueryResultBuilder.article("1", "Greeting", content));
   * ```
   */
  answerGuestQuery(result: InlineQueryResult): Promise<string>;
  /**
   * Use this method to edit a checklist on behalf of a connected business account.
   * @param businessConnectionId - Unique identifier of the business connection on behalf of which the message will be sent.
   * @param checklist - An object for the new checklist.
   * @param options - out parameters.
   * @returns On success, the edited Message is returned.
   * @example
   * ```ts
   * await msg.editChecklist(businessConnectionId, {
   *   title: "Shopping",
   *   tasks: [{ id: 1, text: "Milk and bread" }],
   * });
   * ```
   */
  editChecklist(
    businessConnectionId: string,
    checklist: InputChecklist,
    options?: Omit<
      {
        businessConnectionId: string;
        chatId: number | string;
        messageId: number | string;
        checklist: InputChecklist;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "messageId" | "chatId" | "checklist" | "businessConnectionId"
    >,
  ): Promise<
    Message & {
      checklist: Checklist;
    }
  >;
  /**
   * Use this method to approve a suggested post in a direct messages chat. The bot must have the 'can_post_messages' administrator right in the corresponding channel chat.
   * @param sendDate - Point in time (Unix timestamp) when the post is expected to be published; omit if the date has already been specified when the suggested post was created. If specified, then the date must be not more than 2678400 seconds (30 days) in the future.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.approveSuggestedPost();
   * ```
   */
  approveSuggestedPost(sendDate?: number): Promise<true>;
  /**
   * Use this method to decline a suggested post in a direct messages chat. The bot must have the 'can_manage_direct_messages' administrator right in the corresponding channel chat.
   * @param comment - Comment for the creator of the suggested post; 0-128 characters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await msg.declineSuggestedPost("Please add a picture");
   * ```
   */
  declineSuggestedPost(comment?: string): Promise<true>;
  /**
   * Use this method to edit live location messages. A location can be edited until its live_period expires or editing is explicitly disabled by a call to stopMessageLiveLocation.
   * @param latitude - Latitude of new location
   * @param longitude - Longitude of new location
   * @param options - out parameters
   * @returns On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned.
   * @example
   * ```ts
   * await msg.editLiveLocation(50.4502, 30.5236);
   * ```
   */
  editLiveLocation(
    latitude: number,
    longitude: number,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string | number;
        latitude: number;
        longitude: number;
        livePeriod?: number;
        horizontalAccuracy?: number;
        heading?: number;
        proximityAlertRadius?: number;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "chatId" | "messageId" | "latitude" | "longitude"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
        location: Location;
      })
  >;
  /**
   * Use this method to stop updating a live location message before live_period expires.
   * @param options - out parameters
   * @returns On success, if the message is not an inline message, the edited Message is returned, otherwise True is returned.
   * @example
   * ```ts
   * await msg.stopLiveLocation();
   * ```
   */
  stopLiveLocation(
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId?: number | string;
        messageId?: string | number;
        inlineMessageId?: string;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "chatId" | "messageId"
    >,
  ): Promise<
    | true
    | (Message & {
        editedUnixTime: number;
        editedTimestamp: number;
        editedAt: Date;
        location: Location;
      })
  >;
}

export class RichMessage extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the rich formatted message
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichMessage,
  );
  /** Content of the message */
  blocks: (
    | RichBlockParagraph
    | RichBlockSectionHeading
    | RichBlockPreformatted
    | RichBlockFooter
    | RichBlockDivider
    | RichBlockMathematicalExpression
    | RichBlockAnchor
    | RichBlockList
    | RichBlockBlockQuotation
    | RichBlockPullQuotation
    | RichBlockCollage
    | RichBlockSlideshow
    | RichBlockTable
    | RichBlockDetails
    | RichBlockMap
    | RichBlockAnimation
    | RichBlockAudio
    | RichBlockPhoto
    | RichBlockVideo
    | RichBlockVoiceNote
    | RichBlockButtons
    | RichBlockDocument
    | RichBlockExpandableBlockQuotation
    | RichBlockThinking
  )[];
  /** True, if the rich message must be shown right-to-left */
  isRtl?: true;
}

declare class RichBlockParagraph extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the paragraph block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockParagraph,
  );
  /** Type of the block, always "paragraph" */
  type: "paragraph";
  /** Text of the block */
  text: import("@telegram.ts/types").RichText;
}

declare class RichBlockSectionHeading extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the heading block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockSectionHeading,
  );
  /** Type of the block, always "heading" */
  type: "heading";
  /** Text of the block */
  text: import("@telegram.ts/types").RichText;
  /** Relative size of the text font; 1-6, 1 is the largest, 6 is the smallest */
  size: 2 | 1 | 3 | 4 | 5 | 6;
}

declare class RichBlockPreformatted extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the preformatted block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockPreformatted,
  );
  /** Type of the block, always "pre" */
  type: "pre";
  /** Text of the block */
  text: import("@telegram.ts/types").RichText;
  /** The programming language of the text */
  language?: string;
}

declare class RichBlockFooter extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the footer block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockFooter,
  );
  /** Type of the block, always "footer" */
  type: "footer";
  /** Text of the block */
  text: import("@telegram.ts/types").RichText;
}

declare class RichBlockDivider extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the divider block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockDivider,
  );
  /** Type of the block, always "divider" */
  type: "divider";
}

declare class RichBlockMathematicalExpression extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the mathematical expression block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockMathematicalExpression,
  );
  /** Type of the block, always "mathematical_expression" */
  type: "mathematical_expression";
  /** The mathematical expression in LaTeX format */
  expression: string;
}

declare class RichBlockAnchor extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the anchor block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockAnchor,
  );
  /** Type of the block, always "anchor" */
  type: "anchor";
  /** The name of the anchor */
  name: string;
}

declare class RichBlockList extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the list block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockList,
  );
  /** Type of the block, always "list" */
  type: "list";
  /** Items of the list */
  items: import("@telegram.ts/types").RichBlockListItem[];
}

declare class RichBlockBlockQuotation extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the blockquote block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockBlockQuotation,
  );
  /** Type of the block, always "blockquote" */
  type: "blockquote";
  /** Content of the block */
  blocks: (
    | RichBlockParagraph
    | RichBlockSectionHeading
    | RichBlockPreformatted
    | RichBlockFooter
    | RichBlockDivider
    | RichBlockMathematicalExpression
    | RichBlockAnchor
    | RichBlockList
    | RichBlockBlockQuotation
    | RichBlockPullQuotation
    | RichBlockCollage
    | RichBlockSlideshow
    | RichBlockTable
    | RichBlockDetails
    | RichBlockMap
    | RichBlockAnimation
    | RichBlockAudio
    | RichBlockPhoto
    | RichBlockVideo
    | RichBlockVoiceNote
    | RichBlockButtons
    | RichBlockDocument
    | RichBlockExpandableBlockQuotation
    | RichBlockThinking
  )[];
  /** Credit of the block */
  credit?: import("@telegram.ts/types").RichText;
}

declare class RichBlockPullQuotation extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the pullquote block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockPullQuotation,
  );
  /** Type of the block, always "pullquote" */
  type: "pullquote";
  /** Text of the block */
  text: import("@telegram.ts/types").RichText;
  /** Credit of the block */
  credit?: import("@telegram.ts/types").RichText;
}

declare class RichBlockCollage extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the collage block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockCollage,
  );
  /** Type of the block, always "collage" */
  type: "collage";
  /** Elements of the collage */
  blocks: (
    | RichBlockParagraph
    | RichBlockSectionHeading
    | RichBlockPreformatted
    | RichBlockFooter
    | RichBlockDivider
    | RichBlockMathematicalExpression
    | RichBlockAnchor
    | RichBlockList
    | RichBlockBlockQuotation
    | RichBlockPullQuotation
    | RichBlockCollage
    | RichBlockSlideshow
    | RichBlockTable
    | RichBlockDetails
    | RichBlockMap
    | RichBlockAnimation
    | RichBlockAudio
    | RichBlockPhoto
    | RichBlockVideo
    | RichBlockVoiceNote
    | RichBlockButtons
    | RichBlockDocument
    | RichBlockExpandableBlockQuotation
    | RichBlockThinking
  )[];
  /** Caption of the block */
  caption?: import("@telegram.ts/types").RichBlockCaption;
}

declare class RichBlockSlideshow extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the slideshow block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockSlideshow,
  );
  /** Type of the block, always "slideshow" */
  type: "slideshow";
  /** Elements of the slideshow */
  blocks: (
    | RichBlockParagraph
    | RichBlockSectionHeading
    | RichBlockPreformatted
    | RichBlockFooter
    | RichBlockDivider
    | RichBlockMathematicalExpression
    | RichBlockAnchor
    | RichBlockList
    | RichBlockBlockQuotation
    | RichBlockPullQuotation
    | RichBlockCollage
    | RichBlockSlideshow
    | RichBlockTable
    | RichBlockDetails
    | RichBlockMap
    | RichBlockAnimation
    | RichBlockAudio
    | RichBlockPhoto
    | RichBlockVideo
    | RichBlockVoiceNote
    | RichBlockButtons
    | RichBlockDocument
    | RichBlockExpandableBlockQuotation
    | RichBlockThinking
  )[];
  /** Caption of the block */
  caption?: import("@telegram.ts/types").RichBlockCaption;
}

declare class RichBlockTable extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the table block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockTable,
  );
  /** Type of the block, always "table" */
  type: "table";
  /** Cells of the table */
  cells: import("@telegram.ts/types").RichBlockTableCell[][];
  /** True, if the table has borders */
  isBordered?: true;
  /** True, if the table is striped */
  isStriped?: true;
  /** True, if table cells have smaller indents */
  isCompact?: true;
  /** Caption of the table */
  caption?: import("@telegram.ts/types").RichText;
}

declare class RichBlockDetails extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the details block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockDetails,
  );
  /** Type of the block, always "details" */
  type: "details";
  /** Always shown summary of the block */
  summary: import("@telegram.ts/types").RichText;
  /** Content of the block */
  blocks: (
    | RichBlockParagraph
    | RichBlockSectionHeading
    | RichBlockPreformatted
    | RichBlockFooter
    | RichBlockDivider
    | RichBlockMathematicalExpression
    | RichBlockAnchor
    | RichBlockList
    | RichBlockBlockQuotation
    | RichBlockPullQuotation
    | RichBlockCollage
    | RichBlockSlideshow
    | RichBlockTable
    | RichBlockDetails
    | RichBlockMap
    | RichBlockAnimation
    | RichBlockAudio
    | RichBlockPhoto
    | RichBlockVideo
    | RichBlockVoiceNote
    | RichBlockButtons
    | RichBlockDocument
    | RichBlockExpandableBlockQuotation
    | RichBlockThinking
  )[];
  /** True, if the content of the block is visible by default */
  isOpen?: true;
}

declare class RichBlockMap extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the map block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockMap,
  );
  /** Type of the block, always "map" */
  type: "map";
  /** Location of the center of the map */
  location: Location;
  /** Map zoom level; 13-20 */
  zoom: 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20;
  /** Expected width of the map */
  width: number;
  /** Expected height of the map */
  height: number;
  /** Caption of the block */
  caption?: import("@telegram.ts/types").RichBlockCaption;
}

declare class RichBlockAnimation extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the animation block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockAnimation,
  );
  /** Type of the block, always "animation" */
  type: "animation";
  /** The animation */
  animation: Animation;
  /** True, if the media preview is covered by a spoiler animation */
  hasSpoiler?: true;
  /** Caption of the block */
  caption?: import("@telegram.ts/types").RichBlockCaption;
}

declare class RichBlockAudio extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the audio block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockAudio,
  );
  /** Type of the block, always "audio" */
  type: "audio";
  /** The audio */
  audio: Audio;
  /** Caption of the block */
  caption?: import("@telegram.ts/types").RichBlockCaption;
}

declare class RichBlockPhoto extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the photo block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockPhoto,
  );
  /** Type of the block, always "photo" */
  type: "photo";
  /** Available sizes of the photo */
  photo: Photo[];
  /** True, if the media preview is covered by a spoiler animation */
  hasSpoiler?: true;
  /** Caption of the block */
  caption?: import("@telegram.ts/types").RichBlockCaption;
}

declare class RichBlockVideo extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the video block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockVideo,
  );
  /** Type of the block, always "video" */
  type: "video";
  /** The video */
  video: Video;
  /** True, if the media preview is covered by a spoiler animation */
  hasSpoiler?: true;
  /** Caption of the block */
  caption?: import("@telegram.ts/types").RichBlockCaption;
}

declare class RichBlockVoiceNote extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the voice note block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockVoiceNote,
  );
  /** Type of the block, always "voice_note" */
  type: "voice_note";
  /** The voice note */
  voiceNote: Voice;
  /** Caption of the block */
  caption?: import("@telegram.ts/types").RichBlockCaption;
}

declare class RichBlockThinking extends Base {
  /**
   * @param  client - The client that instantiated this
   * @param {import("@telegram.ts/types").RichBlockThinking} data - Data about the "Thinking…" placeholder block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockThinking,
  );
  /** Type of the block, always "thinking" */
  type: "thinking";
  /** Text of the block */
  text: import("@telegram.ts/types").RichText;
}

declare class RichBlockExpandableBlockQuotation extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the expandable block quotation block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockExpandableBlockQuotation,
  );
  /** Type of the block, always "expandable_blockquote" */
  type: "expandable_blockquote";
  /** Content of the block */
  blocks: RichMessage["blocks"];
  /** Credit of the block */
  credit?: import("@telegram.ts/types").RichText;
}

declare class RichBlockButtons extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the buttons block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockButtons,
  );
  /** Type of the block, always "buttons" */
  type: "buttons";
  /** The buttons */
  buttons: import("@telegram.ts/types").RichMessageButton[];
  /** Horizontal alignment of the buttons: "left", "center" or "right" */
  align?: "left" | "center" | "right";
}

declare class RichBlockDocument extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the document block
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").RichBlockDocument,
  );
  /** Type of the block, always "document" */
  type: "document";
  /** The document */
  document: Document;
  /** Caption of the block */
  caption?: import("@telegram.ts/types").RichBlockCaption;
}

export declare class Widget extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the HTML widget
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Widget,
  );
  /** Unique identifier of the shared widget, which can be used to send the widget again using the method sendSharedWidget; omitted if the widget isn't shared */
  id?: string;
  /** Width of the widget in logical pixels; omitted if the widget must occupy the whole width of the message bubble */
  width?: number;
  /** Height of the widget in logical pixels; omitted if the height of the widget isn't fixed */
  height?: number;
  /** HTML code of the widget */
  html: string;
  /** Public data of the widget, which is available wherever the widget is shown. All messages with a shared widget have the same public data. */
  publicData?: string;
  /** Data of the widget, which is specific to the message */
  chatData?: string;
  /**
   * Checks if the widget is shared
   * @example
   * ```ts
   * if (widget.isShared()) console.log(widget.id);
   * ```
   */
  isShared(): this is this & { id: string };
  /**
   * Use this method to edit public data of a shared widget created by the bot. A shared widget can be edited at most once per second.
   * @param publicData - New public data of the widget, 0-1024 bytes; pass an empty string to remove the public data
   * @param cacheTime - The maximum amount of time in seconds that the public data of the widget may be cached client-side; 5-3600
   * @returns On success, True is returned.
   * @example
   * ```ts
   * await widget.editSharedData(JSON.stringify({ online: 42 }));
   * ```
   */
  editSharedData(publicData: string, cacheTime?: number): Promise<true>;
}

export declare class TonWalletCard extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the TON wallet card, which is shown on the profile page of a user to everyone
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").TonWalletCard,
  );
  /** Address of the wallet */
  address: string;
  /** Balance of the wallet, in the smallest units of the cryptocurrency, as a decimal number */
  amount: string;
  /** Stickers placed on the card */
  stickers: {
    /** Position of the sticker on the card */
    position: {
      /** The abscissa of the area's center, as a percentage of the card width */
      xPercentage: number;
      /** The ordinate of the area's center, as a percentage of the card height */
      yPercentage: number;
      /** The width of the area's rectangle, as a percentage of the card width */
      widthPercentage: number;
      /** The height of the area's rectangle, as a percentage of the card height */
      heightPercentage: number;
      /** The clockwise rotation angle of the rectangle, in degrees; 0-360 */
      rotationAngle: number;
      /** The radius of the rectangle corner rounding, as a percentage of the card width */
      cornerRadiusPercentage: number;
    };
    /** The NFT shown as the sticker */
    nft: {
      /** Address of the NFT */
      address: string;
      /** Address of the collection to which the NFT belongs; omitted if unknown */
      collectionAddress?: string;
      /** Index of the NFT among all NFTs from the collection as a decimal number */
      index: string;
      /** Name of the NFT */
      name: string;
      /** Description of the NFT */
      description: string;
      /** Attributes of the NFT */
      attributes?: {
        /** Trait type of the attribute */
        traitType: string;
        /** Value of the attribute */
        value: string;
      }[];
      /** The unique gift corresponding to the NFT */
      gift?: UniqueGift;
    };
  }[];
  /** Address of the NFT of one of the stickers, whose colors must be used for the card background; omitted if the default background must be used */
  backgroundNftAddress?: string;
}

export declare class SharedWidgetQuery extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the incoming query from a forwarded message with a shared widget created by the bot
   */
  constructor(
    client: TelegramClient | BaseClient,
    data:
      | import("@telegram.ts/types").SharedWidgetQuery
      | import("@telegram.ts/types").WidgetQuery,
  );
  /** Unique identifier for this query */
  id: string;
  /** Sender */
  author: User;
  /** Type of the query */
  type:
    | {
        /** Type of the query, always "data". The query contains data for the bot */
        type: "data";
        /** TON wallet card of the user who sent the query, if it was sent to the bot along with the query */
        walletCard?: TonWalletCard;
      }
    | {
        /** Type of the query, always "sign_data". The query contains data signed by a TON wallet of the user who sent the query. The data is signed for the domain bot<bot_id>, where <bot_id> is the identifier of the bot */
        type: "sign_data";
        /** The wallet that signed the data */
        wallet: {
          /** Address of the wallet */
          address: string;
          /** Balance of the wallet, in the smallest units of the cryptocurrency, as a decimal number */
          amount: string;
          /** Hex-encoded public key of the wallet; omitted if unknown */
          publicKey?: string;
          /** Base64-encoded serialized StateInit of the wallet contract; omitted if and only if publicKey is omitted */
          stateInit?: string;
        };
        /** JSON-serialized signed data */
        signData: string;
      }
    | {
        /** Type of the query, always "sent_transaction". The query notifies the bot about a transaction sent from a TON wallet of the user who sent the query */
        type: "sent_transaction";
        /** The wallet from which the transaction was sent */
        wallet: {
          /** Address of the wallet */
          address: string;
          /** Balance of the wallet, in the smallest units of the cryptocurrency, as a decimal number */
          amount: string;
          /** Hex-encoded public key of the wallet; omitted if unknown */
          publicKey?: string;
          /** Base64-encoded serialized StateInit of the wallet contract; omitted if and only if publicKey is omitted */
          stateInit?: string;
        };
        /** Value of msg_hash of the transaction */
        msgHash: string;
      };
  /** Data of the query, 1-64 bytes */
  data: string;
  /** Unique identifier of the shared widget, which sent the query */
  widgetId?: string;
  /**
   * Use this method to send an answer to a query from a widget. The query must be answered within 15 seconds. The answer is received only by the widget that sent the query and doesn't change data of the widget.
   * @param data - Data to be returned to the widget, 0-1024 bytes
   * @returns On success, True is returned.
   * @example
   * ```ts
   * client.on("sharedWidgetQuery", async (query) => {
   *   await query.answer(JSON.stringify({ ok: true }));
   * });
   * ```
   */
  answer(data?: string): Promise<true>;
  /**
   * Use this method to edit public data of the shared widget, which sent the query. A shared widget can be edited at most once per second.
   * @param publicData - New public data of the widget, 0-1024 bytes; pass an empty string to remove the public data
   * @param cacheTime - The maximum amount of time in seconds that the public data of the widget may be cached client-side; 5-3600
   * @returns On success, True is returned.
   * @example
   * ```ts
   * await sharedWidgetQuery.editSharedData(JSON.stringify({ online: 42 }));
   * ```
   */
  editSharedData(publicData: string, cacheTime?: number): Promise<true>;
}

export declare class WidgetQuery extends SharedWidgetQuery {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the incoming query from a widget in a message sent by the bot or via the bot
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").WidgetQuery,
  );
  /** Chat with the message containing the widget; omitted if the widget is in an inline message */
  chat?: Chat;
  /** Identifier of the message containing the widget; omitted if the widget is in an inline message */
  messageId?: number;
  /** Identifier of the inline message containing the widget */
  inlineMessageId?: string;
  /** Global identifier, uniquely corresponding to the chat to which the message with the widget was sent */
  chatInstance: string;
  /** For widgets in inline messages, type of the chat to which the message was sent. Can be either “sender” for a private chat with the inline query sender, “private”, “group”, “supergroup”, or “channel”. */
  chatType?: "sender" | "private" | "group" | "supergroup" | "channel";
  /**
   * Use this method to edit data of the widget, which sent the query. Public data of a shared widget can be changed at most once per second.
   * @param data - New public data and/or new data of the widget, which is specific to the message; pass an empty string to remove the data. If omitted, then the data isn't changed.
   * @returns On success, True is returned.
   * @example
   * ```ts
   * client.on("widgetQuery", async (query) => {
   *   await query.editData({ publicData: JSON.stringify({ score: 10 }) });
   * });
   * ```
   */
  editData(data: { publicData?: string; chatData?: string }): Promise<true>;
}

export declare class CallbackQuery extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents an incoming callback query from a callback button in an inline keyboard. If the button that originated the query was attached to a message sent by the bot, the field message will be present. If the button was attached to a message sent via the bot (in inline mode), the field inline_message_id will be present. Exactly one of the fields data or game_short_name will be present
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").CallbackQuery,
  );
  /** Unique identifier for this query */
  id: string;
  /** Sender */
  author: User;
  /** Message sent by the bot with the callback button that originated the query */
  message?: Message;
  /** Identifier of the message sent via the bot in inline mode, that originated the query */
  inlineMessageId?: string;
  /** Global identifier, uniquely corresponding to the chat to which the message with the callback button was sent. Useful for high scores in games */
  chatInstance: string;
  /** Data associated with the callback button. Be aware that the message originated the query can contain no callback buttons with this data */
  data?: string;
  /** Short name of a Game to be returned, serves as the unique identifier for the game */
  gameShortName?: string;
  /**
   * Use this method to send answers to callback queries sent from inline keyboards. The answer will be displayed to the user as a notification at the top of the chat screen
   * @param text - Text of the notification. If not specified, nothing will be shown to the user, 0-200 characters
   * @param options - out parameters
   * @returns On success, True is returned.
   * @example
   * ```ts
   * client.on("callbackQuery", async (query) => {
   *   await query.send("Saved!");
   * });
   * ```
   */
  send(
    text: string,
    options?: Omit<
      {
        callbackQueryId: string;
        text?: string;
        showAlert?: boolean;
        url?: string;
        cacheTime?: number;
      },
      "text" | "callbackQueryId"
    >,
  ): Promise<true>;
  /**
   * Use this method to send answers to callback queries sent from inline keyboards. The answer will be displayed to the user as a notification at the top of the chat as an alert
   * @param text - Text of the notification. If not specified, nothing will be shown to the user, 0-200 characters
   * @param url - URL that will be opened by the user's client. If you have created a Game and accepted the conditions via @BotFather, specify the URL that opens your game - note that this will only work if the query comes from a callback_game button. Otherwise, you may use links like t.me/your_bot?start=XXXX that open your bot with a parameter
   * @param cacheTime - The maximum amount of time in seconds that the result of the callback query may be cached client-side. Telegram apps will support caching starting in version 3.14. Defaults to 0
   * @returns On success, True is returned.
   * @example
   * ```ts
   * client.on("callbackQuery", async (query) => {
   *   await query.showAlert("This button is not for you");
   * });
   * ```
   */
  showAlert(text: string, url?: string, cacheTime?: number): Promise<true>;
}

/** Limits the collector to the buttons of a chat or of a single message. */
export interface IInlineKeyboardCollectorTarget {
  chatId?: string;
  messageId?: string;
  ephemeralMessageId?: number;
}

/** Collector class for handling inline keyboard callback queries. */
export declare class InlineKeyboardCollector extends Collector<
  string,
  CallbackQuery
> {
  readonly client: TelegramClient;
  readonly options: ICollectorOptions<string, CallbackQuery>;
  readonly target: IInlineKeyboardCollectorTarget;
  /** The number of received callback queries. */
  received: number;
  /**
   * Creates an instance of InlineKeyboardCollector.
   * @param client - The TelegramClient instance.
   * @param options - The options for the collector.
   * @param target - The chat or message whose buttons are collected, all of them if omitted.
   */
  constructor(
    client: TelegramClient,
    options?: ICollectorOptions<string, CallbackQuery>,
    target?: IInlineKeyboardCollectorTarget,
  );
  /**
   * Collects the callback query.
   * @param callbackQuery - The callback query context.
   * @returns The ID of the callback query or null.
   * @example
   * ```ts
   * // Returns the query id or null if the button is under another message
   * const id = buttonCollector.collect(query);
   * ```
   */
  collect(callbackQuery: CallbackQuery): string | null;
  /**
   * Disposes of the callback query.
   * @param callbackQuery - The callback query context.
   * @returns The ID of the callback query or null.
   * @example
   * ```ts
   * const id = buttonCollector.dispose(query);
   * ```
   */
  dispose(callbackQuery: CallbackQuery): string | null;
  /**
   * Gets the reason for ending the collector.
   * @returns The reason for ending the collector or null.
   */
  get endReason(): string | null;
}

export declare class ChatAdministratorRights {
  /** @param data - Data about the rights of administrator in a chat */
  constructor(data: import("@telegram.ts/types").ChatAdministratorRights);
  /** True, if the user's presence in the chat is hidden */
  anonymous: boolean;
  /** Represents the rights of an administrator in a chat */
  permissions: UserPermissions;
}

export declare class ChatInviteLink extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents an invite link for a chat
   * @param chatId - Identifier of the chat the link belongs to
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChatInviteLink,
    chatId?: string | number,
  );
  /** Identifier of the chat the link belongs to; needed to edit or revoke the link */
  chatId?: string;
  /** The invite link. If the link was created by another chat administrator, then the second part of the link will be replaced with "...". */
  link: string;
  /** Creator of the link */
  creator: User;
  /** True, if users joining the chat via the link need to be approved by chat administrators */
  createsRequest: boolean;
  /** True, if the link is primary */
  primary: boolean;
  /** True, if the link is revoked */
  revoked: boolean;
  /** Invite link name */
  name?: string;
  /** Point in time (Unix timestamp) when the link will expire or has been expired */
  expiredUnixTime?: number;
  /** The maximum number of users that can be members of the chat simultaneously after joining the chat via this invite link; 1-99999 */
  limit?: number;
  /** Number of pending join requests created using this link */
  requestsCount?: number;
  /** The number of seconds the subscription will be active for before the next payment */
  subscriptionPeriod?: number;
  /** The amount of Telegram Stars a user must pay initially and after each subsequent subscription period to be a member of the chat using the link */
  subscriptionPrice?: number;
  /** Return the timestamp link will expire or has been expired, in milliseconds */
  get expiredTimestamp(): number | null;
  /** Point in time when the link will expire or has been expired */
  get expiredAt(): Date | null;
  /**
   * Edits the link. It must be a non-primary link created by the bot.
   * Rejects with `CHAT_ID_NOT_AVAILABLE` if the link has no `chatId`.
   * @param options - out parameters.
   * @returns Returns the edited invite link.
   * @example
   * ```ts
   * const link = await client.createChatInviteLink({ chatId });
   * const edited = await link.edit({ name: "Spring", memberLimit: 100 });
   * ```
   */
  edit(
    options: Omit<
      MethodParameters["editChatInviteLink"],
      "chatId" | "inviteLink"
    >,
  ): Promise<ChatInviteLink>;
  /**
   * Edits the subscription link. It must be created by the bot.
   * Rejects with `CHAT_ID_NOT_AVAILABLE` if the link has no `chatId`.
   * @param name - Invite link name; 0-32 characters
   * @returns Returns the edited invite link.
   */
  editSubscription(name?: string): Promise<ChatInviteLink>;
  /**
   * Revokes the link. If the primary link is revoked, a new link is generated.
   * Rejects with `CHAT_ID_NOT_AVAILABLE` if the link has no `chatId`.
   * @returns Returns the revoked invite link.
   * @example
   * ```ts
   * client.on("chatJoinRequest", (request) => request.inviteLink?.revoke());
   * ```
   */
  revoke(): Promise<ChatInviteLink>;
}

export type MessageStreamSource = AsyncIterable<string> | Iterable<string>;

export interface IMessageStreamOptions extends Omit<
  MethodParameters["sendMessage"],
  "text" | "chatId" | "entities"
> {
  /** Minimum time in milliseconds between updates of the draft. Defaults to 500. */
  interval?: number;
  /** Pass False to hide the button that stops the generation. The button needs `stopped_message_generation` in `allowedUpdates`. Defaults to True. */
  canStop?: boolean;
}

export interface IMessageStreamResult {
  /** The whole received text. */
  text: string;
  /** The sent messages, several if the text is longer than 4096 characters. */
  messages: (Message & { content: string })[];
  /** True, if the user stopped the generation. */
  stopped: boolean;
}

export declare class Chat extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a chat
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").Chat & {
      threadId?: string;
      inTopic?: boolean;
    },
  );
  /** Unique identifier for this chat */
  id: string;
  /**
   * @param data - Data about the represents a chat
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").Chat & {
      threadId?: string;
      inTopic?: boolean;
    },
  ): import("@telegram.ts/types").Chat & {
    threadId?: string;
    inTopic?: boolean;
  };
  /** Title, for supergroups, channels and group chats */
  title?: string;
  /** Username, for private chats, supergroups and channels if available */
  username?: string;
  /** First name of the other party in a private chat */
  firstName?: string;
  /** Last name of the other party in a private chat */
  lastName?: string;
  /** True, if the supergroup chat is a forum (has topics enabled) */
  forum?: boolean;
  /** Unique identifier of a message thread or forum topic to which the message belongs; for supergroups and private chats only */
  threadId?: string;
  /** True, if the message is sent to a topic in a forum supergroup or a private chat with the bot */
  inTopic?: boolean;
  /** True, if the chat is the direct messages chat of a channel */
  isDirectMessage: boolean;

  /**
   * @example
   * ```ts
   * if (chat.isChannel()) console.log(chat.title);
   * ```
   */
  isChannel(): this is this & {
    title: string;
    username?: string;
    firstName?: undefined;
    lastName?: undefined;
    forum?: undefined;
    threadId?: undefined;
    inTopic?: undefined;
    isDirectMessage: false;
  };

  /**
   * @example
   * ```ts
   * if (chat.isSupergroup()) console.log(chat.title);
   * ```
   */
  isSupergroup(): this is this & {
    title: string;
    username?: string;
    firstName?: undefined;
    lastName?: undefined;
    forum?: true;
    threadId?: string;
    inTopic?: boolean;
    isDirectMessage: false;
  };

  /**
   * @example
   * ```ts
   * if (chat.isGroup()) console.log(chat.title);
   * ```
   */
  isGroup(): this is this & {
    title: string;
    username?: undefined;
    firstName?: undefined;
    lastName?: undefined;
    forum?: undefined;
    threadId?: undefined;
    inTopic?: undefined;
    isDirectMessage: boolean;
  };

  /**
   * @example
   * ```ts
   * if (chat.isPrivate()) console.log(chat.firstName);
   * ```
   */
  isPrivate(): this is this & {
    title?: undefined;
    username?: string;
    firstName: string;
    lastName?: string;
    forum?: undefined;
    threadId?: undefined;
    inTopic?: undefined;
    isDirectMessage: false;
  };

  /**
   * @example
   * ```ts
   * const me = await chat.me();
   * console.log(me.status);
   * ```
   */
  me(): Promise<ChatMember>;
  /**
   * Fetches this chat
   * @param options - options for fetch chat
   * @example
   * ```ts
   * const fresh = await chat.fetch();
   * const full = await chat.fetch({ fullInfo: true });
   * ```
   */
  fetch(
    options?: Omit<IFetchOptions, "cache" | "fullInfo"> & { fullInfo?: false },
  ): Promise<Chat>;
  /**
   * Fetches this chat
   * @param options - options for fetch chat
   */
  fetch(
    options?: Omit<IFetchOptions, "cache" | "fullInfo"> & { fullInfo: true },
  ): Promise<ChatFullInfo>;
  /**
   * Fetches this chat
   * @param options - options for fetch chat
   */
  fetch(options?: Omit<IFetchOptions, "cache">): Promise<Chat | ChatFullInfo>;
  /**
   * Retrieves the permissions of a specific member in the chat.
   * @param member - The member object to check permissions for.
   * @param checkAdmin - A flag to check if the member is an admin or creator.
   * @returns The permissions object of the member or null if not available.
   * @example
   * ```ts
   * const permissions = await chat.memberPermissions(userId);
   * if (permissions?.has("deleteMessages")) console.log("Can delete messages");
   * ```
   */
  memberPermissions(
    member: ChatMember | string,
    checkAdmin?: boolean,
  ): Promise<UserPermissions | null>;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const collector = chat.createMessageCollector({ time: 60000, max: 5 });
   * collector.on("collect", (msg) => console.log(msg.content));
   * ```
   */
  createMessageCollector(
    options?: ICollectorOptions<string, Message>,
  ): MessageCollector;
  /**
   * @param options - message collector options
   * @example
   * ```ts
   * const messages = await chat.awaitMessages({ time: 60000, max: 3 });
   * console.log(messages.size);
   * ```
   */
  awaitMessages(
    options?: ICollectorOptions<string, Message> & {
      errors?: string[];
    },
  ): Promise<import("@telegram.ts/collection").Collection<string, Message>>;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * // Add "message_reaction" to allowedUpdates to receive reactions
   * const collector = chat.createReactionCollector({ time: 60000 });
   * collector.on("collect", (reaction) => console.log(reaction.emojiSummary?.added));
   * ```
   */
  createReactionCollector(
    options?: ICollectorOptions<string, MessageReactionUpdated>,
  ): ReactionCollector;
  /**
   * @param options - reaction collector options
   * @example
   * ```ts
   * const reactions = await chat.awaitReactions({ time: 60000, max: 3 });
   * console.log(reactions.size);
   * ```
   */
  awaitReactions(
    options?: ICollectorOptions<string, MessageReactionUpdated> & {
      errors?: string[];
    },
  ): Promise<
    import("@telegram.ts/collection").Collection<string, MessageReactionUpdated>
  >;
  /**
   * Collects only the buttons pressed in this chat.
   * @param options - inline keyboard collector options
   * @example
   * ```ts
   * const collector = chat.createMessageComponentCollector({ time: 60000 });
   * collector.on("collect", async (query) => {
   *   await query.send(`You pressed ${query.data}`);
   * });
   * ```
   */
  createMessageComponentCollector(
    options?: ICollectorOptions<string, CallbackQuery>,
  ): InlineKeyboardCollector;
  /**
   * Sends a text that is still being generated, for example an answer of an AI model. In a private chat the text is shown in a draft while it grows, then it is sent as a regular message; in other chats only the message is sent.
   * @param source - The pieces of the text, for example an async generator
   * @param options - out parameters
   * @returns The whole text, the sent messages and whether the user stopped the generation.
   * @example
   * ```ts
   * async function* generate() {
   *   yield "The answer ";
   *   yield "appears piece by piece.";
   * }
   * await chat.stream(generate());
   * ```
   */
  stream(
    source: MessageStreamSource,
    options?: IMessageStreamOptions,
  ): Promise<IMessageStreamResult>;
  /**
   * Use this method to send text messages.
   * @param text - Text of the message to be sent, 1-4096 characters after entities parsing and media group options
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.send("<b>Hello!</b>", { parseMode: "HTML" });
   * ```
   */
  send(
    text: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    Message & {
      content: string;
    }
  >;
  send(
    text: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        media: ReadonlyArray<
          | InputMediaAudio
          | InputMediaDocument
          | InputMediaLivePhoto
          | InputMediaPhoto
          | InputMediaVideo
        >;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
      },
      "chatId"
    >,
  ): Promise<
    Array<
      | (Message & {
          audio: Audio;
        })
      | (Message & {
          document: Document;
        })
      | (Message & {
          photo: Photo;
        })
      | (Message & {
          livePhoto: LivePhoto;
        })
      | (Message & {
          video: Video;
        })
    >
  >;
  send(
    text:
      | string
      | Omit<
          {
            businessConnectionId?: string;
            chatId: number | string;
            messageThreadId?: string | number;
            directMessagesTopicId?: number;
            media: ReadonlyArray<
              | InputMediaAudio
              | InputMediaDocument
              | InputMediaLivePhoto
              | InputMediaPhoto
              | InputMediaVideo
            >;
            disableNotification?: boolean;
            protectContent?: boolean;
            messageEffectId?: string;
            suggestedPostParameters?: SuggestedPostParameters;
            replyParameters?: ReplyParameters;
          },
          "chatId"
        >,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    | (Message & {
        content: string;
      })
    | Array<
        | (Message & {
            audio: Audio;
          })
        | (Message & {
            document: Document;
          })
        | (Message & {
            photo: Photo;
          })
        | (Message & {
            livePhoto: LivePhoto;
          })
        | (Message & {
            video: Video;
          })
      >
  >;
  /**
   * Send to the current message
   * @param richMessage - The message to be sent
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendRich({ markdown: "# Report\n\nAll tests passed." });
   * ```
   */
  sendRich(
    richMessage: InputRichMessage,
    options?: Omit<
      MethodParameters["sendRichMessage"],
      "richMessage" | "chatId"
    >,
  ): Promise<
    Message & {
      richMessage: RichMessage;
    }
  >;
  /**
   * Verifies a chat on behalf of the organization which is represented by the bot.
   * @param description - Custom description for the verification; 0-70 characters. Must be empty if the organization isn't allowed to provide a custom verification description.
   * @param options - Options for parsing entities in the custom description. Only “text_link” entities are supported.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.verify("Official channel");
   * ```
   */
  verify(
    description?: string,
    options?: Omit<
      MethodParameters["verifyChat"],
      "chatId" | "customDescription"
    >,
  ): Promise<true>;
  /**
   * Removes verification from a chat that is currently verified on behalf of the organization represented by the bot. Returns True on success.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.removeVerification();
   * ```
   */
  removeVerification(): Promise<true>;
  /**
   * Use this method to ban a user in a group, a supergroup or a channel. In the case of supergroups and channels, the user will not be able to return to the chat on their own using invite links, etc., unless unbanned first. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights.
   * @param userId - Unique identifier of the target user
   * @param options - out parameters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.ban(userId, { revokeMessages: true });
   * ```
   */
  ban(
    userId: string | number,
    options?: Omit<
      {
        chatId: number | string;
        userId: string | number;
        untilDate?: number;
        revokeMessages?: boolean;
      },
      "chatId" | "userId"
    >,
  ): Promise<true>;
  /**
   * Use this method to unban a previously banned user in a supergroup or channel. The user will not return to the group or channel automatically, but will be able to join via link, etc. The bot must be an administrator for this to work. By default, this method guarantees that after the call the user is not a member of the chat, but will be able to join it. So if the user is a member of the chat they will also be removed from the chat. If you don't want this, use the parameter only_if_banned.
   * @param userId - Unique identifier of the target user
   * @param onlyIfBanned - Do nothing if the user is not banned
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.unban(userId, true);
   * ```
   */
  unban(userId: string | number, onlyIfBanned?: boolean): Promise<true>;
  /**
   * Use this method to ban a channel chat in a supergroup or a channel. Until the chat is unbanned, the owner of the banned chat won't be able to send messages on behalf of any of their channels. The bot must be an administrator in the supergroup or channel for this to work and must have the appropriate administrator rights.
   * @param senderChatId - Unique identifier of the target sender chat
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.banSenderChat(senderChatId);
   * ```
   */
  banSenderChat(senderChatId: string | number): Promise<true>;
  /**
   * Use this method to unban a previously banned channel chat in a supergroup or channel. The bot must be an administrator for this to work and must have the appropriate administrator rights.
   * @param senderChatId - Unique identifier of the target sender chat
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.unbanSenderChat(senderChatId);
   * ```
   */
  unbanSenderChat(senderChatId: string | number): Promise<true>;
  /**
   * Use this method for your bot to leave this group, supergroup or channel.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.leave();
   * ```
   */
  leave(): Promise<true>;
  /**
   * Use this method to approve a suggested post in a direct messages chat. The bot must have the 'can_post_messages' administrator right in the corresponding channel chat.
   * @param id - Unique identifier for the target direct messages chat.
   * @param sendDate - Point in time (Unix timestamp) when the post is expected to be published; omit if the date has already been specified when the suggested post was created. If specified, then the date must be not more than 2678400 seconds (30 days) in the future.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.approveSuggestedPost(messageId);
   * ```
   */
  approveSuggestedPost(id: number | string, sendDate?: number): Promise<true>;
  /**
   * Use this method to decline a suggested post in a direct messages chat. The bot must have the 'can_manage_direct_messages' administrator right in the corresponding channel chat.
   * @param id - Identifier of a suggested post message to decline.
   * @param comment - Comment for the creator of the suggested post; 0-128 characters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.declineSuggestedPost(messageId, "Please add a picture");
   * ```
   */
  declineSuggestedPost(id: number | string, comment?: string): Promise<true>;
  /**
   * Use this method to get a list of administrators in a chat. Returns an Array of ChatMember objects.
   * @param returnBots - Pass True to additionally receive all bots that are administrators of the chat. By default, bots other than the current bot are omitted.
   * @returns Returns an Array of ChatAdministratorRights objects.
   * @example
   * ```ts
   * const admins = await chat.fetchAdmins();
   * console.log(admins.length);
   * ```
   */
  fetchAdmins(returnBots?: boolean): Promise<ChatAdministratorRights[]>;
  /**
   * Use this method to get the number of members in a chat.
   * @returns Returns Int on success.
   * @example
   * ```ts
   * const count = await chat.membersCount();
   * ```
   */
  membersCount(): Promise<number>;
  /**
   * Use this method to get the list of boosts added to a chat by a user. Requires administrator rights in the chat.
   * @param userId - Unique identifier of the target user.
   * @returns Returns a UserChatBoosts object.
   * @example
   * ```ts
   * const boosts = await chat.fetchUserBoosts(userId);
   * ```
   */
  fetchUserBoosts(userId: number | string): Promise<UserChatBoosts>;
  /**
   * Returns the gifts owned and hosted by a chat.
   * @param options - out parameters.
   * @returns Returns OwnedGifts on success.
   * @example
   * ```ts
   * const gifts = await chat.fetchChatGifts({ limit: 20 });
   * ```
   */
  fetchChatGifts(
    options?: Omit<MethodParameters["getChatGifts"], "chatId">,
  ): Promise<OwnedGifts>;
  /**
   * Use this method to set a new group sticker set for a supergroup. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Use the field can_set_sticker_set ly returned in getChat requests to check if the bot can use this method
   * @param name - Name of the sticker set to be set as the group sticker set.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.setStickerSet("my_stickers_by_bot");
   * ```
   */
  setStickerSet(name: string): Promise<true>;
  /**
   * Use this method to delete a group sticker set from a supergroup. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Use the field can_set_sticker_set ly returned in getChat requests to check if the bot can use this method.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.deleteStickerSet();
   * ```
   */
  deleteStickerSet(): Promise<true>;
  /**
   * Use this method to forward multiple messages of any kind. If some of the specified messages can't be found or forwarded, they are skipped. Service messages and messages with protected content can't be forwarded. Album grouping is kept for forwarded messages.
   * @param messageIds - A list of 1-100 identifiers of messages in the chat fromChatId to forward. The identifiers must be specified in a strictly increasing order
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param options - out parameters
   * @returns On success, an array of MessageId of the sent messages is returned.
   * @example
   * ```ts
   * await chat.forwardMessages([10, 11, 12], chatId);
   * ```
   */
  forwardMessages(
    messageIds: (number | string)[],
    chatId: number | string,
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        fromChatId: number | string;
        messageIds: (string | number)[];
        disableNotification?: boolean;
        protectContent?: boolean;
      },
      "chatId" | "fromChatId" | "messageIds"
    >,
  ): Promise<number[]>;
  /**
   * Use this method to copy messages of any kind. If some of the specified messages can't be found or copied, they are skipped. Service messages, paid media messages, giveaway messages, giveaway winners messages,  and invoice messages can't be copied. A quiz poll can be copied only if the value of the field correctOptionId is known to the bot. The method is analogous to the method forwardMessages, but the copied messages don't have a link to the original message. Album grouping is kept for copied messages.
   * @param messageIds - A list of 1-100 identifiers of messages in the chat fromChatId to copy. The identifiers must be specified in a strictly increasing order
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param options - out parameters
   * @returns On success, an array of MessageId of the sent messages is returned.
   * @example
   * ```ts
   * await chat.copyMessages([10, 11, 12], chatId);
   * ```
   */
  copyMessages(
    messageIds: (number | string)[],
    chatId: number | string,
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        fromChatId: number | string;
        messageIds: (string | number)[];
        disableNotification?: boolean;
        protectContent?: boolean;
        removeCaption?: boolean;
      },
      "chatId" | "fromChatId" | "messageIds"
    >,
  ): Promise<number[]>;
  /**
   * Use this method to delete a message, including service messages, with the following limitations:
   * - A message can only be deleted if it was sent less than 48 hours ago.
   * - Service messages about a supergroup, channel, or forum topic creation can't be deleted.
   * - A dice message in a private chat can only be deleted if it was sent more than 24 hours ago.
   * - Bots can delete outgoing messages in private chats, groups, and supergroups.
   * - Bots can delete incoming messages in private chats.
   * - Bots granted can_post_messages permissions can delete outgoing messages in channels.
   * - If the bot is an administrator of a group, it can delete any message there.
   * - If the bot has can_delete_messages administrator right in a supergroup or a channel, it can delete any message there.
   * - If the bot has can_manage_direct_messages administrator right in a channel, it can delete any message in the corresponding direct messages chat.
   * @param id - Identifier of the message to delete
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.deleteMessage(messageId);
   * ```
   */
  deleteMessage(id: number | string): Promise<true>;
  /**
   * Use this method to delete multiple messages simultaneously.
   * @param ids - A list of 1-100 identifiers of messages to delete. See deleteMessage for limitations on which messages can be deleted
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.deleteMessages([10, 11, 12]);
   * ```
   */
  deleteMessages(ids: (number | string)[]): Promise<true>;
  /**
   * Use this method to delete an ephemeral message. Note that it is not guaranteed that the user will receive the message deletion event, especially if they are offline.
   * @param receiverUserId - Identifier of the user who received the message.
   * @param ephemeralMessageId - Identifier of the ephemeral message to delete.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.deleteEphemeral(userId, ephemeralMessageId);
   * ```
   */
  deleteEphemeral(
    receiverUserId: number | string,
    ephemeralMessageId: number | string,
  ): Promise<true>;
  /**
   * Use this method to edit an ephemeral text message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param content - New text of the message, 1-4096 characters after entity parsing
   * @param options - out parameters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.editEphemeralText("Done ✅", { receiverUserId: userId, ephemeralMessageId });
   * ```
   */
  editEphemeralText(
    content: string,
    options: Omit<
      MethodParameters["editEphemeralMessageText"],
      "text" | "chatId"
    >,
  ): Promise<true>;
  /**
   * Use this method to edit the media of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param media - An object for the new media content of the message. A new file can't be uploaded; use a previously uploaded file via its file_id or specify a URL.
   * @param options - out parameters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.editEphemeralMedia(
   *   { type: "photo", media: "https://example.com/new.jpg" },
   *   { receiverUserId: userId, ephemeralMessageId },
   * );
   * ```
   */
  editEphemeralMedia(
    media: MethodParameters["editEphemeralMessageMedia"]["media"],
    options: Omit<
      MethodParameters["editEphemeralMessageMedia"],
      "media" | "chatId"
    >,
  ): Promise<true>;
  /**
   * Use this method to edit the caption of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param options - out parameters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.editEphemeralCaption({ receiverUserId: userId, ephemeralMessageId, caption: "New caption" });
   * ```
   */
  editEphemeralCaption(
    options: Omit<MethodParameters["editEphemeralMessageCaption"], "chatId">,
  ): Promise<true>;
  /**
   *  Use this method to edit only the reply markup of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param replyMarkup - An object for an inline keyboard.
   * @param options - out parameters
   * @returns Returns True on success.
   * @example
   * ```ts
   * const keyboard = new InlineKeyboardBuilder().text("Done", "done");
   * await chat.editEphemeralReplyMarkup(keyboard, { receiverUserId: userId, ephemeralMessageId });
   * ```
   */
  editEphemeralReplyMarkup(
    replyMarkup: InlineKeyboardMarkup,
    options: Omit<
      MethodParameters["editEphemeralMessageReplyMarkup"],
      "chatId" | "replyMarkup"
    >,
  ): Promise<true>;

  /**
   * Use this method to remove a reaction from a message in a group or a supergroup chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @param options - Options for deleting reaction
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.deleteReaction({ userId });
   * ```
   */
  deleteReaction(options?: {
    /** Identifier of the user whose reaction will be removed, if the reaction was added by a user. */
    userId?: number | string;
    /** Identifier of the chat whose reaction will be removed, if the reaction was added by a chat. */
    actorChatId?: number | string;
  }): Promise<true>;
  /** Use this method to remove up to 10000 recent reactions in a group or a supergroup chat added by a given user or chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @param options - Options for deleting reactions
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.deleteAllReactions({ userId });
   * ```
   */
  deleteAllReactions(options?: {
    /** Identifier of the user whose reaction will be removed, if the reaction was added by a user. */
    userId?: number | string;
    /** Identifier of the chat whose reaction will be removed, if the reaction was added by a chat. */
    actorChatId?: number | string;
  }): Promise<true>;
  /**
   * Use this method to change the bot's menu button in a private chat, or the default menu button.
   * @param menuButton - An object for the bot's new menu button. Defaults to MenuButtonDefault
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.setMenuButton({ type: "commands" });
   * ```
   */
  setMenuButton(
    menuButton?: import("@telegram.ts/types").MenuButton,
  ): Promise<true>;
  /**
   * Use this method to get the current value of the bot's menu button in the private chat.
   * @returns Returns MenuButton on success.
   * @example
   * ```ts
   * const button = await chat.fetchMenuButton();
   * ```
   */
  fetchMenuButton(): Promise<MenuButton>;
  /**
   * Use this method to create a topic in a forum supergroup chat or a private chat with a user. In the case of a supergroup chat the bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator right.
   * @param name - Topic name, 1-128 characters
   * @param options - out parameters
   * @returns Returns information about the created topic as a ForumTopic object.
   * @example
   * ```ts
   * const topic = await chat.createForumTopic("Support");
   * ```
   */
  createForumTopic(
    name: string,
    options?: Omit<
      {
        chatId: number | string;
        name: string;
        iconColor?:
          7322096 | 16766590 | 13338331 | 9367192 | 16749490 | 16478047;
        iconCustomEmojiId?: string;
      },
      "name" | "chatId"
    >,
  ): Promise<ForumTopic>;
  /**
   * Use this method to edit the name of the 'General' topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have can_manage_topics administrator rights.
   * @param name - New topic name, 1-128 characters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.editGeneralForumTopic("Chat");
   * ```
   */
  editGeneralForumTopic(name: string): Promise<true>;
  /**
   * Use this method to close an open 'General' topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.closeGeneralForumTopic();
   * ```
   */
  closeGeneralForumTopic(): Promise<true>;
  /**
   * Use this method to reopen a closed 'General' topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights. The topic will be automatically unhidden if it was hidden.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.reopenGeneralForumTopic();
   * ```
   */
  reopenGeneralForumTopic(): Promise<true>;
  /**
   * Use this method to hide the 'General' topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights. The topic will be automatically closed if it was open.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.hideGeneralForumTopic();
   * ```
   */
  hideGeneralForumTopic(): Promise<true>;
  /**
   * Use this method to unhide the 'General' topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.unhideGeneralForumTopic();
   * ```
   */
  unhideGeneralForumTopic(): Promise<true>;
  /**
   * Use this method to clear the list of pinned messages in a General forum topic. The bot must be an administrator in the chat for this to work and must have the can_pin_messages administrator right in the supergroup.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.unpinAllGeneralForumTopicMessages();
   * ```
   */
  unpinAllGeneralForumTopicMessages(): Promise<true>;
  /**
   * Use this method to set default chat permissions for all members. The bot must be an administrator in the group or a supergroup for this to work and must have the can_restrict_members administrator rights.
   * @param perms - An object for new default chat permissions
   * @param useIndependentChatPermissions - Pass True if chat permissions are set independently. Otherwise, the can_send_other_messages and can_add_web_page_previews permissions will imply the can_send_messages, can_send_audios, can_send_documents, can_send_photos, can_send_videos, can_send_video_notes, and can_send_voice_notes permissions; the can_send_polls permission will imply the can_send_messages permission
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.setPermissions({ sendMessages: true, sendPolls: false });
   * ```
   */
  setPermissions(
    perms: ChatPermissionFlags,
    useIndependentChatPermissions?: boolean,
  ): Promise<true>;
  /**
   * Use this method to create a subscription invite link for a channel chat. The bot must have the can_invite_users administrator rights. The link can be edited using the method editChatSubscriptionInviteLink or revoked using the method revokeChatInviteLink.
   * @param subscriptionPeriod - The number of seconds the subscription will be active for before the next payment. Currently, it must always be 2592000 (30 days)
   * @param subscriptionPrice - The amount of Telegram Stars a user must pay initially and after each subsequent subscription period to be a member of the chat; 1-2500
   * @param name - Invite link name; 0-32 characters
   * @returns Returns the new invite link as a ChatInviteLink object.
   * @example
   * ```ts
   * // 100 stars for 30 days
   * const invite = await chat.createSubscriptionInvite(2592000, 100, "Premium");
   * ```
   */
  createSubscriptionInvite(
    subscriptionPeriod: number,
    subscriptionPrice: number,
    name?: string,
  ): Promise<ChatInviteLink>;
  /**
   * Use this method to edit a subscription invite link created by the bot. The bot must have the can_invite_users administrator rights.
   * @param inviteLink - The invite link to edit
   * @param name - Invite link name; 0-32 characters
   * @returns Returns the edited invite link as a ChatInviteLink object.
   * @example
   * ```ts
   * await chat.editSubscriptionInvite(inviteLink, "Premium");
   * ```
   */
  editSubscriptionInvite(
    inviteLink: string,
    name?: string,
  ): Promise<ChatInviteLink>;
  /**
   * Use this method to generate a new primary invite link for the chat; any previously generated primary link is revoked. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights.
   * @returns Returns the new invite link as String on success.
   * @example
   * ```ts
   * const link = await chat.exportInvite();
   * ```
   */
  exportInvite(): Promise<string>;
  /**
   * Use this method to create an additional invite link for a chat. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. The link can be revoked using the method revokeChatInviteLink.
   * @param options - out parameters
   * @returns Returns the new invite link as ChatInviteLink object.
   * @example
   * ```ts
   * const invite = await chat.createInvite({ name: "For friends", memberLimit: 10 });
   * ```
   */
  createInvite(
    options?: Omit<
      {
        chatId: number | string;
        name?: string;
        expireDate?: number;
        memberLimit?: number;
        createsJoinRequest?: boolean;
      },
      "chatId"
    >,
  ): Promise<ChatInviteLink>;
  /**
   * Use this method to edit a non-primary invite link created by the bot. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights.
   * @param inviteLink - The invite link to edit
   * @param options - out parameters
   * @returns Returns the edited invite link as a ChatInviteLink object.
   * @example
   * ```ts
   * await chat.editInvite(inviteLink, { memberLimit: 50 });
   * ```
   */
  editInvite(
    inviteLink: string,
    options?: Omit<
      {
        chatId: number | string;
        inviteLink: string;
        name?: string;
        expireDate?: number;
        memberLimit?: number;
        createsJoinRequest?: boolean;
      },
      "chatId" | "inviteLink"
    >,
  ): Promise<ChatInviteLink>;
  /**
   * Use this method to revoke an invite link created by the bot. If the primary link is revoked, a new link is automatically generated. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights.
   * @param inviteLink - The invite link to revoke
   * @returns Returns the revoked invite link as ChatInviteLink object.
   * @example
   * ```ts
   * await chat.revokeInvite(inviteLink);
   * ```
   */
  revokeInvite(inviteLink: string): Promise<ChatInviteLink>;
  /**
   * Use this method to set a new profile photo for the chat. Photos can't be changed for private chats. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights.
   * @param photo - New chat photo, uploaded using multipart/form-data
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.setPhoto({ source: { media: "./logo.jpg" } });
   * ```
   */
  setPhoto(photo: MediaDataParam): Promise<true>;
  /**
   * Use this method to delete a chat photo. Photos can't be changed for private chats. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.deletePhoto();
   * ```
   */
  deletePhoto(): Promise<true>;
  /**
   * Use this method to change the title of a chat. Titles can't be changed for private chats. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights.
   * @param title - New chat title, 1-128 characters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.setTitle("Bot developers");
   * ```
   */
  setTitle(title: string): Promise<true>;
  /**
   * Use this method to change the description of a group, a supergroup or a channel. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights.
   * @param description - New chat description, 0-255 characters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.setDescription("Questions about Telegram bots");
   * ```
   */
  setDescription(description?: string): Promise<true>;
  /**
   * Use this method to add a message to the list of pinned messages in a chat. In private chats and channel direct messages chats, all non-service messages can be pinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to pin messages in groups and channels respectively. Returns True on success.
   * @param messageId - Identifier of a message to pin
   * @param options - Options for pinned message
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.pinMessage(messageId, { disableNotification: true });
   * ```
   */
  pinMessage(
    messageId: string | number,
    options?: {
      /** Pass True if it is not necessary to send a notification to all chat members about the new pinned message. Notifications are always disabled in channels and private chats */
      disableNotification?: boolean;
      /** @deprecated Use `disableNotification`, it has the same meaning */
      notification?: boolean;
      /** Unique identifier of the business connection on behalf of which the message will be pinned */
      businessConnectionId?: string;
    },
  ): Promise<true>;
  /**
   * Use this method to remove a message from the list of pinned messages in a chat. In private chats and channel direct messages chats, all messages can be unpinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to unpin messages in groups and channels respectively.
   * @param options - Options for unpinned message
   * @returns Returns True on success.
   * @example
   * ```ts
   * // Without an id the most recent pinned message is unpinned
   * await chat.unpinMessage();
   * ```
   */
  unpinMessage(options?: {
    /** Identifier of the message to unpin. Required if business_connection_id is specified. If not specified, the most recent pinned message (by sending date) will be unpinned */
    messageId?: string | number;
    /** Unique identifier of the business connection on behalf of which the message will be pinned */
    businessConnectionId?: string;
  }): Promise<true>;
  /**
   * Use this method to clear the list of pinned messages in a chat. In private chats and channel direct messages chats, no additional rights are required to unpin all pinned messages. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to unpin all pinned messages in groups and channels respectively.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.unpinAllMessages();
   * ```
   */
  unpinAllMessages(): Promise<true>;
  /**
   * Use this method to send photos.
   * @param photo - Photo to send. Pass a file_id as String to send a photo that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a photo from the Internet, or upload a new photo using multipart/form-data. The photo must be at most 10 MB in size. The photo's width and height must not exceed 10000 in total. Width and height ratio must be at most 20
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendPhoto("https://example.com/cat.jpg", { caption: "A cat" });
   * ```
   */
  sendPhoto(
    photo: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        photo: MediaDataParam;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        hasSpoiler?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "photo" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      photo: Photo[];
    }
  >;
  /**
   * Use this method to send live photos.
   * @param photo - Photo to send. Pass a file_id as String to send a photo that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a photo from the Internet, or upload a new photo using multipart/form-data. The photo must be at most 10 MB in size. The photo's width and height must not exceed 10000 in total. Width and height ratio must be at most 20
   * @param livePhoto - Live photo to send. Pass a file_id as String to send a live photo that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a live photo from the Internet, or upload a new live photo using multipart/form-data. The live photo must be at most 10 MB in size. The live photo's width and height must not exceed 10000 in total. Width and height ratio must be at most 20
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendLivePhoto({ source: { media: "./cat.jpg" } }, { source: { media: "./cat.mp4" } });
   * ```
   */
  sendLivePhoto(
    photo: MediaDataParam,
    livePhoto: MediaDataParam,
    options?: Omit<
      {
        /** Unique identifier of the business connection on behalf of which the message will be sent */
        businessConnectionId?: string;
        /** Unique identifier for the target chat or username of the target channel (in the format @channelusername) */
        chatId: number | string;
        /** Unique identifier for the target message thread (topic) of a forum; for forum supergroups and private chats of bots with forum topic mode enabled only */
        messageThreadId?: number | string;
        /** Identifier of the direct messages topic to which the message will be sent; required if the message is sent to a direct messages chat */
        directMessagesTopicId?: number | string;
        /** Live photo video to send. Pass a file_id as String to send a video that exists on the Telegram servers (recommended) or upload a new video using multipart/form-data. Sending live photos by a URL is currently unsupported. */
        livePhoto: MediaDataParam;
        /** The static photo to send. Pass a file_id as String to send a photo that exists on the Telegram servers (recommended) or upload a new video using multipart/form-data. Sending live photos by a URL is currently unsupported. */
        photo: MediaDataParam;
        /** Video caption (may also be used when resending videos by file_id), 0-1024 characters after entities parsing */
        caption?: string;
        /** Mode for parsing entities in the video caption. See formatting options for more details. */
        parseMode?: ParseMode;
        /** A list of special entities that appear in the caption, which can be specified instead of parse_mode */
        captionEntities?: MessageEntity[];
        /** Pass True, if the caption must be shown above the message media */
        showCaptionAboveMedia?: boolean;
        /** Pass True if the video needs to be covered with a spoiler animation */
        hasSpoiler?: boolean;
        /** Sends the message silently. Users will receive a notification with no sound. */
        disableNotification?: boolean;
        /** Protects the contents of the sent message from forwarding and saving */
        protectContent?: boolean;
        /** Pass True to allow up to 1000 messages per second, ignoring broadcasting limits for a fee of 0.1 Telegram Stars per message. The relevant Stars will be withdrawn from the bot's balance. */
        allowPaidBroadcast?: boolean;
        /** Unique identifier of the message effect to be added to the message; for private chats only */
        messageEffectId?: string;
        /** An object containing the parameters of the suggested post to send; for direct messages chats only. If the message is sent as a reply to another suggested post, then that suggested post is automatically declined. */
        suggestedPostParameters?: SuggestedPostParameters;
        /** Description of the message to reply to */
        replyParameters?: ReplyParameters;
        /** Additional interface options. An object for an inline keyboard, custom reply keyboard, instructions to remove a reply keyboard or to force a reply from the user. */
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "photo" | "livePhoto" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      livePhoto: LivePhoto;
    }
  >;
  /**
   * Use this method to send audio files, if you want Telegram clients to display them in the music player. Your audio must be in the .MP3 or .M4A format. On success, the sent Message is returned. Bots can currently send audio files of up to 50 MB in size, this limit may be changed in the future.
   * @param audio - Audio file to send. Pass a file_id as String to send an audio file that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get an audio file from the Internet, or upload a new one using multipart/form-data
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendAudio({ source: { media: "./song.mp3" } }, { performer: "Artist", title: "Song" });
   * ```
   */
  sendAudio(
    audio: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        audio: MediaDataParam;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        duration?: number;
        performer?: string;
        title?: string;
        thumbnail?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "audio" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      audio: Audio;
    }
  >;
  /**
   * Use this method to send paid media to channel chats.
   * @param media - An Array describing the media to be sent; up to 10 items
   * @param starCount - The number of Telegram Stars that must be paid to buy access to the media
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendPaidMedia([{ type: "photo", media: "https://example.com/photo.jpg" }], 5);
   * ```
   */
  sendPaidMedia(
    media: MethodParameters["sendPaidMedia"]["media"],
    starCount: number,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        starCount: number;
        media: InputPaidMedia[];
        caption?: string;
        parseMode?: ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "media" | "chatId" | "starCount"
    >,
  ): Promise<
    Message & {
      paidMedia: PaidMediaInfo;
    }
  >;
  /**
   * Use this method to send general files.
   * @param document - File to send. Pass a file_id as String to send a file that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a file from the Internet, or upload a new one using multipart/form-data
   * @param options - out parameters
   * @returns On success, the sent Message is returned. Bots can currently send files of any type of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await chat.sendDocument({ source: { media: "./report.pdf" } }, { caption: "Monthly report" });
   * ```
   */
  sendDocument(
    document: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        document: MediaDataParam;
        thumbnail?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        disableContentTypeDetection?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "document" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      document: Document;
    }
  >;
  /**
   * Use this method to send video files, Telegram clients support MPEG4 videos (other formats may be sent as Document).
   * @param video - Video to send. Pass a file_id as String to send a video that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a video from the Internet, or upload a new video using multipart/form-data.
   * @param options - out parameters
   * @returns On success, the sent Message is returned. Bots can currently send video files of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await chat.sendVideo({ source: { media: "./video.mp4" } }, { supportsStreaming: true });
   * ```
   */
  sendVideo(
    video: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        video: MediaDataParam;
        duration?: number;
        width?: number;
        height?: number;
        thumbnail?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        cover?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        startTimestamp?: number;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        hasSpoiler?: boolean;
        supportsStreaming?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "video" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      video: Video;
    }
  >;
  /**
   * Use this method to send animation files (GIF or H.264/MPEG-4 AVC video without sound).
   * @param animation - Animation to send. Pass a file_id as String to send an animation that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get an animation from the Internet, or upload a new animation using multipart/form-data
   * @param options - out parameters
   * @returns On success, the sent Message is returned. Bots can currently send animation files of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await chat.sendAnimation("https://example.com/funny.gif");
   * ```
   */
  sendAnimation(
    animation: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        animation: MediaDataParam;
        duration?: number;
        width?: number;
        height?: number;
        thumbnail?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        showCaptionAboveMedia?: boolean;
        hasSpoiler?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "animation" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      animation: Animation;
    }
  >;
  /**
   * Use this method to send audio files, if you want Telegram clients to display the file as a playable voice message. For this to work, your audio must be in an .OGG file encoded with OPUS, or in .MP3 format, or in .M4A format (other formats may be sent as Audio or Document).
   * @param voice - Audio file to send. Pass a file_id as String to send a file that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a file from the Internet, or upload a new one using multipart/form-data
   * @param options - out parameters
   * @returns On success, the sent Message is returned. Bots can currently send voice messages of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await chat.sendVoice({ source: { media: "./voice.ogg" } });
   * ```
   */
  sendVoice(
    voice: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        voice: MediaDataParam;
        caption?: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        captionEntities?: MessageEntity[];
        duration?: number;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "voice" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      voice: Voice;
    }
  >;
  /**
   * Use this method to send video messages.
   * @param videoNote - Video note to send. Pass a file_id as String to send a video note that exists on the Telegram servers (recommended) or upload a new video using multipart/form-data.. Sending video notes by a URL is currently unsupported
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendVideoNote({ source: { media: "./circle.mp4" } }, { length: 360 });
   * ```
   */
  sendVideoNote(
    videoNote: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        videoNote: MediaDataParam;
        duration?: number;
        length?: number;
        thumbnail?:
          | Buffer
          | import("fs").ReadStream
          | import("buffer").Blob
          | FormData
          | DataView
          | ArrayBuffer
          | Uint8Array
          | string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "videoNote" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      videoNote: VideoNote;
    }
  >;
  /**
   * Use this method to send a message with an HTML widget. Currently, in the production environment, widgets can be sent only to private chats, and sent widgets automatically have protected content and therefore can't be forwarded.
   * @param html - HTML code of the widget, 1-32768 bytes. The code must not exceed 4096 bytes when compressed by zlib with the maximum compression level
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendWidget("<h1>Hello!</h1>", { width: 320, height: 200 });
   * ```
   */
  sendWidget(
    html: string,
    options?: Omit<
      MethodParameters["sendWidget"],
      "html" | "chatId" | "messageThreadId"
    >,
  ): Promise<Message & { widget: Widget }>;
  /**
   * Use this method to send again a shared widget created by the bot. Currently, in the production environment, widgets can be sent only to private chats, and sent widgets automatically have protected content and therefore can't be forwarded.
   * @param widgetId - Unique identifier of the shared widget created by the bot
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendSharedWidget(widgetId);
   * ```
   */
  sendSharedWidget(
    widgetId: string,
    options?: Omit<
      MethodParameters["sendSharedWidget"],
      "widgetId" | "chatId" | "messageThreadId"
    >,
  ): Promise<Message & { widget: Widget & { id: string } }>;
  /**
   * Use this method to send a group of photos, videos, documents or audios as an album. Documents and audio files can be only grouped in an album with messages of the same type.
   * @param media - media
   * @param options - out parameters
   * @returns On success, an array of Messages that were sent is returned.
   * @example
   * ```ts
   * await chat.sendMediaGroup([
   *   { type: "photo", media: "https://example.com/1.jpg", caption: "Album" },
   *   { type: "photo", media: "https://example.com/2.jpg" },
   * ]);
   * ```
   */
  sendMediaGroup(
    media: MethodParameters["sendMediaGroup"]["media"],
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        media: ReadonlyArray<
          | InputMediaAudio
          | InputMediaDocument
          | InputMediaLivePhoto
          | InputMediaPhoto
          | InputMediaVideo
        >;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        replyParameters?: ReplyParameters;
      },
      "media" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Array<
      | (Message & {
          audio: Audio;
        })
      | (Message & {
          document: Document;
        })
      | (Message & {
          photo: Photo;
        })
      | (Message & {
          livePhoto: LivePhoto;
        })
      | (Message & {
          video: Video;
        })
    >
  >;
  /**
   * Use this method to send point on the map.
   * @param latitude - Latitude of the location
   * @param longitude - Longitude of the location
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendLocation(50.4501, 30.5234);
   * ```
   */
  sendLocation(
    latitude: number,
    longitude: number,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        latitude: number;
        longitude: number;
        horizontalAccuracy?: number;
        livePeriod?: number;
        heading?: number;
        proximityAlertRadius?: number;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "chatId" | "messageThreadId" | "latitude" | "longitude"
    >,
  ): Promise<
    Message & {
      location: Location;
    }
  >;
  /**
   * Use this method to send information about a venue.
   * @param latitude - Latitude of the location
   * @param longitude - Longitude of the location
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendVenue(50.4501, 30.5234, {
   *   title: "Coffee shop",
   *   address: "Khreshchatyk St, 1",
   * });
   * ```
   */
  sendVenue(
    latitude: number,
    longitude: number,
    options: Omit<
      MethodParameters["sendVenue"],
      "latitude" | "longitude" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      venue: Venue;
    }
  >;
  /**
   * Use this method to send phone contacts.
   * @param phoneNumber - Contact's phone number
   * @param firstName - Contact's first name
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendContact("+380000000000", "Ann");
   * ```
   */
  sendContact(
    phoneNumber: string,
    firstName: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        phoneNumber: string;
        firstName: string;
        lastName?: string;
        vcard?: string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "chatId" | "phoneNumber" | "firstName"
    >,
  ): Promise<
    Message & {
      contact: Contact;
    }
  >;
  /**
   * Use this method to send a native poll.
   * @param question - Poll question, 1-300 characters
   * @param options - A list of 2-10 answer options
   * @param other - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendPoll("Tabs or spaces?", [{ text: "Tabs" }, { text: "Spaces" }]);
   * ```
   */
  sendPoll(
    question: string,
    options: InputPollOption[],
    other?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        question: string;
        questionParseMode?: ParseMode;
        questionEntities?: MessageEntity[];
        options: InputPollOption[];
        isAnonymous?: boolean;
        type?: "quiz" | "regular";
        allowsMultipleAnswers?: boolean;
        allowsRevoting?: boolean;
        shuffleOptions?: boolean;
        allowAddingOptions?: boolean;
        hideResultsUntilCloses?: boolean;
        correctOptionIds?: number[];
        explanation?: string;
        explanationParseMode?: import("@telegram.ts/types").ParseMode;
        description?: string;
        descriptionParseMode?: import("@telegram.ts/types").ParseMode;
        descriptionEntities?: MessageEntity[];
        explanationEntities?: MessageEntity[];
        openPeriod?: number;
        closeDate?: number;
        isClosed?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "options" | "chatId" | "messageThreadId" | "question"
    >,
  ): Promise<
    Message & {
      poll: Poll;
    }
  >;
  /**
   * Use this method to send a checklist on behalf of a connected business account.
   * @param businessConnectionId - Unique identifier of the business connection on behalf of which the message will be sent.
   * @param checklist - An object for the new checklist.
   * @param options - out parameters.
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendChecklist(businessConnectionId, {
   *   title: "Shopping",
   *   tasks: [{ id: 1, text: "Milk" }],
   * });
   * ```
   */
  sendChecklist(
    businessConnectionId: string,
    checklist: InputChecklist,
    options?: Omit<
      {
        businessConnectionId: string;
        chatId: number | string;
        checklist: InputChecklist;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        replyParameters?: ReplyParameters;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "chatId" | "checklist" | "businessConnectionId"
    >,
  ): Promise<
    Message & {
      checklist: Checklist;
    }
  >;
  /**
   * Use this method to send an animated emoji that will display a random value.
   * @param emoji - Emoji on which the dice throw animation is based. Currently, must be one of "🎲", "🎯", "🏀", "⚽", "🎳", or "🎰". Dice can have values 1-6 for "🎲", "🎯" and "🎳", values 1-5 for "🏀" and "⚽", and values 1-64 for "🎰".
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendDice("🎲");
   * ```
   */
  sendDice(
    emoji: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        emoji?: string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "emoji" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      dice: Dice;
    }
  >;
  /**
   * Use this method when you need to tell the user that something is happening on the bot's side. The status is set for 5 seconds or less (when a message arrives from your bot, Telegram clients clear its typing status).
   * @param action - Type of action to broadcast. Choose one, depending on what the user is about to receive: typing for text messages, upload_photo for photos, record_video or upload_video for videos, record_voice or upload_voice for voice notes, upload_document for general files, choose_sticker for stickers, find_location for location data, record_video_note or upload_video_note for video notes
   * @returns Returns True on success.
   * @example
   * ```ts
   * await chat.sendAction("typing");
   * ```
   */
  sendAction(
    action?:
      | "typing"
      | "upload_photo"
      | "record_video"
      | "upload_video"
      | "record_voice"
      | "upload_voice"
      | "upload_document"
      | "choose_sticker"
      | "find_location"
      | "record_video_note"
      | "upload_video_note",
  ): Promise<true>;
  /**
   * Use this method to send static .WEBP, animated .TGS, or video .WEBM stickers.
   * @param sticker - Sticker to send. Pass a file_id as String to send a file that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a .WEBP sticker from the Internet, or upload a new .WEBP, .TGS, or .WEBM sticker using multipart/form-data. Video and animated stickers can't be sent via an HTTP URL
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendSticker(fileId);
   * ```
   */
  sendSticker(
    sticker: MediaDataParam,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        sticker: MediaDataParam;
        emoji?: string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "sticker" | "chatId" | "messageThreadId"
    >,
  ): Promise<
    Message & {
      sticker: Sticker;
    }
  >;
  /**
   * Use this method to send invoices.
   * @param title - Product name, 1-32 characters
   * @param description - Product description, 1-255 characters
   * @param payload - Bot-defined invoice payload, 1-128 bytes. This will not be displayed to the user, use for your internal processes
   * @param currency - Three-letter ISO 4217 currency code, see more on currencies. Pass “XTR” for payments in Telegram Stars
   * @param prices - Price breakdown, a JSON-serialized list of components (e.g. product price, tax, discount, delivery cost, delivery tax, bonus, etc.). Must contain exactly one item for payments in Telegram Stars
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * // Telegram Stars don't need a provider token
   * await chat.sendInvoice("Coffee", "A cup of coffee", "coffee", "XTR", [
   *   { label: "Coffee", amount: 10 },
   * ]);
   * ```
   */
  sendInvoice(
    title: string,
    description: string,
    payload: string,
    currency: string,
    prices: import("@telegram.ts/types").LabeledPrice[],
    options?: Omit<
      {
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        title: string;
        description: string;
        payload: string;
        providerToken?: string;
        currency: string;
        prices: readonly LabeledPrice[];
        maxTipAmount?: number;
        suggestedTipAmounts?: number[];
        startParameter?: string;
        providerData?: string;
        photoUrl?: string;
        photoSize?: number;
        photoWidth?: number;
        photoHeight?: number;
        needName?: boolean;
        needPhoneNumber?: boolean;
        needEmail?: boolean;
        needShippingAddress?: boolean;
        sendPhoneNumberToProvider?: boolean;
        sendEmailToProvider?: boolean;
        isFlexible?: boolean;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?: InlineKeyboardMarkup;
      },
      | "currency"
      | "description"
      | "title"
      | "chatId"
      | "messageThreadId"
      | "payload"
      | "prices"
    >,
  ): Promise<
    Message & {
      invoice: Invoice;
    }
  >;
  /**
   * Use this method to send a game.
   * @param gameShortName - Short name of the game, serves as the unique identifier for the game. Set up your games via BotFather.
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await chat.sendGame("my_game");
   * ```
   */
  sendGame(
    gameShortName: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: string | number;
        messageThreadId?: string | number;
        gameShortName: string;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        replyParameters?: ReplyParameters;
        replyMarkup?: InlineKeyboardMarkup;
      },
      "chatId" | "messageThreadId" | "gameShortName"
    >,
  ): Promise<
    Message & {
      game: Game;
    }
  >;
  /**
   * Checks if this chat is equal to another chat.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of Chat and are equal based on key properties, otherwise false.
   * @example
   * ```ts
   * if (chat.equals(message.chat)) console.log("The same chat");
   * ```
   */
  equals(other: Chat): boolean;
}

export declare class ChatMember extends Base {
  /**
   * @param client - The client that instantiated this
   * @param chatId - Identifier of the chat
   * @param data - Data about the contains information about one member of a chat
   */
  constructor(
    client: TelegramClient | BaseClient,
    chatId: string | number,
    data: import("@telegram.ts/types").ChatMember,
  );
  /** Identifier of the chat */
  chatId: string;
  /** The member's status in the chat */
  status:
    "creator" | "administrator" | "member" | "restricted" | "left" | "kicked";
  /** Represents the rights of an administrator in a chat */
  permissions: UserPermissions;
  /**
   * @param data - Data about the contains information about one member of a chat
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").ChatMember,
  ): import("@telegram.ts/types").ChatMember;
  /** Information about the user */
  user?: User;
  /** True, if the user's presence in the chat is hidden */
  anonymous: boolean;
  /** Custom title for this user */
  nickName?: string;
  /** Custom tag for this member */
  tag?: string;
  /** True, if the user is a member of the chat at the moment of the request */
  isMember?: boolean;
  /** Date when the user's subscription will expire; Unix time */
  untilUnixTime?: number;
  /** Return the member id */
  get id(): string | null;
  /** Date when the user's subscription will expire, in milliseconds */
  get untilTimestamp(): number | null;
  /** Date the user's subscription will expire */
  get untilAt(): Date | null;
  /**
   * Fetches this ChatMember
   * @example
   * ```ts
   * const fresh = await member.fetch();
   * console.log(fresh?.status);
   * ```
   */
  fetch(): Promise<ChatMember | null>;
  /**
   * Retrieves the permissions of the current member in a specific chat.
   * @param channel - The identifier of the chat channel.
   * @param checkAdmin - A flag to check if the member is an admin or creator.
   * @returns The permissions object of the user in the chat or null if not available.
   * @example
   * ```ts
   * const permissions = await member.permissionsIn(chatId);
   * console.log(permissions?.has("postMessages"));
   * ```
   */
  permissionsIn(
    channel: ChatMember | string,
    checkAdmin?: boolean,
  ): Promise<UserPermissions | null>;
  /**
   * Use this method to ban a user in a group, a supergroup or a channel. In the case of supergroups and channels, the user will not be able to return to the chat on their own using invite links, etc., unless unbanned first. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights.
   * @param options
   * @returns Returns True on success.
   * @example
   * ```ts
   * await member.ban({ revokeMessages: true });
   * ```
   */
  ban(
    options?: Omit<
      {
        chatId: number | string;
        userId: string | number;
        untilDate?: number;
        revokeMessages?: boolean;
      },
      "chatId" | "userId"
    >,
  ): Promise<true>;
  /**
   * Use this method to unban a previously banned user in a supergroup or channel. The user will not return to the group or channel automatically, but will be able to join via link, etc. The bot must be an administrator for this to work. By default, this method guarantees that after the call the user is not a member of the chat, but will be able to join it. So if the user is a member of the chat they will also be removed from the chat. If you don't want this, use the parameter only_if_banned.
   * @param onlyIfBanned - Do nothing if the user is not banned
   * @returns Returns True on success.
   * @example
   * ```ts
   * await member.unban(true);
   * ```
   */
  unban(onlyIfBanned?: boolean): Promise<true>;
  /**
   * Use this method to ban a channel chat in a supergroup or a channel. Until the chat is unbanned, the owner of the banned chat won't be able to send messages on behalf of any of their channels. The bot must be an administrator in the supergroup or channel for this to work and must have the appropriate administrator rights.
   * @param senderChatId - Unique identifier of the target sender chat
   * @returns Returns True on success.
   * @example
   * ```ts
   * await member.banSenderChat(senderChatId);
   * ```
   */
  banSenderChat(senderChatId: string | number): Promise<true>;
  /**
   * Use this method to unban a previously banned channel chat in a supergroup or channel. The bot must be an administrator for this to work and must have the appropriate administrator rights.
   * @param senderChatId - Unique identifier of the target sender chat
   * @returns Returns True on success.
   * @example
   * ```ts
   * await member.unbanSenderChat(senderChatId);
   * ```
   */
  unbanSenderChat(senderChatId: string | number): Promise<true>;
  /**
   * Use this method to restrict a user in a supergroup. The bot must be an administrator in the supergroup for this to work and must have the appropriate administrator rights. Pass True for all permissions to lift restrictions from a user. Returns True on success.
   * @param perms - An object for new user permissions
   * @param options - out parameters
   * @returns Returns True on success.
   * @example
   * ```ts
   * // Mute for an hour
   * await member.restrict({ sendMessages: false }, { untilDate: Math.floor(Date.now() / 1000) + 3600 });
   * ```
   */
  restrict(
    perms: ChatPermissionFlags,
    options?: Omit<
      {
        chatId: number | string;
        userId: string | number;
        permissions: ChatPermissionFlags;
        useIndependentChatPermissions?: boolean;
        untilDate?: number;
      },
      "chatId" | "userId" | "permissions"
    >,
  ): Promise<true>;
  /**
   * Use this method to promote or demote a user in a supergroup or a channel. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Pass False for all boolean parameters to demote a user.
   * @param persm - The administrator rights, pass `false` for all of them to demote the user
   * @param isAnonymous - Pass True if the administrator's presence in the chat is hidden
   * @returns Returns True on success.
   * @example
   * ```ts
   * await member.promote({ pinMessages: true, inviteUsers: true });
   * ```
   */
  promote(persm: UserPermissionFlags, isAnonymous?: boolean): Promise<true>;
  /**
   * Use this method to set a custom title for an administrator in a supergroup promoted by the bot.
   * @param name - New custom title for the administrator; 0-16 characters, emoji are not allowed
   * @returns Returns True on success.
   * @example
   * ```ts
   * await member.setNikeName("Helper");
   * ```
   */
  setNikeName(name: string): Promise<true>;
  /**
   * Use this method to set a custom tag for a member of a supergroup.
   * @param tag - New tag for the member; 0-32 characters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await member.setTag("Designer");
   * ```
   */
  setTag(tag?: string): Promise<true>;
  /**
   * Fetches the list of boosts the member added to the chat. Requires administrator rights in the chat.
   * Rejects with `USER_ID_NOT_AVAILABLE` if the member has no user.
   * @returns Returns a UserChatBoosts object.
   * @example
   * ```ts
   * const { count } = await member.fetchBoosts();
   * console.log(`${member.user?.firstName} boosted the chat ${count} times`);
   * ```
   */
  fetchBoosts(): Promise<UserChatBoosts>;
  /**
   * Removes the member's reaction from a message. The bot must have the 'can_delete_messages' administrator right in the chat.
   * Rejects with `USER_ID_NOT_AVAILABLE` if the member has no user.
   * @param messageId - Identifier of the target message
   * @returns Returns True on success.
   * @example
   * ```ts
   * await member.deleteReaction(message.id);
   * ```
   */
  deleteReaction(messageId: string | number): Promise<true>;
  /**
   * Removes up to 10000 recent reactions of the member in the chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * Rejects with `USER_ID_NOT_AVAILABLE` if the member has no user.
   * @returns Returns True on success.
   */
  deleteAllReactions(): Promise<true>;
  /**
   * Checks if this member is equal to another member.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of ChatMember and are equal based on key properties, otherwise false.
   * @example
   * ```ts
   * console.log(member.equals(otherMember));
   * ```
   */
  equals(other: ChatMember): boolean;
}

export type UserResolvable = ChatMember | Message | User | string | number;

export declare class UserManager extends BaseManager<User, ApiUser> {
  /**
   * @param client - The client instance.
   * @param iterable - Data iterable.
   * @param options - Options for save cached.
   */
  constructor(
    client: TelegramClient | BaseClient,
    iterable: ApiUser[],
    options?: ICachedOptions<User>,
  );
  /**
   * Resolves a user from a ChatMember, Message, User or user ID.
   * @param user - The ChatMember, Message, User or user ID to resolve.
   * @returns The resolved User instance or null if not found.
   * @example
   * ```ts
   * const author = client.users.resolve(msg);
   * ```
   */
  override resolve(user: UserResolvable): User | null;
  /**
   * Resolves the user ID from a ChatMember, Message, User or user ID.
   * @param user - The ChatMember, Message, User or user ID to resolve.
   * @returns The resolved user ID or null if not found.
   * @example
   * ```ts
   * const id = client.users.resolveId(msg);
   * ```
   */
  override resolveId(user: any): string | null;
  /**
   * Fetches a user by ID, optionally caching the result.
   * @param user - The ChatMember, Message, or user ID to fetch.
   * @param options - Options for fetching.
   * @returns The fetched User instance.
   * @example
   * ```ts
   * const user = await client.users.fetch(userId);
   * const full = await client.users.fetch(userId, { fullInfo: true });
   * ```
   */
  fetch(
    user: ChatMember | Message | string,
    options?: Omit<IFetchOptions, "fullInfo"> & { fullInfo?: false },
  ): Promise<User>;
  /**
   * Fetches a user by ID, optionally caching the result.
   * @param user - The ChatMember, Message, or user ID to fetch.
   * @param options - Options for fetching.
   * @returns The fetched ChatFullInfo instance.
   */
  fetch(
    user: ChatMember | Message | string,
    options?: Omit<IFetchOptions, "fullInfo"> & { fullInfo: true },
  ): Promise<ChatFullInfo>;
  /**
   * Fetches a user by ID, optionally caching the result.
   * @param user - The ChatMember, Message, or user ID to fetch.
   * @param options - Options for fetching.
   * @returns The fetched User or ChatFullInfo instance.
   */
  fetch(
    user: ChatMember | Message | string,
    options?: IFetchOptions,
  ): Promise<User | ChatFullInfo>;
  /**
   * Fetches multiple users at once.
   * @param users - Array of users to fetch.
   * @param options - Options for fetching.
   * @returns Array of fetched users (nulls for failed fetches).
   * @example
   * ```ts
   * const users = await client.users.fetchMany(["123456789", "987654321"]);
   * ```
   */
  fetchMany(
    users: UserResolvable[],
    options?: Omit<IFetchOptions, "fullInfo"> & { fullInfo?: false },
  ): Promise<(User | null)[]>;
  /**
   * Fetches multiple users at once.
   * @param users - Array of users to fetch.
   * @param options - Options for fetching.
   * @returns Array of fetched users (nulls for failed fetches).
   */
  fetchMany(
    users: UserResolvable[],
    options?: Omit<IFetchOptions, "fullInfo"> & { fullInfo: true },
  ): Promise<(ChatFullInfo | null)[]>;
  /**
   * Fetches multiple users at once.
   * @param users - Array of users to fetch.
   * @param options - Options for fetching.
   * @returns Array of fetched users (nulls for failed fetches).
   */
  fetchMany(
    users: UserResolvable[],
    options?: IFetchOptions,
  ): Promise<(User | ChatFullInfo | null)[]>;
}

export type ChatResolvable = ChatMember | Message | Chat | string | number;

export declare class ChatManager extends BaseManager<Chat, ApiChat> {
  /**
   * @param client - The client instance.
   * @param iterable - Data iterable.
   * @param options - Options for save cached.
   */
  constructor(
    client: TelegramClient | BaseClient,
    iterable: ApiChat[],
    options?: ICachedOptions<Chat>,
  );
  /**
   * Resolves a chat object.
   * @param chat - The chat instance, ChatMember, Message, Chat or ID.
   * @returns - The resolved chat object or null if not found.
   * @example
   * ```ts
   * const chat = client.chats.resolve(msg);
   * ```
   */
  override resolve(chat: ChatResolvable): Chat | null;
  /**
   * Fetches a chat object from the API.
   * @param chat - The ChatMember, Message, Chat or chat ID for fetch.
   * @param options - Additional options.
   * @returns The fetched chat object.
   * @example
   * ```ts
   * const chat = await client.chats.fetch(chatId);
   * const full = await client.chats.fetch(chatId, { fullInfo: true });
   * ```
   */
  fetch(
    chat: ChatResolvable,
    options?: Omit<IFetchOptions, "fullInfo"> & { fullInfo?: false },
  ): Promise<Chat>;
  /**
   * Fetches a chat object from the API.
   * @param chat - The ChatMember, Message, Chat or chat ID for fetch.
   * @param options - Additional options.
   * @returns The fetched ChatFullInfo object.
   */
  fetch(
    chat: ChatResolvable,
    options?: Omit<IFetchOptions, "fullInfo"> & { fullInfo: true },
  ): Promise<ChatFullInfo>;
  /**
   * Fetches a chat object from the API.
   * @param chat - The ChatMember, Message, Chat or chat ID for fetch.
   * @param options - Additional options.
   * @returns The fetched chat or full chat info object.
   */
  fetch(
    chat: ChatResolvable,
    options?: IFetchOptions,
  ): Promise<Chat | ChatFullInfo>;
  /**
   * Fetches multiple chats at once.
   * @param chats - Array of chats to fetch.
   * @param options - Options for fetching.
   * @returns Array of fetched chats (nulls for failed fetches).
   * @example
   * ```ts
   * const chats = await client.chats.fetchMany(["-1001234567890", "-1009876543210"]);
   * ```
   */
  fetchMany(
    chats: ChatResolvable[],
    options?: Omit<IFetchOptions, "fullInfo"> & { fullInfo?: false },
  ): Promise<(Chat | null)[]>;
  /**
   * Fetches multiple chats at once.
   * @param chats - Array of chats to fetch.
   * @param options - Options for fetching.
   * @returns Array of fetched chats (nulls for failed fetches).
   */
  fetchMany(
    chats: ChatResolvable[],
    options?: Omit<IFetchOptions, "fullInfo"> & { fullInfo: true },
  ): Promise<(ChatFullInfo | null)[]>;
  /**
   * Fetches multiple chats at once.
   * @param chats - Array of chats to fetch.
   * @param options - Options for fetching.
   * @returns Array of fetched chats (nulls for failed fetches).
   */
  fetchMany(
    chats: ChatResolvable[],
    options?: IFetchOptions,
  ): Promise<(Chat | ChatFullInfo | null)[]>;
}

export declare class BusinessConnection extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the connection of the bot with a business account
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").BusinessConnection,
  );
  /** Unique identifier of the business connection */
  id: string;
  /** Business account user that created the business connection */
  user: User;
  /** Identifier of a private chat with the user who created the business connection */
  userChatId: string;
  /** Date the connection was established in Unix time */
  createdUnixTime: number;
  /** Permissions of the business bot */
  permissions?: BusinessPermissions;
  /** True, if the connection is active */
  enabled: boolean;
  /** Return the timestamp connection was established, in milliseconds */
  get createdTimestamp(): number;
  /** Date the connection was established */
  get createdAt(): Date;
  /**
   * Fetches the current state of the business connection, for example whether it is still enabled and which rights the bot has.
   * @returns Returns the fetched BusinessConnection.
   * @example
   * ```ts
   * const fresh = await connection.fetch();
   * if (!fresh.enabled) console.log("The business account disconnected the bot");
   * ```
   */
  fetch(): Promise<BusinessConnection>;
  /**
   * Use this method to send text messages.
   * @param text - Text of the message to be sent, 1-4096 characters after entities parsing and media group options
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await connection.send("Your order is ready!");
   * ```
   */
  send(
    text: string,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    Message & {
      content: string;
    }
  >;
  send(
    text: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        media: ReadonlyArray<
          | InputMediaAudio
          | InputMediaDocument
          | InputMediaLivePhoto
          | InputMediaPhoto
          | InputMediaVideo
        >;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
      },
      "chatId"
    >,
  ): Promise<
    Array<
      | (Message & {
          audio: Audio;
        })
      | (Message & {
          document: Document;
        })
      | (Message & {
          photo: Photo;
        })
      | (Message & {
          livePhoto: LivePhoto;
        })
      | (Message & {
          video: Video;
        })
    >
  >;
  send(
    text:
      | string
      | Omit<
          {
            businessConnectionId?: string;
            chatId: number | string;
            messageThreadId?: string | number;
            directMessagesTopicId?: number;
            media: ReadonlyArray<
              | InputMediaAudio
              | InputMediaDocument
              | InputMediaLivePhoto
              | InputMediaPhoto
              | InputMediaVideo
            >;
            disableNotification?: boolean;
            protectContent?: boolean;
            messageEffectId?: string;
            suggestedPostParameters?: SuggestedPostParameters;
            replyParameters?: ReplyParameters;
          },
          "chatId"
        >,
    options?: Omit<
      {
        businessConnectionId?: string;
        chatId: number | string;
        messageThreadId?: string | number;
        directMessagesTopicId?: number;
        text: string;
        parseMode?: import("@telegram.ts/types").ParseMode;
        entities?: MessageEntity[];
        linkPreviewOptions?: import("@telegram.ts/types").LinkPreviewOptions;
        disableNotification?: boolean;
        protectContent?: boolean;
        messageEffectId?: string;
        suggestedPostParameters?: SuggestedPostParameters;
        replyParameters?: ReplyParameters;
        replyMarkup?:
          | InlineKeyboardMarkup
          | ReplyKeyboardMarkup
          | ReplyKeyboardRemove
          | ForceReply;
      },
      "text" | "chatId"
    >,
  ): Promise<
    | (Message & {
        content: string;
      })
    | Array<
        | (Message & {
            audio: Audio;
          })
        | (Message & {
            document: Document;
          })
        | (Message & {
            photo: Photo;
          })
        | (Message & {
            livePhoto: LivePhoto;
          })
        | (Message & {
            video: Video;
          })
      >
  >;
  /**
   * Send to the current message
   * @param richMessage - The message to be sent
   * @param options - out parameters
   * @returns On success, the sent Message is returned.
   * @example
   * ```ts
   * await connection.sendRich({ markdown: "# Order\n\nIt is **ready**." });
   * ```
   */
  sendRich(
    richMessage: InputRichMessage,
    options?: Omit<
      MethodParameters["sendRichMessage"],
      "richMessage" | "chatId"
    >,
  ): Promise<
    Message & {
      richMessage: RichMessage;
    }
  >;
  /**
   * Marks incoming message as read on behalf of a business account. Requires the can_read_messages business bot right.
   * @param messageId - Unique identifier of the message to mark as read.
   * @param chatId - Unique identifier of the chat in which the message was received. The chat must have been active in the last 24 hours.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.readMessage(messageId, chatId);
   * ```
   */
  readMessage(
    messageId: string | number,
    chatId?: string | number,
  ): Promise<true>;
  /**
   * Posts a story on behalf of a managed business account. Requires the can_manage_stories business bot right.
   * @param content - Content of the story.
   * @param activePeriod - Period after which the story is moved to the archive, in seconds; must be one of 6 * 3600, 12 * 3600, 86400, or 2 * 86400.
   * @param options - out parameters.
   * @returns Returns Story on success.
   * @example
   * ```ts
   * const story = await connection.postStory({ type: "photo", photo: createReadStream("./story.jpg") }, 86400);
   * ```
   */
  postStory(
    content: InputStoryContent,
    activePeriod: number,
    options?: Omit<
      MethodParameters["postStory"],
      "businessConnectionId" | "content" | "activePeriod"
    >,
  ): Promise<Story>;
  /**
   * Reposts a story on behalf of a business account from another business account. Both business accounts must be managed by the same bot, and the story on the source account must have been posted (or reposted) by the bot. Requires the can_manage_stories business bot right for both business accounts.
   * @param options - out parameters.
   * @returns Returns Story on success.
   * @example
   * ```ts
   * await connection.repostStory({ fromChatId: 123456789, fromStoryId: 1, activePeriod: 86400 });
   * ```
   */
  repostStory(
    options: Omit<MethodParameters["repostStory"], "businessConnectionId">,
  ): Promise<Story>;
  /**
   * Sends a gift to the given user or channel chat. The gift can't be converted to Telegram Stars by the receive.
   * @param giftId - Identifier of the gift.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.sendGift(giftId, { text: "Thank you!" });
   * ```
   */
  sendGift(
    giftId: string,
    options?: Omit<MethodParameters["sendGift"], "giftId" | "userId">,
  ): Promise<true>;
  /**
   * Gifts a Telegram Premium subscription to the given user.
   * @param monthCount - Number of months the Telegram Premium subscription will be active for the user; must be one of 3, 6, or 12.
   * @param starCount - Number of Telegram Stars to pay for the Telegram Premium subscription; must be 1000 for 3 months, 1500 for 6 months, and 2500 for 12 months.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.giftPremiumSubscription(3, 1000, { text: "Enjoy!" });
   * ```
   */
  giftPremiumSubscription(
    monthCount: 3 | 6 | 12,
    starCount: 1000 | 1500 | 2500,
    options?: Omit<
      MethodParameters["giftPremiumSubscription"],
      "monthCount" | "starCount" | "userId"
    >,
  ): Promise<true>;
  /**
   * Stores a message that can be sent by a user of a Mini App.
   * @param result - An object describing the message to be sent.
   * @param options - out parameters.
   * @returns Returns a PreparedInlineMessage object.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.text("Join us!");
   * const prepared = await connection.saveInlineMessage(
   *   InlineQueryResultBuilder.article("1", "Invitation", content),
   *   { allowUserChats: true },
   * );
   * ```
   */
  saveInlineMessage(
    result: InlineQueryResult,
    options?: Omit<
      MethodParameters["savePreparedInlineMessage"],
      "userId" | "result"
    >,
  ): Promise<PreparedInlineMessage>;
  /**
   * Stores a keyboard button that can be used by a user within a Mini App.
   * @param button - An object describing the button to be saved. The button must be of the type request_users, request_chat, or request_managed_bot.
   * @returns Returns a unique identifier of the keyboard button.
   * @example
   * ```ts
   * const id = await connection.saveKeyboardButton(KeyboardBuilder.requestManagedBot("Create a bot", 1));
   * ```
   */
  saveKeyboardButton(
    button: MethodParameters["savePreparedKeyboardButton"]["button"],
  ): Promise<string>;
  /**
   * Allows the bot to cancel or re-enable extension of a subscription paid in Telegram Stars.
   * @param telegramPaymentChargeId - Telegram payment identifier for the subscription.
   * @param isCanceled - Pass True to cancel extension of the user subscription; the subscription must be active up to the end of the current subscription period. Pass False to allow the user to re-enable a subscription that was previously canceled by the bot.
   * @returns Returns True on success.
   * @example
   * ```ts
   * // Cancel the renewal of the subscription
   * await connection.setStarSubscription(paymentId, true);
   * ```
   */
  setStarSubscription(
    telegramPaymentChargeId: string,
    isCanceled: boolean,
  ): Promise<true>;
  /**
   * Changes the emoji status for a given user that previously allowed the bot to manage their emoji status via the Mini App method requestEmojiStatusAccess.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.setEmojiStatus({ emojiStatusCustomEmojiId: customEmojiId });
   * ```
   */
  setEmojiStatus(options?: {
    /** Custom emoji identifier of the emoji status to set. Pass an empty string to remove the status. */
    emojiStatusCustomEmojiId?: string;
    /** Expiration date of the emoji status, if any */
    emojiStatusExpirationDate?: number;
  }): Promise<true>;
  /**
   * Changes the first and last name of a managed business account. Requires the can_change_name business bot right. Returns True on success.
   * @param firstName - The new value of the first name for the business account; 1-64 characters.
   * @param lastName - The new value of the last name for the business account; 0-64 characters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.setAccountName("Coffee", "Shop");
   * ```
   */
  setAccountName(firstName: string, lastName?: string): Promise<true>;
  /**
   * Changes the username of a managed business account. Requires the can_change_username business bot right. Returns True on success.
   * @param username - The new value of the username for the business account; 0-32 characters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.setAccountUsername("coffee_shop");
   * ```
   */
  setAccountUsername(username?: string): Promise<true>;
  /**
   * Changes the bio of a managed business account. Requires the can_change_bio business bot right.
   * @param bio - The new value of the bio for the business account; 0-140 characters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.setAccountBio("Open from 8:00 to 20:00");
   * ```
   */
  setAccountBio(bio?: string): Promise<true>;
  /**
   * Changes the profile photo of a managed business account. Requires the can_edit_profile_photo business bot right.
   * @param photo - The new profile photo to set.
   * @param isPublic - Pass True to set the public photo, which will be visible even if the main photo is hidden by the business account's privacy settings. An account can have only one public photo.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.setAccountProfilePhoto({ type: "static", photo: createReadStream("./logo.jpg") });
   * ```
   */
  setAccountProfilePhoto(
    photo: MethodParameters["setBusinessAccountProfilePhoto"]["photo"],
    isPublic?: boolean,
  ): Promise<true>;
  /**
   * Removes the current profile photo of a managed business account. Requires the can_edit_profile_photo business bot right.
   * @param isPublic - Pass True to remove the public photo, which is visible even if the main photo is hidden by the business account's privacy settings. After the main photo is removed, the previous profile photo (if present) becomes the main photo.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.deleteAccountProfilePhoto();
   * ```
   */
  deleteAccountProfilePhoto(isPublic?: boolean): Promise<true>;
  /**
   * Changes the privacy settings pertaining to incoming gifts in a managed business account. Requires the can_change_gift_settings business bot right.
   * @param showGiftButton - Pass True, if a button for sending a gift to the user or by the business account must always be shown in the input field.
   * @param acceptedGiftTypes - Types of gifts accepted by the business account
   *  Returns True on success.
   * @example
   * ```ts
   * await connection.setAccountGiftSettings(true, {
   *   unlimited_gifts: true,
   *   limited_gifts: true,
   *   unique_gifts: true,
   *   premium_subscription: false,
   * });
   * ```
   */
  setAccountGiftSettings(
    showGiftButton: boolean,
    acceptedGiftTypes: MethodParameters["setBusinessAccountGiftSettings"]["acceptedGiftTypes"],
  ): Promise<true>;
  /**
   * Returns the amount of Telegram Stars owned by a managed business account. Requires the can_view_gifts_and_stars business bot right.
   * @returns Returns StarAmount on success.
   * @example
   * ```ts
   * const balance = await connection.fetchAccountStarBalance();
   * console.log(balance.amount);
   * ```
   */
  fetchAccountStarBalance(): Promise<StarAmount>;
  /**
   * Returns the gifts received and owned by a managed business account. Requires the can_view_gifts_and_stars business bot right.
   * @param options - out parameters.
   * @returns Returns OwnedGifts on success.
   * @example
   * ```ts
   * const gifts = await connection.fetchAccountGifts({ limit: 20 });
   * ```
   */
  fetchAccountGifts(
    options?: Omit<
      MethodParameters["getBusinessAccountGifts"],
      "businessConnectionId"
    >,
  ): Promise<OwnedGifts>;
  /**
   * Converts a given regular gift to Telegram Stars. Requires the can_convert_gifts_to_stars business bot right.
   * @param ownedGiftId - Unique identifier of the regular gift that should be converted to Telegram Stars.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.convertGiftsToStars(ownedGiftId);
   * ```
   */
  convertGiftsToStars(ownedGiftId: string): Promise<true>;
  /**
   * Deletes a regular gift owned by the business account without receiving Telegram Stars for it. Requires the can_convert_gifts_to_stars business bot right. The gift can be deleted only if it isn't limited and wasn't refunded.
   * @param ownedGiftId - Unique identifier of the regular gift that should be deleted.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.deleteGift(ownedGiftId);
   * ```
   */
  deleteGift(ownedGiftId: string): Promise<true>;
  /**
   * Upgrades a given regular gift to a unique gift. Requires the can_transfer_and_upgrade_gifts business bot right. Additionally requires the can_transfer_stars business bot right if the upgrade is paid.
   * @param ownedGiftId - Unique identifier of the regular gift that should be upgraded to a unique one.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.upgradeGift(ownedGiftId, { keepOriginalDetails: true });
   * ```
   */
  upgradeGift(
    ownedGiftId: string,
    options?: Omit<
      MethodParameters["upgradeGift"],
      "businessConnectionId" | "ownedGiftId"
    >,
  ): Promise<true>;
  /**
   * Transfers an owned unique gift to another user. Requires the can_transfer_and_upgrade_gifts business bot right. Requires can_transfer_stars business bot right if the transfer is paid.
   * @param options - out parameters.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.transferGift({ ownedGiftId, newOwnerChatId: 123456789, starCount: 25 });
   * ```
   */
  transferGift(
    options: Omit<MethodParameters["transferGift"], "businessConnectionId">,
  ): Promise<true>;
  /**
   * Transfers Telegram Stars from the business account balance to the bot's balance. Requires the can_transfer_stars business bot right.
   * @param starCount - Number of Telegram Stars to transfer; 1-10000.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.transferAccountStars(100);
   * ```
   */
  transferAccountStars(starCount: number): Promise<true>;
  /**
   * Delete messages on behalf of a business account. Requires the can_delete_outgoing_messages business bot right to delete messages sent by the bot itself, or the can_delete_all_messages business bot right to delete any message.
   * @param messageIds - A list of 1-100 identifiers of messages to delete. All messages must be from the same chat. See deleteMessage for limitations on which messages can be deleted.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.deleteMessages([10, 11, 12]);
   * ```
   */
  deleteMessages(messageIds: (string | number)[]): Promise<true>;
  /**
   * Verifies a user on behalf of the organization which is represented by the bot.
   * @param description - Custom description for the verification; 0-70 characters. Must be empty if the organization isn't allowed to provide a custom verification description.
   * @param options - Options for parsing entities in the custom description. Only “text_link” entities are supported.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.verify("Official shop");
   * ```
   */
  verify(
    description?: string,
    options?: Omit<
      MethodParameters["verifyUser"],
      "userId" | "customDescription"
    >,
  ): Promise<true>;
  /**
   * Removes verification from a user who is currently verified on behalf of the organization represented by the bot.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await connection.removeVerification();
   * ```
   */
  removeVerification(): Promise<true>;
}

export declare class BusinessMessagesDeleted extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the received when messages are deleted from a connected business account
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").BusinessMessagesDeleted,
  );
  /** Unique identifier of the business connection */
  id: string;
  /** Information about a chat in the business account. The bot may not have access to the chat or the corresponding user */
  chat: Chat;
  /** The list of identifiers of deleted messages in the chat of the business account */
  ids: string[];
  /**
   * Makes the class iterable, returning each messages identifiers
   * @example
   * ```ts
   * for (const id of deleted) console.log("Deleted message", id);
   * ```
   */
  [Symbol.iterator](): IterableIterator<string>;
}

export declare class ReactionCount {
  /** @param data - Data about the eepresents a reaction added to a message along with the number of times it was added */
  constructor(data: import("@telegram.ts/types").ReactionCount);
  /** Number of times the reaction was added */
  totalCount: number;
  /** Type of the reaction */
  type: ReactionType;
}

export declare class MessageReactionCountUpdated extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents reaction changes on a message with anonymous reactions
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").MessageReactionCountUpdated,
  );
  /** Unique message identifier inside the chat */
  id: string;
  /** The chat containing the message */
  chat: Chat;
  /** List of reactions that are present on the message */
  reactions: ReactionCount[];
  /** Date of the change in Unix time */
  createdUnixTime: number;
  /** Return the timestamp change, in milliseconds */
  get createdTimestamp(): number;
  /** Date of the change */
  get createdAt(): Date;
}

export declare class InlineQuery extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents an incoming inline query. When the user sends an empty query, your bot could return some default or trending results
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").InlineQuery,
  );
  /** Unique identifier for this query */
  id: string;
  /** Sender */
  author: User;
  /** Text of the query (up to 256 characters) */
  query: string;
  /**  Offset of the results to be returned, can be controlled by the bot */
  offset: string;
  /** Type of the chat from which the inline query was sent. Can be either “sender” for a private chat with the inline query sender, “private”, “group”, “supergroup”, or “channel”. The chat type should be always known for requests sent from official clients and most third-party clients, unless the request was sent from a secret chat */
  type?: "group" | "channel" | "private" | "supergroup" | "sender";
  /** Sender location, only for bots that request user location */
  location?: Location;
  /**
   * Use this method to send answers to an inline query.
   * @param results - An array of results for the inline query
   * @param options - out parameters
   * @returns On success, True is returned.
   * @example
   * ```ts
   * client.on("inlineQuery", async (query) => {
   *   const content = InputMessageContentBuilder.text(`You typed: ${query.query}`);
   *   await query.answerQuery([InlineQueryResultBuilder.article("1", "Echo", content)], { cacheTime: 0 });
   * });
   * ```
   */
  answerQuery(
    results: readonly InlineQueryResult[],
    options?: Omit<
      {
        inlineQueryId: string;
        results: readonly InlineQueryResult[];
        cacheTime?: number;
        isPersonal?: boolean;
        nextOffset?: string;
        button?: InlineQueryResultsButton;
      },
      "results" | "inlineQueryId"
    >,
  ): Promise<true>;
}

export class MessageGenerationStopped extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - update about a user stopping message generation.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").MessageGenerationStopped,
  );
  /** Unique identifier of the message draft which was stopped */
  draftId: number;
  /** Chat in which the message is generated */
  chat: Chat;
  /** Unique identifier of the message thread in which the message is generated */
  messageThreadId?: number;
  /**
   * Use this method to stream a partial message to a user while the message is being generated; supported only for bots with forum topic mode enabled.
   * @param text - Text of the message to be sent, 1-4096 characters after entities parsing
   * @param options - out parameters
   * @returns Returns True on success.
   * @example
   * ```ts
   * await stopped.sendDraft("Generation is stopped");
   * ```
   */
  sendDraft(
    text: string,
    options?: Omit<
      MethodParameters["sendMessageDraft"],
      "text" | "chatId" | "draftId" | "messageThreadId"
    >,
  ): Promise<true>;
  /**
   * Use this method to stream a partial rich message to a user while the message is being generated. Note that the streamed draft is ephemeral and acts as a temporary 30-second preview - once the output is finalized, you must call sendRichMessage with the complete message to persist it in the user's chat.
   * @param richMessage - The partial message to be streamed
   * @param draftId - Unique identifier of the message draft; must be non-zero. Changes to drafts with the same identifier are animated.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await stopped.sendRichDraft({ markdown: "**Generation is stopped**" }, 1);
   * ```
   */
  sendRichDraft(richMessage: InputRichMessage, draftId: number): Promise<true>;
}

export declare class ManagedBotUpdated extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the creation, token update, or owner update of a bot that is managed by the current bot.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ManagedBotUpdated,
  );
  /** User that created the bot */
  author: User;
  /** Information about the bot. */
  bot: User;
  /**
   * Use this method to get the token of a managed bot.
   * @returns the token as String on success.
   * @example
   * ```ts
   * const token = await managedBot.fetchBotToken();
   * ```
   */
  fetchBotToken(): Promise<string>;
  /**
   * Use this method to revoke the current token of a managed bot and generate a new one.
   * @returns the new token as String on success.
   * @example
   * ```ts
   * const newToken = await managedBot.replaceBotToken();
   * ```
   */
  replaceBotToken(): Promise<string>;
  /**
   * Use this method to get the access settings of a managed bot.
   * @returns The access settings as an object on success.
   * @example
   * ```ts
   * const settings = await managedBot.fetchAccessSettings();
   * ```
   */
  fetchAccessSettings(): Promise<BotAccessSettings>;
  /** Use this method to change the access settings of a managed bot.
   * @param isAccessRestricted - Pass True, if only selected users can access the bot. The bot's owner can always access it.
   * @param addedUserIds - A list of up to 10 identifiers of users who will have access to the bot in addition to its owner. Ignored if isAccessRestricted is false.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await managedBot.setAccessSettings(true, [123456789]);
   * ```
   */
  setAccessSettings(
    isAccessRestricted: boolean,
    addedUserIds?: number[],
  ): Promise<true>;
}

export declare class ChosenInlineResult extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the Represents a result of an inline query that was chosen by the user and sent to their chat partner
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChosenInlineResult,
  );
  /** The unique identifier for the result that was chosen */
  id: string;
  /** The user that chose the result */
  author: User;
  /** Sender location, only for bots that require user location */
  location?: Location;
  /** The query that was used to obtain the result */
  query: string;
  /** Identifier of the sent inline message. Available only if there is an inline keyboard attached to the message. Will be also received in callback queries and can be used to edit the message */
  inlineMessageId?: string;
}

export declare class ShippingQuery extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains information about an incoming shipping query
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ShippingQuery,
  );
  /** Unique query identifier */
  id: string;
  /** User who sent the query */
  author: User;
  /** Bot specified invoice payload. */
  invoicePayload: string;
  /** User specified shipping address */
  shippingAddress: {
    /** Two-letter ISO 3166-1 alpha-2 country code */
    countryCode: string;
    /** State, if applicable */
    state: string;
    /** City */
    city: string;
    /** First line for the address */
    streetLine1: string;
    /** Second line for the address */
    streetLine2: string;
    /** Address post code */
    postCode: string;
  };
  /**
   * If you sent an invoice requesting a shipping address and the parameter is_flexible was specified, the Bot API will send an Update with a shipping_query field to the bot. Use this method to reply to shipping queries.
   * @param ok - Pass True if delivery to the specified address is possible and False if there are any problems (for example, if delivery to the specified address is not possible)
   * @param options - out parameters
   * @returns On success, True is returned.
   * @example
   * ```ts
   * client.on("shippingQuery", async (query) => {
   *   await query.answerQuery(true, {
   *     shippingOptions: [{ id: "post", title: "Post", prices: [{ label: "Delivery", amount: 500 }] }],
   *   });
   * });
   * ```
   */
  answerQuery(
    ok: boolean,
    options?: Omit<
      {
        shippingQueryId: string;
        ok: boolean;
        shippingOptions?: readonly ShippingOption[];
        errorMessage?: string;
      },
      "ok" | "shippingQueryId"
    >,
  ): Promise<true>;
}

export declare class PreCheckoutQuery extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains information about an incoming pre-checkout query
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").PreCheckoutQuery,
  );
  /** Unique query identifier */
  id: string;
  /** User who sent the query */
  author: User;
  /** Three-letter ISO 4217 currency code, or “XTR” for payments in Telegram Stars */
  currency: string;
  /** Total price in the smallest units of the currency (integer, not float/double). For example, for a price of US$ 1.45 pass amount = 145. See the exp parameter in currencies.json, it shows the number of digits past the decimal point for each currency (2 for the majority of currencies) */
  totalAmount: number;
  /** Bot specified invoice payload */
  invoicePayload: string;
  /** Identifier of the shipping option chosen by the user */
  shippingOptionId?: string;
  /** Order information provided by the user */
  orderInfo?: OrderInfo;
  /**
   * Once the user has confirmed their payment and shipping details, the Bot API sends the final confirmation in the form of an Update with the field pre_checkout_query. Use this method to respond to such pre-checkout queries.
   * @param ok - Specify True if everything is alright (goods are available, etc.) and the bot is ready to proceed with the order. Use False if there are any problems
   * @param errorMessage - Required if ok is False. Error message in human readable form that explains the reason for failure to proceed with the checkout (e.g. "Sorry, somebody just bought the last of our amazing black T-shirts while you were busy filling out your payment details. Please choose a different color or garment!"). Telegram will display this message to the user
   * @returns On success, True is returned. Note: The Bot API must receive an answer within 10 seconds after the pre-checkout query was sent.
   * @example
   * ```ts
   * // Add "pre_checkout_query" to allowedUpdates and answer within 10 seconds
   * client.on("preCheckoutQuery", async (query) => {
   *   await query.answerQuery(true);
   * });
   * ```
   */
  answerQuery(ok: boolean, errorMessage?: string): Promise<true>;
}

export declare class PollAnswer extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents an answer of a user in a non-anonymous poll
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").PollAnswer,
  );
  /** Unique poll identifier */
  id: string;
  /** The chat that changed the answer to the poll, if the voter is anonymous */
  voterChat: Chat;
  /** The user that changed the answer to the poll, if the voter isn't anonymous */
  user: User;
  /** Persistent identifiers of the chosen answer options. May be empty if the vote was retracted. */
  persistentIds: string[];
}

export declare class ChatMemberUpdated extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents changes in the status of a chat member
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChatMemberUpdated,
  );
  /** Chat the user belongs to */
  chat: Chat;
  /** Performer of the action, which resulted in the change */
  author: User;
  /** Date the change was done in Unix time */
  createdUnixTime: number;
  /** Previous information about the chat member */
  oldMember: ChatMember;
  /** New information about the chat member */
  newMember: ChatMember;
  /** Chat invite link, which was used by the user to join the chat; for joining by invite link events only */
  inviteLink?: ChatInviteLink;
  /** True, if the user joined the chat after sending a direct join request without using an invite link without using an invite link and being approved by an administrator */
  viaJoinRequest?: boolean;
  /** True, if the user joined the chat via a chat folder invite link */
  viaInviteLink?: boolean;
  /** Return the timestamp change was done, in milliseconds */
  get createdTimestamp(): number;
  /** Date the change was done */
  get createdAt(): Date;
}

export declare class ChatJoinRequest extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a join request sent to a chat
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChatJoinRequest,
  );
  /** Identifier of the join request query; for bots assigned to process join requests only. If present, then the bot must call sendChatJoinRequestWebApp or directly call answerChatJoinRequestQuery within 10 seconds. */
  id?: string;
  /** Identifier of a private chat with the user who sent the join request. The bot can use this identifier for 5 minutes to send messages until the join request is processed, assuming no other administrator contacted the user. */
  userChatId: string;
  /** Chat to which the request was sent */
  chat: Chat;
  /** User that sent the join request */
  author: User;
  /** Bio of the user */
  bio?: string;
  /** Chat invite link that was used by the user to send the join request */
  inviteLink?: ChatInviteLink;
  /** Date the request was sent in Unix time */
  createdUnixTime: number;
  /** Return the timestamp request was sent, in milliseconds */
  get createdTimestamp(): number;
  /** Date the request was sent */
  get createdAt(): Date;
  /**
   * Use this method to process a received chat join request query.
   * @param result - Result of the query. Must be either “approve” to allow the user to join the chat, “decline” to disallow the user to join the chat, or “queue” to leave the decision to other administrators.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await joinRequest.answerQuery("approve");
   * ```
   */
  answerQuery(result: "approve" | "decline" | "queue"): Promise<true>;
  /**
   * Use this method to process a received chat join request query by showing a Mini App to the user before deciding the outcome.
   * @param webAppUrl - The URL of the Mini App to be opened
   * @returns Returns True on success.
   * @example
   * ```ts
   * await joinRequest.sendRequestWebApp("https://example.com/captcha");
   * ```
   */
  sendRequestWebApp(webAppUrl: string): Promise<true>;
  /**
   * Use this method to approve a chat join request. The bot must be an administrator in the chat for this to work and must have the can_invite_users administrator right.
   * @returns Returns True on success.
   * @example
   * ```ts
   * client.on("chatJoinRequest", async (request) => {
   *   await request.approveJoinRequest();
   * });
   * ```
   */
  approveJoinRequest(): Promise<true>;
  /**
   * Use this method to decline a chat join request. The bot must be an administrator in the chat for this to work and must have the can_invite_users administrator right.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await joinRequest.declineJoinRequest();
   * ```
   */
  declineJoinRequest(): Promise<true>;
}

export declare class ChatBoostSource extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the boost source
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChatBoostSource,
  );
  /**
   * @param data - Data about the boost source
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").ChatBoostSource,
  ): import("@telegram.ts/types").ChatBoostSource;
  /** User that boosted the chat */
  user?: User;
  /** Identifier of a message in the chat with the giveaway; the message could have been deleted already */
  giveawayId?: string;
  /** The number of Telegram Stars to be split between giveaway winners; for Telegram Star giveaways only */
  starCount?: number;
  /** True, if the giveaway was completed, but there was no user to win the prize */
  unclaimed: boolean;

  /**
   * @example
   * ```ts
   * if (boostSource.isGiveaway()) console.log(boostSource.giveawayId);
   * ```
   */
  isGiveaway(): this is this & {
    giveawayId: string;
  };

  /**
   * @example
   * ```ts
   * if (boostSource.isPremiumAndGift()) console.log(boostSource.user.firstName);
   * ```
   */
  isPremiumAndGift(): this is this & {
    user: User;
    giveawayId: string;
  };
}

export declare class ChatBoost {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the boost
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChatBoost,
  );
  /** Unique identifier of the boost */
  id: string;
  /** Point in time (Unix timestamp) when the chat was boosted */
  createdUnixTime: number;
  /** Point in time (Unix timestamp) when the boost will automatically expire, unless the booster's Telegram Premium subscription is prolonged */
  expirationedUnixTime: number;
  /** Source of the added boost */
  source: ChatBoostSource;
  /** Returns the timestamp when the chat was created, in milliseconds */
  get createdTimestamp(): number;
  /** Point in time when the chat was boosted */
  get createdAt(): Date;
  /** Return the timestamp when the boost will automatically expire, unless the booster's Telegram Premium subscription is prolonged, in milliseconds */
  get expirationedTimestamp(): number;
  /** Point in time when the boost will automatically expire, unless the booster's Telegram Premium subscription is prolonged */
  get expirationedAt(): Date;
}

export declare class ChatBoostUpdated extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a boost added to a chat or changed
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChatBoostUpdated,
  );
  /** Chat which was boosted */
  chat: Chat;
  /** Information about the chat boost */
  boost: ChatBoost;
}

export declare class ChatBoostRemoved extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a boost removed from a chat
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChatBoostRemoved,
  );
  /** Unique identifier of the boost */
  id: string;
  /** Chat which was boosted */
  chat: Chat;
  /** Source of the removed boost */
  source: ChatBoostSource;
  /** Point in time (Unix timestamp) when the boost was removed */
  removedUnixTime: number;
  /** Return the timestamp boost was removed, in milliseconds */
  get removedTimestamp(): number;
  /** Point in time when the boost was removed */
  get removedAt(): Date;
}

export interface EventHandlers {
  ready: (
    telegram: TelegramClient & { user: ClientUser },
  ) => PossiblyAsync<void>;
  disconnect: (telegram: TelegramClient) => PossiblyAsync<void>;
  /**
   * An error of the library or of a listener of the client or a collector, including async ones, and the offset of the last update.
   * Without this listener such an error ends the process.
   */
  error: (error: unknown, offset: number) => PossiblyAsync<void>;
  rawUpdate: (raw: Update & { client: TelegramClient }) => PossiblyAsync<void>;
  /** A new message in a private chat, group or supergroup. */
  message: (
    message: Message & { chat: Chat; author: User },
  ) => PossiblyAsync<void>;
  /** A message that mentions the bot in a chat where it is not a member. */
  guestMessage: (
    message: Message & { chat: Chat; author: User; guestQueryId: string },
  ) => PossiblyAsync<void>;
  /** A new post in a channel, it usually has no `author`. */
  channelPost: (
    message: Message & { chat: Chat & { title: string } },
  ) => PossiblyAsync<void>;
  /** A new message from a connected business account. */
  businessMessage: (
    message: Message & {
      chat: Chat & { firstName: string };
      author: User;
      businessId: string;
    },
  ) => PossiblyAsync<void>;
  businessConnection: (message: BusinessConnection) => PossiblyAsync<void>;
  /** An edited message in a private chat, group or supergroup. */
  messageUpdate: (
    message: Message & {
      chat: Chat;
      author: User;
      editedUnixTime: number;
      editedTimestamp: number;
      editedAt: Date;
    },
  ) => PossiblyAsync<void>;
  /** An edited post in a channel. */
  channelPostUpdate: (
    message: Message & {
      chat: Chat & { title: string };
      editedUnixTime: number;
      editedTimestamp: number;
      editedAt: Date;
    },
  ) => PossiblyAsync<void>;
  /** An edited message from a connected business account. */
  businessMessageUpdate: (
    message: Message & {
      chat: Chat & { firstName: string };
      author: User;
      businessId: string;
      editedUnixTime: number;
      editedTimestamp: number;
      editedAt: Date;
    },
  ) => PossiblyAsync<void>;
  deletedBusinessMessages: (
    message: BusinessMessagesDeleted,
  ) => PossiblyAsync<void>;
  messageReaction: (message: MessageReactionUpdated) => PossiblyAsync<void>;
  messageReactionCount: (
    message: MessageReactionCountUpdated,
  ) => PossiblyAsync<void>;
  inlineQuery: (inline: InlineQuery) => PossiblyAsync<void>;
  chosenInlineResult: (inlineResult: ChosenInlineResult) => PossiblyAsync<void>;
  callbackQuery: (query: CallbackQuery) => PossiblyAsync<void>;
  widgetQuery: (query: WidgetQuery) => PossiblyAsync<void>;
  sharedWidgetQuery: (query: SharedWidgetQuery) => PossiblyAsync<void>;
  shippingQuery: (query: ShippingQuery) => PossiblyAsync<void>;
  preCheckoutQuery: (checkoutQuery: PreCheckoutQuery) => PossiblyAsync<void>;
  poll: (poll: Poll) => PossiblyAsync<void>;
  pollAnswer: (pollAnswer: PollAnswer) => PossiblyAsync<void>;
  myChatMember: (member: ChatMemberUpdated) => PossiblyAsync<void>;
  chatMember: (member: ChatMemberUpdated) => PossiblyAsync<void>;
  chatCreate: (message: Message) => PossiblyAsync<void>;
  chatMemberAdd: (message: Message) => PossiblyAsync<void>;
  chatDelete: (message: Message) => PossiblyAsync<void>;
  chatMemberRemove: (message: Message) => PossiblyAsync<void>;
  chatJoinRequest: (joinRequest: ChatJoinRequest) => PossiblyAsync<void>;
  chatBoost: (boostChat: ChatBoostUpdated) => PossiblyAsync<void>;
  removedChatBoost: (chatBoost: ChatBoostRemoved) => PossiblyAsync<void>;
  purchasedPaidMedia: (paidMedia: PaidMediaPurchased) => PossiblyAsync<void>;
  managedBotUpdated: (
    managedBotUpdated: ManagedBotUpdated,
  ) => PossiblyAsync<void>;
  subscription: (subscription: BotSubscriptionUpdated) => PossiblyAsync<void>;
  messageGenerationStopped: (
    messageGenerationStopped: MessageGenerationStopped,
  ) => PossiblyAsync<void>;
}

export type EventHandlerParameters =
  | (Update & { client: TelegramClient })
  | Message
  | BusinessConnection
  | BusinessMessagesDeleted
  | MessageReactionUpdated
  | MessageReactionCountUpdated
  | InlineQuery
  | ChosenInlineResult
  | CallbackQuery
  | ShippingQuery
  | PreCheckoutQuery
  | Poll
  | PollAnswer
  | ChatMemberUpdated
  | ChatJoinRequest
  | ChatBoostUpdated
  | ChatBoostRemoved
  | ManagedBotUpdated
  | PaidMediaPurchased
  | BotSubscriptionUpdated
  | MessageGenerationStopped;

export declare class BaseClient extends EventEmitter {
  readonly rest: Rest;
  readonly users: UserManager;
  readonly chats: ChatManager;
  readonly updates: Collection<number, EventHandlerParameters>;
  constructor(authToken: string, options?: ClientOptions);
  /**
   * Adds a typed listener for the specified event.
   * @param event - The event name.
   * @param listener - The listener function.
   * @returns The ManagerEvents instance.
   * @example
   * ```ts
   * client.on("message", (msg) => console.log(msg.content));
   * ```
   */
  on<T extends keyof EventHandlers>(event: T, listener: EventHandlers[T]): this;
  /**
   * Adds a typed one-time listener for the specified event.
   * @param event - The event name.
   * @param listener - The listener function.
   * @returns The ManagerEvents instance.
   * @example
   * ```ts
   * client.once("ready", ({ user }) => console.log(`${user.username} is ready`));
   * ```
   */
  once<T extends keyof EventHandlers>(
    event: T,
    listener: EventHandlers[T],
  ): this;
  /**
   * Increments max listeners by one, if they are not zero.
   * @example
   * ```ts
   * client.incrementMaxListeners();
   * client.on("message", listener);
   * ```
   */
  incrementMaxListeners(): void;
  /**
   * Decrements max listeners by one, if they are not zero.
   * @example
   * ```ts
   * client.off("message", listener);
   * client.decrementMaxListeners();
   * ```
   */
  decrementMaxListeners(): void;
  /** Use this method to receive incoming updates using long polling (wiki). Returns an Array of Update objects.
  
	Notes
	1. This method will not work if an outgoing webhook is set up.
	2. In order to avoid getting duplicate updates, recalculate offset after each server response.
   * @example
   * ```ts
   * const updates = await client.getUpdates({ offset: 0, limit: 10, timeout: 30 });
   * ```
   */
  getUpdates(
    params?: MethodParameters["getUpdates"],
    control?: IRequestControl,
  ): Promise<import("@telegram.ts/types").Update[]>;
  /** Use this method to specify a URL and receive incoming updates via an outgoing webhook. Whenever there is an update for the bot, we will send an HTTPS POST request to the specified URL, containing a JSON-serialized Update. In case of an unsuccessful request, we will give up after a reasonable amount of attempts. Returns True on success.
  
	If you'd like to make sure that the webhook was set by you, you can specify secret data in the parameter secret_token. If specified, the request will contain a header “X-Telegram-Bot-Api-Secret-Token” with the secret token as content.
  
	Notes
	1. You will not be able to receive updates using getUpdates for as long as an outgoing webhook is set up.
	2. To use a self-signed certificate, you need to upload your public key certificate using certificate parameter. Please upload as InputFile, sending a String will not work.
	3. Ports currently supported for Webhooks: 443, 80, 88, 8443.
  
	If you're having any trouble setting up webhooks, please check out this amazing guide to webhooks.
   * @example
   * ```ts
   * await client.setWebhook({
   *   url: "https://bot.example.com/telegram",
   *   secretToken: "my-secret",
   * });
   * ```
   */
  setWebhook(
    params: MethodParameters["setWebhook"],
  ): Promise<MethodsLibReturnType["setWebhook"]>;
  /**
   * A simple method for testing your bot's authentication token. Requires no parameters. Returns basic information about the bot in form of a User object.
   * @example
   * ```ts
   * const me = await client.getMe();
   * console.log(me.username);
   * ```
   */
  getMe(): Promise<MethodsLibReturnType["getMe"]>;
  /**
   * Use this method to log out from the cloud Bot API server before launching the bot locally. You must log out the bot before running it locally, otherwise there is no guarantee that the bot will receive updates. After a successful call, you can immediately log in on a local server, but will not be able to log in back to the cloud Bot API server for 10 minutes. Returns True on success. Requires no parameters.
   * @example
   * ```ts
   * // Before moving the bot to a local Bot API server
   * await client.logOut();
   * ```
   */
  logOut(): Promise<MethodsLibReturnType["logOut"]>;
  /**
   * Use this method to close the bot instance before moving it from one local server to another. You need to delete the webhook before calling this method to ensure that the bot isn't launched again after server restart. The method will return error 429 in the first 10 minutes after the bot is launched. Returns True on success. Requires no parameters.
   * @example
   * ```ts
   * // Before moving the bot from one local server to another
   * await client.close();
   * ```
   */
  close(): Promise<MethodsLibReturnType["close"]>;
  /**
   * Use this method to remove webhook integration if you decide to switch back to getUpdates. Returns True on success.
   * @example
   * ```ts
   * await client.deleteWebhook(true);
   * ```
   */
  deleteWebhook(
    dropPendingUpdates?: boolean,
  ): Promise<MethodsLibReturnType["deleteWebhook"]>;
  /**
   * Use this method to get current webhook status. Requires no parameters. On success, returns a WebhookInfo object. If the bot is using getUpdates, will return an object with the url field empty.
   * @example
   * ```ts
   * const info = await client.getWebhookInfo();
   * console.log(info.url);
   * ```
   */
  getWebhookInfo(): Promise<MethodsLibReturnType["getWebhookInfo"]>;
  /**
   * Use this method to send text messages. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendMessage({ chatId, text: "<b>Hello!</b>", parseMode: "HTML" });
   * ```
   */
  sendMessage(
    params: MethodParameters["sendMessage"],
  ): Promise<MethodsLibReturnType["sendMessage"]>;
  /**
   * Use this method to send rich messages. If the message contains a block with a media element, then the bot must have the right to send the media to the chat. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendRichMessage({ chatId, richMessage: { markdown: "# Report\n\nAll tests passed." } });
   * ```
   */
  sendRichMessage(
    params: MethodParameters["sendRichMessage"],
  ): Promise<MethodsLibReturnType["sendRichMessage"]>;
  /**
   * Use this method to stream a partial message to a user while the message is being generated; supported only for bots with forum topic mode enabled.
   * @example
   * ```ts
   * await client.sendMessageDraft({ chatId, draftId: 1, text: "Thinking…" });
   * ```
   */
  sendMessageDraft(
    params: MethodParameters["sendMessageDraft"],
  ): Promise<MethodsLibReturnType["sendMessageDraft"]>;
  /**
   * Use this method to send photos. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendPhoto({ chatId, photo: "https://example.com/cat.jpg", caption: "A cat" });
   * ```
   */
  sendPhoto(
    params: MethodParameters["sendPhoto"],
  ): Promise<MethodsLibReturnType["sendPhoto"]>;
  /**
   * Use this method to send live photos. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendLivePhoto({ chatId, photo: { source: { media: "./cat.jpg" } }, livePhoto: { source: { media: "./cat.mp4" } } });
   * ```
   */
  sendLivePhoto(
    params: MethodParameters["sendLivePhoto"],
  ): Promise<MethodsLibReturnType["sendLivePhoto"]>;
  /** Use this method to send audio files, if you want Telegram clients to display them in the music player. Your audio must be in the .MP3 or .M4A format. On success, the sent Message is returned. Bots can currently send audio files of up to 50 MB in size, this limit may be changed in the future.
  
	For sending voice messages, use the sendVoice method instead.
   * @example
   * ```ts
   * await client.sendAudio({ chatId, audio: { source: { media: "./song.mp3" } }, performer: "Artist", title: "Song" });
   * ```
   */
  sendAudio(
    params: MethodParameters["sendAudio"],
  ): Promise<MethodsLibReturnType["sendAudio"]>;
  /**
   * Use this method to send paid media to channel chats. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendPaidMedia({
   *   chatId,
   *   starCount: 5,
   *   media: [{ type: "photo", media: "https://example.com/photo.jpg" }],
   * });
   * ```
   */
  sendPaidMedia(
    params: MethodParameters["sendPaidMedia"],
  ): Promise<MethodsLibReturnType["sendPaidMedia"]>;
  /**
   * Use this method to send general files. On success, the sent Message is returned. Bots can currently send files of any type of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await client.sendDocument({ chatId, document: { source: { media: "./report.pdf" } }, caption: "Monthly report" });
   * ```
   */
  sendDocument(
    params: MethodParameters["sendDocument"],
  ): Promise<MethodsLibReturnType["sendDocument"]>;
  /**
   * Use this method to send video files, Telegram clients support MPEG4 videos (other formats may be sent as Document). On success, the sent Message is returned. Bots can currently send video files of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await client.sendVideo({ chatId, video: { source: { media: "./video.mp4" } }, supportsStreaming: true });
   * ```
   */
  sendVideo(
    params: MethodParameters["sendVideo"],
  ): Promise<MethodsLibReturnType["sendVideo"]>;
  /**
   * Use this method to send animation files (GIF or H.264/MPEG-4 AVC video without sound). On success, the sent Message is returned. Bots can currently send animation files of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await client.sendAnimation({ chatId, animation: "https://example.com/funny.gif" });
   * ```
   */
  sendAnimation(
    params: MethodParameters["sendAnimation"],
  ): Promise<MethodsLibReturnType["sendAnimation"]>;
  /**
   * Use this method to send audio files, if you want Telegram clients to display the file as a playable voice message. For this to work, your audio must be in an .OGG file encoded with OPUS, or in .MP3 format, or in .M4A format (other formats may be sent as Audio or Document). On success, the sent Message is returned. Bots can currently send voice messages of up to 50 MB in size, this limit may be changed in the future.
   * @example
   * ```ts
   * await client.sendVoice({ chatId, voice: { source: { media: "./voice.ogg" } } });
   * ```
   */
  sendVoice(
    params: MethodParameters["sendVoice"],
  ): Promise<MethodsLibReturnType["sendVoice"]>;
  /** Use this method to send video messages. On success, the sent Message is returned.
	As of v.4.0, Telegram clients support rounded square MPEG4 videos of up to 1 minute long.
   * @example
   * ```ts
   * await client.sendVideoNote({ chatId, videoNote: { source: { media: "./circle.mp4" } }, length: 360 });
   * ```
   */
  sendVideoNote(
    params: MethodParameters["sendVideoNote"],
  ): Promise<MethodsLibReturnType["sendVideoNote"]>;
  /**
   * Use this method to send a message with an HTML widget. Currently, in the production environment, widgets can be sent only to private chats, and sent widgets automatically have protected content and therefore can't be forwarded. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendWidget({ chatId, html: "<h1>Hello!</h1>", width: 320, height: 200 });
   * ```
   */
  sendWidget(
    params: MethodParameters["sendWidget"],
  ): Promise<MethodsLibReturnType["sendWidget"]>;
  /**
   * Use this method to send again a shared widget created by the bot. Currently, in the production environment, widgets can be sent only to private chats, and sent widgets automatically have protected content and therefore can't be forwarded. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendSharedWidget({ chatId, widgetId });
   * ```
   */
  sendSharedWidget(
    params: MethodParameters["sendSharedWidget"],
  ): Promise<MethodsLibReturnType["sendSharedWidget"]>;
  /**
   * Use this method to send a group of photos, videos, documents or audios as an album. Documents and audio files can be only grouped in an album with messages of the same type. On success, an array of Messages that were sent is returned.
   * @example
   * ```ts
   * await client.sendMediaGroup({
   *   chatId,
   *   media: [
   *     { type: "photo", media: "https://example.com/1.jpg", caption: "Album" },
   *     { type: "photo", media: "https://example.com/2.jpg" },
   *   ],
   * });
   * ```
   */
  sendMediaGroup(
    params: MethodParameters["sendMediaGroup"],
  ): Promise<MethodsLibReturnType["sendMediaGroup"]>;
  /**
   * Use this method to send point on the map. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendLocation({ chatId, latitude: 50.4501, longitude: 30.5234 });
   * ```
   */
  sendLocation(
    params: MethodParameters["sendLocation"],
  ): Promise<MethodsLibReturnType["sendLocation"]>;
  /**
   * Use this method to send information about a venue. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendVenue({
   *   chatId,
   *   latitude: 50.4501,
   *   longitude: 30.5234,
   *   title: "Coffee shop",
   *   address: "Khreshchatyk St, 1",
   * });
   * ```
   */
  sendVenue(
    params: MethodParameters["sendVenue"],
  ): Promise<MethodsLibReturnType["sendVenue"]>;
  /**
   * Use this method to forward messages of any kind. Service messages and messages with protected content can't be forwarded. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.forwardMessage({ chatId, fromChatId, messageId });
   * ```
   */
  forwardMessage(
    params: MethodParameters["forwardMessage"],
  ): Promise<MethodsLibReturnType["forwardMessage"]>;
  /**
   * Use this method to forward multiple messages of any kind. If some of the specified messages can't be found or forwarded, they are skipped. Service messages and messages with protected content can't be forwarded. Album grouping is kept for forwarded messages.On success, an Array of MessageId of the sent messages is returned.
   * @example
   * ```ts
   * await client.forwardMessages({ chatId, fromChatId, messageIds: [10, 11, 12] });
   * ```
   */
  forwardMessages(
    params: MethodParameters["forwardMessages"],
  ): Promise<MethodsLibReturnType["forwardMessages"]>;
  /**
   * Use this method to copy messages of any kind. Service messages, paid media messages, giveaway messages, giveaway winners messages, and invoice messages can't be copied. A quiz poll can be copied only if the value of the field correct_option_id is known to the bot. The method is analogous to the method forwardMessage, but the copied message doesn't have a link to the original message. Returns the MessageId of the sent message on success.
   * @example
   * ```ts
   * await client.copyMessage({ chatId, fromChatId, messageId, caption: "New caption" });
   * ```
   */
  copyMessage(
    params: MethodParameters["copyMessage"],
  ): Promise<MethodsLibReturnType["copyMessage"]>;
  /**
   * Use this method to copy messages of any kind. If some of the specified messages can't be found or copied, they are skipped. Service messages, paid media messages, giveaway messages, giveaway winners messages,  and invoice messages can't be copied. A quiz poll can be copied only if the value of the field correct_option_id is known to the bot. The method is analogous to the method forwardMessages, but the copied messages don't have a link to the original message. Album grouping is kept for copied messages.On success, an Array of MessageId of the sent messages is returned.
   * @example
   * ```ts
   * await client.copyMessages({ chatId, fromChatId, messageIds: [10, 11, 12] });
   * ```
   */
  copyMessages(
    params: MethodParameters["copyMessages"],
  ): Promise<MethodsLibReturnType["copyMessages"]>;
  /**
   * Use this method to phone contacts. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendContact({ chatId, phoneNumber: "+380000000000", firstName: "Ann" });
   * ```
   */
  sendContact(
    params: MethodParameters["sendContact"],
  ): Promise<MethodsLibReturnType["sendContact"]>;
  /**
   * Use this method to send a native poll. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendPoll({
   *   chatId,
   *   question: "Tabs or spaces?",
   *   options: [{ text: "Tabs" }, { text: "Spaces" }],
   * });
   * ```
   */
  sendPoll(
    params: MethodParameters["sendPoll"],
  ): Promise<MethodsLibReturnType["sendPoll"]>;
  /**
   * Use this method to send a checklist on behalf of a connected business account. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendChecklist({
   *   businessConnectionId,
   *   chatId,
   *   checklist: { title: "Shopping", tasks: [{ id: 1, text: "Milk" }] },
   * });
   * ```
   */
  sendChecklist(
    params: MethodParameters["sendChecklist"],
  ): Promise<MethodsLibReturnType["sendChecklist"]>;
  /**
   * Use this method to edit a checklist on behalf of a connected business account. On success, the edited Message is returned.
   * @example
   * ```ts
   * await client.editMessageChecklist({
   *   businessConnectionId,
   *   chatId,
   *   messageId,
   *   checklist: { title: "Shopping", tasks: [{ id: 1, text: "Milk and bread" }] },
   * });
   * ```
   */
  editMessageChecklist(
    params: MethodParameters["editMessageChecklist"],
  ): Promise<MethodsLibReturnType["editMessageChecklist"]>;
  /**
   * Use this method to send an animated emoji that will display a random value. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendDice({ chatId, emoji: "🎲" });
   * ```
   */
  sendDice(
    params: MethodParameters["sendDice"],
  ): Promise<MethodsLibReturnType["sendDice"]>;
  /**
   * Use this method to stream a partial rich message to a user while the message is being generated. Note that the streamed draft is ephemeral and acts as a temporary 30-second preview - once the output is finalized, you must call sendRichMessage with the complete message to persist it in the user's chat. Returns True on success.
   * @example
   * ```ts
   * await client.sendRichMessageDraft({ chatId, draftId: 1, richMessage: { markdown: "**Thinking…**" } });
   * ```
   */
  sendRichMessageDraft(
    params: MethodParameters["sendRichMessageDraft"],
  ): Promise<MethodsLibReturnType["sendRichMessageDraft"]>;
  /** Use this method when you need to tell the user that something is happening on the bot's side. The status is set for 5 seconds or less (when a message arrives from your bot, Telegram clients clear its typing status). Returns True on success.
  
	Example: The ImageBot needs some time to process a request and upload the image. Instead of sending a text message along the lines of "Retrieving image, please wait...", the bot may use sendChatAction with action = upload_photo. The user will see a "sending photo" status for the bot.
  
	We only recommend using this method when a response from the bot will take a noticeable amount of time to arrive.
   * @example
   * ```ts
   * await client.sendChatAction({ chatId, action: "typing" });
   * ```
   */
  sendChatAction(
    params: MethodParameters["sendChatAction"],
  ): Promise<MethodsLibReturnType["sendChatAction"]>;
  /**
   * Marks incoming message as read on behalf of a business account. Requires the can_read_messages business bot right. Returns True on success.
   * @example
   * ```ts
   * await client.readBusinessMessage({ businessConnectionId, chatId, messageId });
   * ```
   */
  readBusinessMessage(
    params: MethodParameters["readBusinessMessage"],
  ): Promise<MethodsLibReturnType["readBusinessMessage"]>;
  /**
   * Use this method to change the chosen reactions on a message. Service messages can't be reacted to. Automatically forwarded messages from a channel to its discussion group have the same available reactions as messages in the channel. In albums, bots must react to the first message. Returns True on success.
   * @example
   * ```ts
   * await client.setMessageReaction({ chatId, messageId, reaction: [{ type: "emoji", emoji: "👍" }] });
   * ```
   */
  setMessageReaction(
    params: MethodParameters["setMessageReaction"],
  ): Promise<MethodsLibReturnType["setMessageReaction"]>;
  /**
   * Use this method to get a list of profile pictures for a user. Returns a UserProfilePhotos object.
   * @example
   * ```ts
   * const photos = await client.getUserProfilePhotos({ userId, limit: 5 });
   * ```
   */
  getUserProfilePhotos(
    params: MethodParameters["getUserProfilePhotos"],
  ): Promise<MethodsLibReturnType["getUserProfilePhotos"]>;
  /**
   * Use this method to get a list of profile audios for a user. Returns a UserProfileAudios object.
   * @example
   * ```ts
   * const audios = await client.getUserProfileAudios({ userId, limit: 5 });
   * ```
   */
  getUserProfileAudios(
    params: MethodParameters["getUserProfileAudios"],
  ): Promise<MethodsLibReturnType["getUserProfileAudios"]>;
  /**
   * Changes the emoji status for a given user that previously allowed the bot to manage their emoji status via the Mini App method requestEmojiStatusAccess. Returns True on success.
   * @example
   * ```ts
   * await client.setUserEmojiStatus({ userId, emojiStatusCustomEmojiId: customEmojiId });
   * ```
   */
  setUserEmojiStatus(
    params: MethodParameters["setUserEmojiStatus"],
  ): Promise<MethodsLibReturnType["setUserEmojiStatus"]>;
  /** Use this method to get basic information about a file and prepare it for downloading. For the moment, bots can download files of up to 20MB in size. On success, a File object is returned. The file can then be downloaded via the link https://api.telegram.org/file/bot<token>/<file_path>, where <file_path> is taken from the response. It is guaranteed that the link will be valid for at least 1 hour. When the link expires, a new one can be requested by calling getFile again.
  
	Note: This function may not preserve the original file name and MIME type. You should save the file's MIME type and name (if available) when the File object is received.
   * @example
   * ```ts
   * const file = await client.getFile(fileId);
   * await file.write("./photo.jpg");
   * ```
   */
  getFile(fileId: string): Promise<MethodsLibReturnType["getFile"]>;
  /**
   * Use this method to ban a user in a group, a supergroup or a channel. In the case of supergroups and channels, the user will not be able to return to the chat on their own using invite links, etc., unless unbanned first. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Returns True on success.
   * @example
   * ```ts
   * // Ban for one day
   * await client.banChatMember({ chatId, userId, untilDate: Math.floor(Date.now() / 1000) + 86400 });
   * ```
   */
  banChatMember(
    params: MethodParameters["banChatMember"],
  ): Promise<MethodsLibReturnType["banChatMember"]>;
  /**
   * Use this method to unban a previously banned user in a supergroup or channel. The user will not return to the group or channel automatically, but will be able to join via link, etc. The bot must be an administrator for this to work. By default, this method guarantees that after the call the user is not a member of the chat, but will be able to join it. So if the user is a member of the chat they will also be removed from the chat. If you don't want this, use the parameter only_if_banned. Returns True on success.
   * @example
   * ```ts
   * await client.unbanChatMember({ chatId, userId, onlyIfBanned: true });
   * ```
   */
  unbanChatMember(
    params: MethodParameters["unbanChatMember"],
  ): Promise<MethodsLibReturnType["unbanChatMember"]>;
  /**
   * Use this method to restrict a user in a supergroup. The bot must be an administrator in the supergroup for this to work and must have the appropriate administrator rights. Pass True for all permissions to lift restrictions from a user. Returns True on success.
   * @example
   * ```ts
   * await client.restrictChatMember({ chatId, userId, permissions: { sendMessages: false } });
   * ```
   */
  restrictChatMember(
    params: Omit<MethodParameters["restrictChatMember"], "permissions"> & {
      permissions: ChatPermissionFlags;
    },
  ): Promise<MethodsLibReturnType["restrictChatMember"]>;
  /**
   * Use this method to promote or demote a user in a supergroup or a channel. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Pass False for all boolean parameters to demote a user. Returns True on success.
   * @example
   * ```ts
   * await client.promoteChatMember({ chatId, userId, permissions: { pinMessages: true, inviteUsers: true } });
   * ```
   */
  promoteChatMember(
    params: MethodParameters["promoteChatMember"],
  ): Promise<MethodsLibReturnType["promoteChatMember"]>;
  /**
   * Use this method to set a custom title for an administrator in a supergroup promoted by the bot. Returns True on success.
   * @example
   * ```ts
   * await client.setChatAdministratorCustomTitle({ chatId, userId, customTitle: "Helper" });
   * ```
   */
  setChatAdministratorCustomTitle(
    params: MethodParameters["setChatAdministratorCustomTitle"],
  ): Promise<MethodsLibReturnType["setChatAdministratorCustomTitle"]>;
  /**
   * Use this method to set a custom tag for a member of a supergroup. Returns True on success.
   * @example
   * ```ts
   * await client.setChatMemberTag({ chatId, userId, tag: "Designer" });
   * ```
   */
  setChatMemberTag(
    params: MethodParameters["setChatMemberTag"],
  ): Promise<MethodsLibReturnType["setChatMemberTag"]>;
  /**
   * Use this method to ban a channel chat in a supergroup or a channel. Until the chat is unbanned, the owner of the banned chat won't be able to send messages on behalf of any of their channels. The bot must be an administrator in the supergroup or channel for this to work and must have the appropriate administrator rights. Returns True on success.
   * @example
   * ```ts
   * await client.banChatSenderChat(chatId, senderChatId);
   * ```
   */
  banChatSenderChat(
    chatId: number | string,
    senderChatId: number | string,
  ): Promise<MethodsLibReturnType["banChatSenderChat"]>;
  /**
   * Use this method to unban a previously banned channel chat in a supergroup or channel. The bot must be an administrator for this to work and must have the appropriate administrator rights. Returns True on success.
   * @example
   * ```ts
   * await client.unbanChatSenderChat(chatId, senderChatId);
   * ```
   */
  unbanChatSenderChat(
    chatId: number | string,
    senderChatId: number | string,
  ): Promise<MethodsLibReturnType["unbanChatSenderChat"]>;
  /**
   * Use this method to set default chat permissions for all members. The bot must be an administrator in the group or a supergroup for this to work and must have the can_restrict_members administrator rights. Returns True on success.
   * @example
   * ```ts
   * await client.setChatPermissions({ chatId, permissions: { sendMessages: true, sendPolls: false } });
   * ```
   */
  setChatPermissions(
    params: Omit<MethodParameters["setChatPermissions"], "permissions"> & {
      permissions?: ChatPermissionFlags;
    },
  ): Promise<MethodsLibReturnType["setChatPermissions"]>;
  /** Use this method to generate a new primary invite link for a chat; any previously generated primary link is revoked. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Returns the new invite link as String on success.
  
	Note: Each administrator in a chat generates their own invite links. Bots can't use invite links generated by other administrators. If you want your bot to work with invite links, it will need to generate its own link using exportChatInviteLink or by calling the getChat method. If your bot needs to generate a new primary invite link replacing its previous one, use exportChatInviteLink again.
   * @example
   * ```ts
   * const link = await client.exportChatInviteLink(chatId);
   * ```
   */
  exportChatInviteLink(
    chatId?: number | string,
  ): Promise<MethodsLibReturnType["exportChatInviteLink"]>;
  /**
   * Use this method to create an additional invite link for a chat. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. The link can be revoked using the method revokeChatInviteLink. Returns the new invite link as ChatInviteLink object.
   * @example
   * ```ts
   * const invite = await client.createChatInviteLink({ chatId, name: "For friends", memberLimit: 10 });
   * ```
   */
  createChatInviteLink(
    params: MethodParameters["createChatInviteLink"],
  ): Promise<MethodsLibReturnType["createChatInviteLink"]>;
  /**
   * Use this method to edit a non-primary invite link created by the bot. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Returns the edited invite link as a ChatInviteLink object.
   * @example
   * ```ts
   * await client.editChatInviteLink({ chatId, inviteLink, memberLimit: 50 });
   * ```
   */
  editChatInviteLink(
    params: MethodParameters["editChatInviteLink"],
  ): Promise<MethodsLibReturnType["editChatInviteLink"]>;
  /**
   * Use this method to create a subscription invite link for a channel chat. The bot must have the can_invite_users administrator rights. The link can be edited using the method editChatSubscriptionInviteLink or revoked using the method revokeChatInviteLink. Returns the new invite link as a ChatInviteLink object.
   * @example
   * ```ts
   * // 100 stars for 30 days
   * await client.createChatSubscriptionInviteLink({ chatId, subscriptionPeriod: 2592000, subscriptionPrice: 100 });
   * ```
   */
  createChatSubscriptionInviteLink(
    params: MethodParameters["createChatSubscriptionInviteLink"],
  ): Promise<MethodsLibReturnType["createChatSubscriptionInviteLink"]>;
  /**
   * Use this method to edit a subscription invite link created by the bot. The bot must have the can_invite_users administrator rights. Returns the edited invite link as a ChatInviteLink object.
   * @example
   * ```ts
   * await client.editChatSubscriptionInviteLink({ chatId, inviteLink, name: "Premium" });
   * ```
   */
  editChatSubscriptionInviteLink(
    params: MethodParameters["editChatSubscriptionInviteLink"],
  ): Promise<MethodsLibReturnType["editChatSubscriptionInviteLink"]>;
  /**
   * Use this method to revoke an invite link created by the bot. If the primary link is revoked, a new link is automatically generated. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Returns the revoked invite link as ChatInviteLink object.
   * @example
   * ```ts
   * await client.revokeChatInviteLink(inviteLink, chatId);
   * ```
   */
  revokeChatInviteLink(
    inviteLink: string,
    chatId?: number | string,
  ): Promise<MethodsLibReturnType["revokeChatInviteLink"]>;
  /**
   * Use this method to get the token of a managed bot. Returns the token as String on success.
   * @example
   * ```ts
   * const token = await client.getManagedBotToken(botUserId);
   * ```
   */
  getManagedBotToken(
    userId: string | number,
  ): Promise<MethodsLibReturnType["getManagedBotToken"]>;
  /**
   * Use this method to revoke the current token of a managed bot and generate a new one. Returns the new token as String on success.
   * @example
   * ```ts
   * const newToken = await client.replaceManagedBotToken(botUserId);
   * ```
   */
  replaceManagedBotToken(
    userId: string | number,
  ): Promise<MethodsLibReturnType["replaceManagedBotToken"]>;
  /**
   * Use this method to get the access settings of a managed bot. Returns a BotAccessSettings object on success.
   * @example
   * ```ts
   * const settings = await client.getManagedBotAccessSettings(botUserId);
   * ```
   */
  getManagedBotAccessSettings(
    userId: string | number,
  ): Promise<MethodsLibReturnType["getManagedBotAccessSettings"]>;
  /**
   * Use this method to change the access settings of a managed bot. Returns True on success.
   * @example
   * ```ts
   * await client.setManagedBotAccessSettings({
   *   userId: botUserId,
   *   isAccessRestricted: true,
   *   addedUserIds: [123456789],
   * });
   * ```
   */
  setManagedBotAccessSettings(
    params: MethodParameters["setManagedBotAccessSettings"],
  ): Promise<MethodsLibReturnType["setManagedBotAccessSettings"]>;
  /**
   * Use this method to approve a chat join get. The bot must be an administrator in the chat for this to work and must have the can_invite_users administrator right. Returns True on success.
   * @example
   * ```ts
   * await client.approveChatJoinRequest(userId, chatId);
   * ```
   */
  approveChatJoinRequest(
    userId: number | string,
    chatId?: number | string,
  ): Promise<MethodsLibReturnType["approveChatJoinRequest"]>;
  /**
   * Use this method to process a received chat join request query. Returns True on success.
   * @example
   * ```ts
   * await client.answerChatJoinRequestQuery(queryId, "approve");
   * ```
   */
  answerChatJoinRequestQuery(
    chatJoinRequestQueryId: string,
    result: "approve" | "decline" | "queue",
  ): Promise<MethodsLibReturnType["answerChatJoinRequestQuery"]>;
  /**
   * Use this method to process a received chat join request query by showing a Mini App to the user before deciding the outcome. Returns True on success.
   * @example
   * ```ts
   * await client.sendChatJoinRequestWebApp(queryId, "https://example.com/captcha");
   * ```
   */
  sendChatJoinRequestWebApp(
    chatJoinRequestQueryId: string,
    webAppURL: string,
  ): Promise<MethodsLibReturnType["sendChatJoinRequestWebApp"]>;
  /**
   * Use this method to decline a chat join get. The bot must be an administrator in the chat for this to work and must have the can_invite_users administrator right. Returns True on success.
   * @example
   * ```ts
   * await client.declineChatJoinRequest(chatId, userId);
   * ```
   */
  declineChatJoinRequest(
    chatId: number | string,
    userId: number | string,
  ): Promise<MethodsLibReturnType["declineChatJoinRequest"]>;
  /**
   * Use this method to approve a suggested post in a direct messages chat. The bot must have the 'can_post_messages' administrator right in the corresponding channel chat. Returns True on success.
   * @example
   * ```ts
   * await client.approveSuggestedPost({ chatId, messageId });
   * ```
   */
  approveSuggestedPost(
    params: MethodParameters["approveSuggestedPost"],
  ): Promise<MethodsLibReturnType["approveSuggestedPost"]>;
  /**
   * Use this method to decline a suggested post in a direct messages chat. The bot must have the 'can_manage_direct_messages' administrator right in the corresponding channel chat. Returns True on success.
   * @example
   * ```ts
   * await client.declineSuggestedPost({ chatId, messageId, comment: "Please add a picture" });
   * ```
   */
  declineSuggestedPost(
    params: MethodParameters["declineSuggestedPost"],
  ): Promise<MethodsLibReturnType["declineSuggestedPost"]>;
  /**
   * Use this method to set a new profile photo for the chat. Photos can't be changed for private chats. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Returns True on success.
   * @example
   * ```ts
   * await client.setChatPhoto(chatId, { source: { media: "./logo.jpg" } });
   * ```
   */
  setChatPhoto(
    chatId: number | string,
    photo: MediaDataParam,
  ): Promise<MethodsLibReturnType["setChatPhoto"]>;
  /**
   * Use this method to delete a chat photo. Photos can't be changed for private chats. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Returns True on success.
   * @example
   * ```ts
   * await client.deleteChatPhoto(chatId);
   * ```
   */
  deleteChatPhoto(
    chatId: number | string,
  ): Promise<MethodsLibReturnType["deleteChatPhoto"]>;
  /**
   * Use this method to change the title of a chat. Titles can't be changed for private chats. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Returns True on success.
   * @example
   * ```ts
   * await client.setChatTitle(chatId, "Bot developers");
   * ```
   */
  setChatTitle(
    chatId: number | string,
    title: string,
  ): Promise<MethodsLibReturnType["setChatTitle"]>;
  /**
   * Use this method to change the description of a group, a supergroup or a channel. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Returns True on success.
   * @example
   * ```ts
   * await client.setChatDescription(chatId, "Questions about Telegram bots");
   * ```
   */
  setChatDescription(
    chatId: number | string,
    description?: string,
  ): Promise<MethodsLibReturnType["setChatDescription"]>;
  /**
   * Use this method to add a message to the list of pinned messages in a chat. In private chats and channel direct messages chats, all non-service messages can be pinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to pin messages in groups and channels respectively. Returns True on success.
   * @example
   * ```ts
   * await client.pinChatMessage({ chatId, messageId, disableNotification: true });
   * ```
   */
  pinChatMessage(
    params: MethodParameters["pinChatMessage"],
  ): Promise<MethodsLibReturnType["pinChatMessage"]>;
  /**
   * Use this method to remove a message from the list of pinned messages in a chat. In private chats and channel direct messages chats, all messages can be unpinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to unpin messages in groups and channels respectively. Returns True on success.
   * @example
   * ```ts
   * await client.unpinChatMessage({ chatId, messageId });
   * ```
   */
  unpinChatMessage(
    params: MethodParameters["unpinChatMessage"],
  ): Promise<MethodsLibReturnType["unpinChatMessage"]>;
  /**
   * Use this method to clear the list of pinned messages in a chat. In private chats and channel direct messages chats, no additional rights are required to unpin all pinned messages. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to unpin all pinned messages in groups and channels respectively.  Returns True on success.
   * @example
   * ```ts
   * await client.unpinAllChatMessages(chatId);
   * ```
   */
  unpinAllChatMessages(
    chatId: number | string,
  ): Promise<MethodsLibReturnType["unpinAllChatMessages"]>;
  /**
   * Use this method for your bot to leave a group, supergroup or channel. Returns True on success.
   * @example
   * ```ts
   * await client.leaveChat(chatId);
   * ```
   */
  leaveChat(
    chatId: number | string,
  ): Promise<MethodsLibReturnType["leaveChat"]>;
  /**
   * Use this method to get up to date information about the chat (current name of the user for one-on-one conversations, current username of a user, group or channel, etc.). Returns a Chat object on success.
   * @example
   * ```ts
   * const chat = await client.getChat(chatId);
   * ```
   */
  getChat(chatId: number | string): Promise<MethodsLibReturnType["getChat"]>;
  /**
   * Use this method to get a list of administrators in a chat. Returns an Array of ChatMember objects.. Returns an Array of ChatMember objects.
   * @example
   * ```ts
   * const admins = await client.getChatAdministrators(chatId);
   * ```
   */
  getChatAdministrators(
    chatId: number | string,
    returnBots?: boolean,
  ): Promise<MethodsLibReturnType["getChatAdministrators"]>;
  /**
   * Use this method to get the number of members in a chat. Returns Int on success.
   * @example
   * ```ts
   * const count = await client.getChatMemberCount(chatId);
   * ```
   */
  getChatMemberCount(
    chatId: number | string,
  ): Promise<MethodsLibReturnType["getChatMemberCount"]>;
  /**
   * Use this method to reply to a received guest message. On success, a Identifier of the sent inline message is returned.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.text("Hello!");
   * await client.answerGuestQuery(queryId, InlineQueryResultBuilder.article("1", "Greeting", content));
   * ```
   */
  answerGuestQuery(
    guestQueryId: string,
    result: InlineQueryResult,
  ): Promise<MethodsLibReturnType["answerGuestQuery"]>;
  /**
   * Use this method to get the list of boosts added to a chat by a user. Requires administrator rights in the chat. Returns a UserChatBoosts object.
   * @example
   * ```ts
   * const boosts = await client.getUserChatBoosts(chatId, userId);
   * ```
   */
  getUserChatBoosts(
    chatId: number | string,
    userId: number | string,
  ): Promise<MethodsLibReturnType["getUserChatBoosts"]>;
  /**
   * Returns the gifts owned and hosted by a user. Returns OwnedGifts on success.
   * @example
   * ```ts
   * const gifts = await client.getUserGifts({ userId, sortByPrice: true });
   * ```
   */
  getUserGifts(
    params: MethodParameters["getUserGifts"],
  ): Promise<MethodsLibReturnType["getUserGifts"]>;
  /**
   * Returns the gifts owned by a chat. Returns OwnedGifts on success.
   * @example
   * ```ts
   * const gifts = await client.getChatGifts({ chatId, limit: 20 });
   * ```
   */
  getChatGifts(
    params: MethodParameters["getChatGifts"],
  ): Promise<MethodsLibReturnType["getChatGifts"]>;
  /**
   * Use this method to get information about a unique gift by its name. Returns a UniqueGift object on success.
   * @param name - Unique name of the gift
   * @example
   * ```ts
   * const gift = await client.getUniqueGift("PlushPepe-1");
   * ```
   */
  getUniqueGift(name: string): Promise<MethodsLibReturnType["getUniqueGift"]>;
  /**
   * Use this method to get information about the connection of the bot with a business account. Returns a BusinessConnection object on success.
   * @example
   * ```ts
   * const connection = await client.getBusinessConnection(businessConnectionId);
   * ```
   */
  getBusinessConnection(
    businessConnectionId: string,
  ): Promise<MethodsLibReturnType["getBusinessConnection"]>;
  /**
   * Use this method to get information about a member of a chat. The method is only guaranteed to work for other users if the bot is an administrator in the chat. Returns a ChatMember object on success.
   * @example
   * ```ts
   * const member = await client.getChatMember(chatId, userId);
   * ```
   */
  getChatMember(
    chatId: number | string,
    userId: number | string,
  ): Promise<MethodsLibReturnType["getChatMember"]>;
  /**
   * Use this method to get the last messages from the personal chat (i.e., the chat currently added to their profile) of a given user. On success, an Array of Message objects is returned.
   * @example
   * ```ts
   * const messages = await client.getUserPersonalChatMessages(userId, 10);
   * ```
   */
  getUserPersonalChatMessages(
    userId: number | string,
    limit: number,
  ): Promise<MethodsLibReturnType["getUserPersonalChatMessages"]>;
  /**
   * Use this method to get the list of backdrops, which can be used as the background of a theme of the screen for sharing a link to a user or a chat. Requires no parameters. Returns an Array of ChatShareThemeBackdrop objects.
   * @example
   * ```ts
   * const backdrops = await client.getChatShareThemeBackdrops();
   * ```
   */
  getChatShareThemeBackdrops(): Promise<
    MethodsLibReturnType["getChatShareThemeBackdrops"]
  >;
  /**
   * Use this method to set a new group sticker set for a supergroup. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Use the field can_set_sticker_set ly returned in getChat requests to check if the bot can use this method. Returns True on success.
   * @example
   * ```ts
   * await client.setChatStickerSet("my_stickers_by_bot", chatId);
   * ```
   */
  setChatStickerSet(
    stickerSetName: string,
    chatId?: number | string,
  ): Promise<MethodsLibReturnType["setChatStickerSet"]>;
  /**
   * Use this method to delete a group sticker set from a supergroup. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Use the field can_set_sticker_set ly returned in getChat requests to check if the bot can use this method. Returns True on success.
   * @example
   * ```ts
   * await client.deleteChatStickerSet(chatId);
   * ```
   */
  deleteChatStickerSet(
    chatId?: number | string,
  ): Promise<MethodsLibReturnType["deleteChatStickerSet"]>;
  /**
   * Use this method to get custom emoji stickers, which can be used as a forum topic icon by any user. Requires no parameters. Returns an Array of Sticker objects.
   * @example
   * ```ts
   * const icons = await client.getForumTopicIconStickers();
   * ```
   */
  getForumTopicIconStickers(): Promise<
    MethodsLibReturnType["getForumTopicIconStickers"]
  >;
  /**
   * Use this method to create a topic in a forum supergroup chat or a private chat with a user. In the case of a supergroup chat the bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator right.
   * @example
   * ```ts
   * const topic = await client.createForumTopic({ chatId, name: "Support" });
   * ```
   */
  createForumTopic(
    params: MethodParameters["createForumTopic"],
  ): Promise<MethodsLibReturnType["createForumTopic"]>;
  /**
   * Use this method to edit name and icon of a topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have can_manage_topics administrator rights, unless it is the creator of the topic. Returns True on success.
   * @example
   * ```ts
   * await client.editForumTopic({ chatId, messageThreadId, name: "Help" });
   * ```
   */
  editForumTopic(
    params: MethodParameters["editForumTopic"],
  ): Promise<MethodsLibReturnType["editForumTopic"]>;
  /**
   * Use this method to close an open topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights, unless it is the creator of the topic. Returns True on success.
   * @example
   * ```ts
   * await client.closeForumTopic(chatId, messageThreadId);
   * ```
   */
  closeForumTopic(
    chatId: number | string,
    messageThreadId: number | string,
  ): Promise<MethodsLibReturnType["closeForumTopic"]>;
  /**
   * Use this method to reopen a closed topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights, unless it is the creator of the topic. Returns True on success.
   * @example
   * ```ts
   * await client.reopenForumTopic(chatId, messageThreadId);
   * ```
   */
  reopenForumTopic(
    chatId: number | string,
    messageThreadId: number | string,
  ): Promise<MethodsLibReturnType["reopenForumTopic"]>;
  /**
   * Use this method to delete a forum topic along with all its messages in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_delete_messages administrator rights. Returns True on success.
   * @example
   * ```ts
   * await client.deleteForumTopic(chatId, messageThreadId);
   * ```
   */
  deleteForumTopic(
    chatId: number | string,
    messageThreadId: number | string,
  ): Promise<MethodsLibReturnType["deleteForumTopic"]>;
  /**
   * Use this method to clear the list of pinned messages in a forum topic. The bot must be an administrator in the chat for this to work and must have the can_pin_messages administrator right in the supergroup. Returns True on success.
   * @example
   * ```ts
   * await client.unpinAllForumTopicMessages(chatId, messageThreadId);
   * ```
   */
  unpinAllForumTopicMessages(
    chatId: number | string,
    messageThreadId: number | string,
  ): Promise<MethodsLibReturnType["unpinAllForumTopicMessages"]>;
  /**
   * Use this method to edit the name of the 'General' topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have can_manage_topics administrator rights. Returns True on success.
   * @example
   * ```ts
   * await client.editGeneralForumTopic(chatId, "Chat");
   * ```
   */
  editGeneralForumTopic(
    chatId: number | string,
    name: string,
  ): Promise<MethodsLibReturnType["editGeneralForumTopic"]>;
  /**
   * Use this method to close an open 'General' topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights. Returns True on success.
   * @example
   * ```ts
   * await client.closeGeneralForumTopic(chatId);
   * ```
   */
  closeGeneralForumTopic(
    chatId: number | string,
  ): Promise<MethodsLibReturnType["closeGeneralForumTopic"]>;
  /**
   * Use this method to reopen a closed 'General' topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights. The topic will be automatically unhidden if it was hidden. Returns True on success.
   * @example
   * ```ts
   * await client.reopenGeneralForumTopic(chatId);
   * ```
   */
  reopenGeneralForumTopic(
    chatId: number | string,
  ): Promise<MethodsLibReturnType["reopenGeneralForumTopic"]>;
  /**
   * Use this method to hide the 'General' topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights. The topic will be automatically closed if it was open. Returns True on success.
   * @example
   * ```ts
   * await client.hideGeneralForumTopic(chatId);
   * ```
   */
  hideGeneralForumTopic(
    chatId: number | string,
  ): Promise<MethodsLibReturnType["hideGeneralForumTopic"]>;
  /**
   * Use this method to unhide the 'General' topic in a forum supergroup chat. The bot must be an administrator in the chat for this to work and must have the can_manage_topics administrator rights. Returns True on success.
   * @example
   * ```ts
   * await client.unhideGeneralForumTopic(chatId);
   * ```
   */
  unhideGeneralForumTopic(
    chatId: string | number,
  ): Promise<MethodsLibReturnType["unhideGeneralForumTopic"]>;
  /** Use this method to clear the list of pinned messages in a General forum topic. The bot must be an administrator in the chat for this to work and must have the can_pin_messages administrator right in the supergroup. Returns True on success.
   * @example
   * ```ts
   * await client.unpinAllGeneralForumTopicMessages(chatId);
   * ```
   */
  unpinAllGeneralForumTopicMessages(
    chatId: string | number,
  ): Promise<MethodsLibReturnType["unpinAllGeneralForumTopicMessages"]>;
  /** Use this method to send answers to callback queries sent from inline keyboards. The answer will be displayed to the user as a notification at the top of the chat screen or as an alert. On success, True is returned.
   * Alternatively, the user can be redirected to the specified Game URL. For this option to work, you must first create a game for your bot via BotFather and accept the terms. Otherwise, you may use links like t.me/your_bot?start=XXXX that open your bot with a parameter.
   * @example
   * ```ts
   * await client.answerCallbackQuery({ callbackQueryId: queryId, text: "Saved!", showAlert: true });
   * ```
   */
  answerCallbackQuery(
    params: MethodParameters["answerCallbackQuery"],
  ): Promise<MethodsLibReturnType["answerCallbackQuery"]>;
  /**
   * Use this method to send an answer to a query from a widget. The query must be answered within 15 seconds. The answer is received only by the widget that sent the query and doesn't change data of the widget; use editMessageWidgetData or editSharedWidgetData to change it. On success, True is returned.
   * @param widgetQueryId - Unique identifier for the query to be answered
   * @param data - Data to be returned to the widget, 0-1024 bytes
   * @example
   * ```ts
   * await client.answerWidgetQuery(queryId, JSON.stringify({ score: 10 }));
   * ```
   */
  answerWidgetQuery(
    widgetQueryId: string,
    data?: string,
  ): Promise<MethodsLibReturnType["answerWidgetQuery"]>;
  /**
   * Use this method to change the list of the bot's commands. See https://core.telegram.org/bots#commands for more details about bot commands. Returns True on success.
   * @example
   * ```ts
   * await client.setMyCommands({ commands: [{ command: "start", description: "Start the bot" }] });
   * ```
   */
  setMyCommands(
    params: MethodParameters["setMyCommands"],
  ): Promise<MethodsLibReturnType["setMyCommands"]>;
  /**
   * Use this method to delete the list of the bot's commands for the given scope and user language. After deletion, higher level commands will be shown to affected users. Returns True on success.
   * @example
   * ```ts
   * await client.deleteMyCommands();
   * ```
   */
  deleteMyCommands(
    scope?: MethodParameters["deleteMyCommands"]["scope"],
    languageCode?: LanguageCode,
  ): Promise<MethodsLibReturnType["deleteMyCommands"]>;
  /**
   * Use this method to get the current list of the bot's commands for the given scope and user language. Returns an Array of BotCommand objects. If commands aren't set, an empty list is returned.
   * @example
   * ```ts
   * const commands = await client.getMyCommands();
   * ```
   */
  getMyCommands(
    scope?: MethodParameters["getMyCommands"]["scope"],
    languageCode?: LanguageCode,
  ): Promise<MethodsLibReturnType["getMyCommands"]>;
  /**
   * Use this method to change the bot's name. Returns True on success.
   * @example
   * ```ts
   * await client.setMyName("Weather bot");
   * ```
   */
  setMyName(
    name?: string,
    languageCode?: LanguageCode,
  ): Promise<MethodsLibReturnType["setMyName"]>;
  /**
   * Use this method to get the current bot name for the given user language. Returns BotName on success.
   * @example
   * ```ts
   * const name = await client.getMyName();
   * ```
   */
  getMyName(
    languageCode?: LanguageCode,
  ): Promise<MethodsLibReturnType["getMyName"]>;
  /**
   * Use this method to change the bot's description, which is shown in the chat with the bot if the chat is empty. Returns True on success.
   * @example
   * ```ts
   * await client.setMyDescription("Sends a forecast every morning.");
   * ```
   */
  setMyDescription(
    description?: string,
    languageCode?: LanguageCode,
  ): Promise<MethodsLibReturnType["setMyDescription"]>;
  /**
   * Use this method to get the current bot description for the given user language. Returns BotDescription on success.
   * @example
   * ```ts
   * const description = await client.getMyDescription();
   * ```
   */
  getMyDescription(
    languageCode?: LanguageCode,
  ): Promise<MethodsLibReturnType["getMyDescription"]>;
  /**
   * Use this method to change the bot's short description, which is shown on the bot's profile page and is sent together with the link when users share the bot. Returns True on success.
   * @example
   * ```ts
   * await client.setMyShortDescription("Daily weather forecast");
   * ```
   */
  setMyShortDescription(
    shortDescription?: string,
    languageCode?: LanguageCode,
  ): Promise<MethodsLibReturnType["setMyShortDescription"]>;
  /**
   * Use this method to get the current bot short description for the given user language. Returns BotShortDescription on success.
   * @example
   * ```ts
   * const description = await client.getMyShortDescription();
   * ```
   */
  getMyShortDescription(
    languageCode?: LanguageCode,
  ): Promise<MethodsLibReturnType["getMyShortDescription"]>;
  /**
   * Use this method to change settings of the bot. Settings that aren't specified remain unchanged. Returns True on success.
   * @example
   * ```ts
   * await client.setMySettings({ canJoinGroups: true, hasTopicsEnabled: false });
   * ```
   */
  setMySettings(
    params: MethodParameters["setMySettings"],
  ): Promise<MethodsLibReturnType["setMySettings"]>;
  /**
   * Changes the profile photo of the bot. Returns True on success.
   * @example
   * ```ts
   * await client.setMyProfilePhoto({ type: "static", photo: { source: { media: "./avatar.jpg" } } });
   * ```
   */
  setMyProfilePhoto(
    photo: InputProfilePhoto,
  ): Promise<MethodsLibReturnType["setMyProfilePhoto"]>;
  /**
   * Removes the profile photo of the bot. Requires no parameters. Returns True on success.
   * @example
   * ```ts
   * await client.removeMyProfilePhoto();
   * ```
   */
  removeMyProfilePhoto(): Promise<MethodsLibReturnType["removeMyProfilePhoto"]>;
  /**
   * Use this method to change the bot's menu button in a private chat, or the default menu button. Returns True on success.
   * @example
   * ```ts
   * await client.setChatMenuButton(chatId, { type: "commands" });
   * ```
   */
  setChatMenuButton(
    chatId?: string | number,
    menuButton?: MethodParameters["setChatMenuButton"]["menuButton"],
  ): Promise<MethodsLibReturnType["setChatMenuButton"]>;
  /**
   * Use this method to get the current value of the bot's menu button in a private chat, or the default menu button. Returns MenuButton on success.
   * @example
   * ```ts
   * const button = await client.getChatMenuButton(chatId);
   * ```
   */
  getChatMenuButton(
    chatId?: number | string,
  ): Promise<MethodsLibReturnType["getChatMenuButton"]>;
  /**
   * Use this method to change the default administrator rights requested by the bot when it's added as an administrator to groups or channels. These rights will be suggested to users, but they are free to modify the list before adding the bot. Returns True on success.
   * @example
   * ```ts
   * await client.setMyDefaultAdministratorRights({ pinMessages: true, inviteUsers: true });
   * ```
   */
  setMyDefaultAdministratorRights(
    rights?: UserPermissionFlags & { isAnonymous?: boolean },
    forChannels?: boolean,
  ): Promise<MethodsLibReturnType["setMyDefaultAdministratorRights"]>;
  /**
   * Use this method to get the current default administrator rights of the bot. Returns ChatAdministratorRights on success.
   * @example
   * ```ts
   * const rights = await client.getMyDefaultAdministratorRights();
   * ```
   */
  getMyDefaultAdministratorRights(
    forChannels?: boolean,
  ): Promise<MethodsLibReturnType["getMyDefaultAdministratorRights"]>;
  /**
   * Changes the first and last name of a managed business account. Requires the can_change_name business bot right. Returns True on success.
   * @example
   * ```ts
   * await client.setBusinessAccountName({ businessConnectionId, firstName: "Coffee", lastName: "Shop" });
   * ```
   */
  setBusinessAccountName(
    params: MethodParameters["setBusinessAccountName"],
  ): Promise<true>;
  /**
   * Changes the username of a managed business account. Requires the can_change_username business bot right. Returns True on success.
   * @example
   * ```ts
   * await client.setBusinessAccountUsername(businessConnectionId, "coffee_shop");
   * ```
   */
  setBusinessAccountUsername(
    businessConnectionId: string,
    username?: string,
  ): Promise<MethodsLibReturnType["setBusinessAccountUsername"]>;
  /**
   * Changes the bio of a managed business account. Requires the can_change_bio business bot right. Returns True on success..
   * @example
   * ```ts
   * await client.setBusinessAccountBio(businessConnectionId, "Open from 8:00 to 20:00");
   * ```
   */
  setBusinessAccountBio(
    businessConnectionId: string,
    bio?: string,
  ): Promise<MethodsLibReturnType["setBusinessAccountBio"]>;
  /**
   * Changes the profile photo of a managed business account. Requires the can_edit_profile_photo business bot right. Returns True on success.
   * @example
   * ```ts
   * await client.setBusinessAccountProfilePhoto({
   *   businessConnectionId,
   *   photo: { type: "static", photo: createReadStream("./logo.jpg") },
   * });
   * ```
   */
  setBusinessAccountProfilePhoto(
    params: MethodParameters["setBusinessAccountProfilePhoto"],
  ): Promise<MethodsLibReturnType["setBusinessAccountProfilePhoto"]>;
  /**
   * Removes the current profile photo of a managed business account. Requires the can_edit_profile_photo business bot right. Returns True on success.
   * @example
   * ```ts
   * await client.removeBusinessAccountProfilePhoto(businessConnectionId);
   * ```
   */
  removeBusinessAccountProfilePhoto(
    businessConnectionId: string,
    isPublic?: boolean,
  ): Promise<MethodsLibReturnType["removeBusinessAccountProfilePhoto"]>;
  /**
   * Changes the privacy settings pertaining to incoming gifts in a managed business account. Requires the can_change_gift_settings business bot right. Returns True on success.
   * @example
   * ```ts
   * await client.setBusinessAccountGiftSettings({
   *   businessConnectionId,
   *   showGiftButton: true,
   *   acceptedGiftTypes: {
   *     unlimited_gifts: true,
   *     limited_gifts: true,
   *     unique_gifts: true,
   *     premium_subscription: false,
   *   },
   * });
   * ```
   */
  setBusinessAccountGiftSettings(
    params: MethodParameters["setBusinessAccountGiftSettings"],
  ): Promise<MethodsLibReturnType["setBusinessAccountGiftSettings"]>;
  /**
   * Returns the amount of Telegram Stars owned by a managed business account. Requires the can_view_gifts_and_stars business bot right. Returns StarAmount on success.
   * @example
   * ```ts
   * const balance = await client.getBusinessAccountStarBalance(businessConnectionId);
   * console.log(balance.amount);
   * ```
   */
  getBusinessAccountStarBalance(
    businessConnectionId: string,
  ): Promise<MethodsLibReturnType["getBusinessAccountStarBalance"]>;
  /**
   * Returns the gifts received and owned by a managed business account. Requires the can_view_gifts_and_stars business bot right. Returns OwnedGifts on success.
   * @example
   * ```ts
   * const gifts = await client.getBusinessAccountGifts({ businessConnectionId, limit: 20 });
   * ```
   */
  getBusinessAccountGifts(
    params: MethodParameters["getBusinessAccountGifts"],
  ): Promise<MethodsLibReturnType["getBusinessAccountGifts"]>;
  /**
   * Converts a given regular gift to Telegram Stars. Requires the can_convert_gifts_to_stars business bot right. Returns True on success.
   * @example
   * ```ts
   * await client.convertGiftToStars(businessConnectionId, ownedGiftId);
   * ```
   */
  convertGiftToStars(
    businessConnectionId: string,
    ownedGiftId: string,
  ): Promise<MethodsLibReturnType["convertGiftToStars"]>;
  /**
   * Upgrades a given regular gift to a unique gift. Requires the can_transfer_and_upgrade_gifts business bot right. Additionally requires the can_transfer_stars business bot right if the upgrade is paid. Returns True on success.
   * @example
   * ```ts
   * await client.upgradeGift({ businessConnectionId, ownedGiftId, keepOriginalDetails: true });
   * ```
   */
  upgradeGift(
    params: MethodParameters["upgradeGift"],
  ): Promise<MethodsLibReturnType["upgradeGift"]>;
  /**
   * Transfers an owned unique gift to another user. Requires the can_transfer_and_upgrade_gifts business bot right. Requires can_transfer_stars business bot right if the transfer is paid. Returns True on success.
   * @example
   * ```ts
   * await client.transferGift({ businessConnectionId, ownedGiftId, newOwnerChatId: 123456789, starCount: 25 });
   * ```
   */
  transferGift(
    params: MethodParameters["transferGift"],
  ): Promise<MethodsLibReturnType["transferGift"]>;
  /**
   * A method to get the current Telegram Stars balance of the bot. Requires no parameters. On success, returns a StarAmount object.
   * @example
   * ```ts
   * const balance = await client.getMyStarBalance();
   * console.log(balance.amount);
   * ```
   */
  getMyStarBalance(): Promise<MethodsLibReturnType["getMyStarBalance"]>;
  /**
   * Use this method to edit text, rich and game messages. On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await client.editMessageText({ chatId, messageId, text: "Done ✅" });
   * ```
   */
  editMessageText(
    params: MethodParameters["editMessageText"],
  ): Promise<MethodsLibReturnType["editMessageText"]>;
  /**
   * Use this method to edit captions of messages. On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await client.editMessageCaption({ chatId, messageId, caption: "New caption" });
   * ```
   */
  editMessageCaption(
    params: MethodParameters["editMessageCaption"],
  ): Promise<MethodsLibReturnType["editMessageCaption"]>;
  /**
   * Use this method to edit animation, audio, document, live photo, photo, or video messages, or to replace a text or a rich message with a media. If a message is part of a message album, then it can be edited only to an audio for audio albums, only to a document for document albums and to a photo, a live photo, or a video otherwise. When an inline message is edited, a new file can't be uploaded; use a previously uploaded file via its file_id or specify a URL. On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * await client.editMessageMedia({
   *   chatId,
   *   messageId,
   *   media: { type: "photo", media: "https://example.com/new.jpg" },
   * });
   * ```
   */
  editMessageMedia(
    params: MethodParameters["editMessageMedia"],
  ): Promise<MethodsLibReturnType["editMessageMedia"]>;
  /**
   * Use this method to edit live location messages. A location can be edited until its live_period expires or editing is explicitly disabled by a call to stopMessageLiveLocation. On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned.
   * @example
   * ```ts
   * await client.editMessageLiveLocation({ chatId, messageId, latitude: 50.4502, longitude: 30.5236 });
   * ```
   */
  editMessageLiveLocation(
    params: MethodParameters["editMessageLiveLocation"],
  ): Promise<MethodsLibReturnType["editMessageLiveLocation"]>;
  /**
   * Use this method to stop updating a live location message before live_period expires. On success, if the message is not an inline message, the edited Message is returned, otherwise True is returned.
   * @example
   * ```ts
   * await client.stopMessageLiveLocation({ chatId, messageId });
   * ```
   */
  stopMessageLiveLocation(
    params: MethodParameters["stopMessageLiveLocation"],
  ): Promise<MethodsLibReturnType["stopMessageLiveLocation"]>;
  /**
   * Use this method to edit data of a widget in a message sent by the bot or via the bot (for inline bots). Public data of a shared widget can be changed at most once per second. On success, True is returned.
   * @example
   * ```ts
   * await client.editMessageWidgetData({ chatId, messageId, publicData: JSON.stringify({ score: 10 }) });
   * ```
   */
  editMessageWidgetData(
    params: MethodParameters["editMessageWidgetData"],
  ): Promise<MethodsLibReturnType["editMessageWidgetData"]>;
  /**
   * Use this method to edit public data of a shared widget created by the bot. A shared widget can be edited at most once per second. On success, True is returned.
   * @example
   * ```ts
   * await client.editSharedWidgetData({ widgetId, publicData: JSON.stringify({ online: 42 }) });
   * ```
   */
  editSharedWidgetData(
    params: MethodParameters["editSharedWidgetData"],
  ): Promise<MethodsLibReturnType["editSharedWidgetData"]>;
  /**
   * Use this method to edit only the reply markup of messages. On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   * @example
   * ```ts
   * const keyboard = new InlineKeyboardBuilder().text("Done", "done");
   * await client.editMessageReplyMarkup({ chatId, messageId, replyMarkup: keyboard });
   * ```
   */
  editMessageReplyMarkup(
    params: MethodParameters["editMessageReplyMarkup"],
  ): Promise<MethodsLibReturnType["editMessageReplyMarkup"]>;
  /**
   * Use this method to stop a poll which was sent by the bot. On success, the stopped Poll is returned.
   * @example
   * ```ts
   * const poll = await client.stopPoll({ chatId, messageId });
   * ```
   */
  stopPoll(
    params: MethodParameters["stopPoll"],
  ): Promise<MethodsLibReturnType["stopPoll"]>;
  /**
   * Use this method to send static .WEBP, animated .TGS, or video .WEBM stickers. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendSticker({ chatId, sticker: fileId });
   * ```
   */
  sendSticker(
    params: MethodParameters["sendSticker"],
  ): Promise<MethodsLibReturnType["sendSticker"]>;
  /**
   * Use this method to get a sticker set. On success, a StickerSet object is returned.
   * @example
   * ```ts
   * const set = await client.getStickerSet("my_stickers_by_bot");
   * ```
   */
  getStickerSet(name: string): Promise<MethodsLibReturnType["getStickerSet"]>;
  /**
   * Use this method to get information about custom emoji stickers by their identifiers. Returns an Array of Sticker objects.
   * @example
   * ```ts
   * const stickers = await client.getCustomEmojiStickers([customEmojiId]);
   * ```
   */
  getCustomEmojiStickers(
    customEmojiIds: string[],
  ): Promise<MethodsLibReturnType["getCustomEmojiStickers"]>;
  /**
   * Use this method to upload a file with a sticker for later use in the createNewStickerSet and addStickerToSet methods (the file can be used multiple times). Returns the uploaded File on success.
   * @example
   * ```ts
   * const file = await client.uploadStickerFile({
   *   userId,
   *   sticker: createReadStream("./cat.webp"),
   *   stickerFormat: "static",
   * });
   * ```
   */
  uploadStickerFile(
    params: MethodParameters["uploadStickerFile"],
  ): Promise<MethodsLibReturnType["uploadStickerFile"]>;
  /**
   * Use this method to create a new sticker set owned by a user. The bot will be able to edit the sticker set thus created. Returns True on success.
   * @example
   * ```ts
   * await client.createNewStickerSet({
   *   userId,
   *   name: "my_stickers_by_bot",
   *   title: "My stickers",
   *   stickers: [{ sticker: fileId, format: "static", emoji_list: ["😺"] }],
   * });
   * ```
   */
  createNewStickerSet(
    params: MethodParameters["createNewStickerSet"],
  ): Promise<MethodsLibReturnType["createNewStickerSet"]>;
  /**
   * Use this method to add a new sticker to a set created by the bot. The format of the added sticker must match the format of the other stickers in the set. Emoji sticker sets can have up to 200 stickers. Animated and video sticker sets can have up to 50 stickers. Static sticker sets can have up to 120 stickers. Returns True on success.
   * @example
   * ```ts
   * await client.addStickerToSet({
   *   userId,
   *   name: "my_stickers_by_bot",
   *   sticker: { sticker: fileId, format: "static", emoji_list: ["😺"] },
   * });
   * ```
   */
  addStickerToSet(
    params: MethodParameters["addStickerToSet"],
  ): Promise<MethodsLibReturnType["addStickerToSet"]>;
  /**
   * Use this method to replace an existing sticker in a sticker set with a new one. The method is equivalent to calling deleteStickerFromSet, then addStickerToSet, then setStickerPositionInSet. Returns True on success.
   * @example
   * ```ts
   * await client.replaceStickerInSet({
   *   userId,
   *   name: "my_stickers_by_bot",
   *   oldSticker: oldFileId,
   *   sticker: { sticker: fileId, format: "static", emoji_list: ["😺"] },
   * });
   * ```
   */
  replaceStickerInSet(
    params: MethodParameters["replaceStickerInSet"],
  ): Promise<MethodsLibReturnType["replaceStickerInSet"]>;
  /**
   * Use this method to move a sticker in a set created by the bot to a specific position. Returns True on success.
   * @example
   * ```ts
   * await client.setStickerPositionInSet(fileId, 0);
   * ```
   */
  setStickerPositionInSet(
    sticker: string,
    position: number,
  ): Promise<MethodsLibReturnType["setStickerPositionInSet"]>;
  /**
   * Use this method to delete a sticker from a set created by the bot. Returns True on success.
   * @example
   * ```ts
   * await client.deleteStickerFromSet(fileId);
   * ```
   */
  deleteStickerFromSet(
    sticker: string,
  ): Promise<MethodsLibReturnType["deleteStickerFromSet"]>;
  /**
   * Use this method to change the list of emoji assigned to a regular or custom emoji sticker. The sticker must belong to a sticker set created by the bot. Returns True on success.
   * @example
   * ```ts
   * await client.setStickerEmojiList(fileId, ["😺", "😸"]);
   * ```
   */
  setStickerEmojiList(
    sticker: string,
    emojiList: string[],
  ): Promise<MethodsLibReturnType["setStickerEmojiList"]>;
  /**
   * Use this method to change search keywords assigned to a regular or custom emoji sticker. The sticker must belong to a sticker set created by the bot. Returns True on success.
   * @example
   * ```ts
   * await client.setStickerKeywords(fileId, ["cat", "smile"]);
   * ```
   */
  setStickerKeywords(
    sticker: string,
    keywords?: string[],
  ): Promise<MethodsLibReturnType["setStickerKeywords"]>;
  /**
   * Use this method to change the mask position of a mask sticker. The sticker must belong to a sticker set that was created by the bot. Returns True on success.
   * @example
   * ```ts
   * await client.setStickerMaskPosition(fileId, { point: "eyes", x_shift: 0, y_shift: 0, scale: 1 });
   * ```
   */
  setStickerMaskPosition(
    sticker: string,
    maskPosition?: MethodParameters["setStickerMaskPosition"]["maskPosition"],
  ): Promise<MethodsLibReturnType["setStickerMaskPosition"]>;
  /**
   * Use this method to set the title of a created sticker set. Returns True on success.
   * @example
   * ```ts
   * await client.setStickerSetTitle("my_stickers_by_bot", "Cats");
   * ```
   */
  setStickerSetTitle(
    name: string,
    title: string,
  ): Promise<MethodsLibReturnType["setStickerSetTitle"]>;
  /**
   * Use this method to set the thumbnail of a regular or mask sticker set. The format of the thumbnail file must match the format of the stickers in the set. Returns True on success.
   * @example
   * ```ts
   * await client.setStickerSetThumbnail({
   *   name: "my_stickers_by_bot",
   *   userId,
   *   thumbnail: createReadStream("./thumbnail.webp"),
   *   format: "static",
   * });
   * ```
   */
  setStickerSetThumbnail(
    params: MethodParameters["setStickerSetThumbnail"],
  ): Promise<MethodsLibReturnType["setStickerSetThumbnail"]>;
  /**
   * Use this method to set the thumbnail of a custom emoji sticker set. Returns True on success.
   * @example
   * ```ts
   * await client.setCustomEmojiStickerSetThumbnail("my_emoji_by_bot", customEmojiId);
   * ```
   */
  setCustomEmojiStickerSetThumbnail(
    name: string,
    customEmojiId?: string,
  ): Promise<MethodsLibReturnType["setCustomEmojiStickerSetThumbnail"]>;
  /**
   * Posts a story on behalf of a managed business account. Requires the can_manage_stories business bot right. Returns Story on success.
   * @example
   * ```ts
   * const story = await client.postStory({
   *   businessConnectionId,
   *   content: { type: "photo", photo: createReadStream("./story.jpg") },
   *   activePeriod: 86400,
   * });
   * ```
   */
  postStory(
    args: MethodParameters["postStory"],
  ): Promise<MethodsLibReturnType["postStory"]>;
  /**
   * Reposts a story on behalf of a business account from another business account. Both business accounts must be managed by the same bot, and the story on the source account must have been posted (or reposted) by the bot. Requires the can_manage_stories business bot right for both business accounts. Returns Story on success.
   * @example
   * ```ts
   * await client.repostStory({
   *   businessConnectionId,
   *   fromChatId: 123456789,
   *   fromStoryId: 1,
   *   activePeriod: 86400,
   * });
   * ```
   */
  repostStory(
    args: MethodParameters["repostStory"],
  ): Promise<MethodsLibReturnType["repostStory"]>;
  /**
   * Edits a story previously posted by the bot on behalf of a managed business account. Requires the can_manage_stories business bot right. Returns Story on success.
   * @example
   * ```ts
   * await client.editStory({
   *   businessConnectionId,
   *   storyId,
   *   content: { type: "photo", photo: createReadStream("./story.jpg") },
   *   caption: "New caption",
   * });
   * ```
   */
  editStory(
    args: MethodParameters["editStory"],
  ): Promise<MethodsLibReturnType["editStory"]>;
  /**
   * Deletes a story previously posted by the bot on behalf of a managed business account. Requires the can_manage_stories business bot right. Returns True on success.
   * @example
   * ```ts
   * await client.deleteStory(businessConnectionId, storyId);
   * ```
   */
  deleteStory(
    businessConnectionId: string,
    storyId: number,
  ): Promise<MethodsLibReturnType["deleteStory"]>;
  /**
   * Returns the list of gifts that can be sent by the bot to users and channel chats. Requires no parameters. Returns a Gifts object.
   * @example
   * ```ts
   * const gifts = await client.getAvailableGifts();
   * for (const gift of gifts) console.log(gift.id);
   * ```
   */
  getAvailableGifts(): Promise<MethodsLibReturnType["getAvailableGifts"]>;
  /**
   * Sends a gift to the given user or channel chat. The gift can't be converted to Telegram Stars by the receive. Returns True on success.
   * @example
   * ```ts
   * await client.sendGift({ userId, giftId, text: "Thank you!" });
   * ```
   */
  sendGift(
    params: MethodParameters["sendGift"],
  ): Promise<MethodsLibReturnType["sendGift"]>;
  /**
   * Gifts a Telegram Premium subscription to the given user. Returns True on success.
   * @example
   * ```ts
   * await client.giftPremiumSubscription({ userId, monthCount: 3, starCount: 1000 });
   * ```
   */
  giftPremiumSubscription(
    args: MethodParameters["giftPremiumSubscription"],
  ): Promise<MethodsLibReturnType["giftPremiumSubscription"]>;
  /**
   * Transfers Telegram Stars from the business account balance to the bot's balance. Requires the can_transfer_stars business bot right. Returns True on success.
   * @example
   * ```ts
   * await client.transferBusinessAccountStars(businessConnectionId, 100);
   * ```
   */
  transferBusinessAccountStars(
    businessConnectionId: string,
    starCount: number,
  ): Promise<MethodsLibReturnType["transferBusinessAccountStars"]>;
  /**
   * Deletes a regular gift owned by a managed business account without receiving Telegram Stars for it. Requires the can_convert_gifts_to_stars business bot right. The gift can be deleted only if it isn't limited (the field totalCount of the Gift is omitted) and wasn't refunded. Returns True on success.
   * @param businessConnectionId - Unique identifier of the business connection
   * @param ownedGiftId - Unique identifier of the regular gift that should be deleted
   * @example
   * ```ts
   * await client.deleteBusinessAccountGift(businessConnectionId, ownedGiftId);
   * ```
   */
  deleteBusinessAccountGift(
    businessConnectionId: string,
    ownedGiftId: string,
  ): Promise<MethodsLibReturnType["deleteBusinessAccountGift"]>;
  /**
   * Use this method to delete a sticker set that was created by the bot. Returns True on success.
   * @example
   * ```ts
   * await client.deleteStickerSet("my_stickers_by_bot");
   * ```
   */
  deleteStickerSet(
    name: string,
  ): Promise<MethodsLibReturnType["deleteStickerSet"]>;
  /** Use this method to send answers to callback queries sent from inline keyboards. The answer will be displayed to the user as a notification at the top of the chat screen or as an alert. On success, True is returned.
   * Alternatively, the user can be redirected to the specified Game URL. For this option to work, you must first create a game for your bot via BotFather and accept the terms. Otherwise, you may use links like t.me/your_bot?start=XXXX that open your bot with a parameter.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.text("Hello!");
   * await client.answerInlineQuery({
   *   inlineQueryId: queryId,
   *   results: [InlineQueryResultBuilder.article("1", "Greeting", content)],
   *   cacheTime: 60,
   * });
   * ```
   */
  answerInlineQuery(
    params: MethodParameters["answerInlineQuery"],
  ): Promise<MethodsLibReturnType["answerInlineQuery"]>;
  /**
   * Use this method to set the result of an interaction with a Web App and send a corresponding message on behalf of the user to the chat from which the query originated. On success, a SentWebAppMessage object is returned.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.text("Order accepted");
   * await client.answerWebAppQuery(queryId, InlineQueryResultBuilder.article("1", "Order", content));
   * ```
   */
  answerWebAppQuery(
    webAppQueryId: string,
    result: MethodParameters["answerWebAppQuery"]["result"],
  ): Promise<MethodsLibReturnType["answerWebAppQuery"]>;
  /**
   * Stores a message that can be sent by a user of a Mini App. Returns a PreparedInlineMessage object.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.text("Join us!");
   * const prepared = await client.savePreparedInlineMessage({
   *   userId,
   *   result: InlineQueryResultBuilder.article("1", "Invitation", content),
   *   allowUserChats: true,
   * });
   * ```
   */
  savePreparedInlineMessage(
    params: MethodParameters["savePreparedInlineMessage"],
  ): Promise<MethodsLibReturnType["savePreparedInlineMessage"]>;
  /**
   * Stores a keyboard button that can be used by a user within a Mini App. Returns a PreparedKeyboardButton object.
   * @example
   * ```ts
   * await client.savePreparedKeyboardButton({
   *   userId,
   *   button: KeyboardBuilder.requestManagedBot("Create a bot", 1),
   * });
   * ```
   */
  savePreparedKeyboardButton(
    params: MethodParameters["savePreparedKeyboardButton"],
  ): Promise<MethodsLibReturnType["savePreparedKeyboardButton"]>;
  /**
   * Use this method to send invoices. On success, the sent Message is returned.
   * @example
   * ```ts
   * // Telegram Stars don't need a provider token
   * await client.sendInvoice({
   *   chatId,
   *   title: "Coffee",
   *   description: "A cup of coffee",
   *   payload: "coffee",
   *   currency: "XTR",
   *   prices: [{ label: "Coffee", amount: 10 }],
   * });
   * ```
   */
  sendInvoice(
    params: MethodParameters["sendInvoice"],
  ): Promise<MethodsLibReturnType["sendInvoice"]>;
  /**
   * Use this method to create a link for an invoice. Returns the created invoice link as String on success.
   * @example
   * ```ts
   * const link = await client.createInvoiceLink({
   *   title: "Coffee",
   *   description: "A cup of coffee",
   *   payload: "coffee",
   *   currency: "XTR",
   *   prices: [{ label: "Coffee", amount: 10 }],
   * });
   * ```
   */
  createInvoiceLink(
    params: MethodParameters["createInvoiceLink"],
  ): Promise<MethodsLibReturnType["createInvoiceLink"]>;
  /**
   * Allows the bot to cancel or re-enable extension of a subscription paid in Telegram Stars. Returns True on success.
   * @example
   * ```ts
   * await client.editUserStarSubscription({ userId, telegramPaymentChargeId: paymentId, isCanceled: true });
   * ```
   */
  editUserStarSubscription(
    params: MethodParameters["editUserStarSubscription"],
  ): Promise<MethodsLibReturnType["editUserStarSubscription"]>;
  /**
   * Verifies a user on behalf of the organization which is represented by the bot. Returns True on success.
   * @param userId - Unique identifier of the target user.
   * @param description - Custom description for the verification; 0-70 characters. Must be empty if the organization isn't allowed to provide a custom verification description.
   * @param options - Options for parsing entities in the custom description. Only “text_link” entities are supported.
   * @example
   * ```ts
   * await client.verifyUser(userId, "Official support");
   * ```
   */
  verifyUser(
    userId: string | number,
    description?: string,
    options?: Omit<
      MethodParameters["verifyUser"],
      "userId" | "customDescription"
    >,
  ): Promise<MethodsLibReturnType["verifyUser"]>;
  /**
   * Verifies a chat on behalf of the organization which is represented by the bot. Returns True on success.
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username).
   * @param description - Custom description for the verification; 0-70 characters. Must be empty if the organization isn't allowed to provide a custom verification description.
   * @param options - Options for parsing entities in the custom description. Only “text_link” entities are supported.
   * @example
   * ```ts
   * await client.verifyChat(chatId, "Official channel");
   * ```
   */
  verifyChat(
    chatId: string | number,
    description?: string,
    options?: Omit<
      MethodParameters["verifyChat"],
      "chatId" | "customDescription"
    >,
  ): Promise<MethodsLibReturnType["verifyChat"]>;
  /**
   * Removes verification from a user who is currently verified on behalf of the organization represented by the bot. Returns True on success.
   * @param userId - Unique identifier of the target user.
   * @example
   * ```ts
   * await client.removeUserVerification(userId);
   * ```
   */
  removeUserVerification(
    userId: number | string,
  ): Promise<MethodsLibReturnType["removeUserVerification"]>;
  /**
   * Removes verification from a chat that is currently verified on behalf of the organization represented by the bot. Returns True on success.
   * @param chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @example
   * ```ts
   * await client.removeChatVerification(chatId);
   * ```
   */
  removeChatVerification(
    chatId: number | string,
  ): Promise<MethodsLibReturnType["removeChatVerification"]>;
  /**
   * If you sent an invoice requesting a shipping address and the parameter is_flexible was specified, the Bot API will send an Update with a shipping_query field to the bot. Use this method to reply to shipping queries. On success, True is returned.
   * @example
   * ```ts
   * await client.answerShippingQuery({
   *   shippingQueryId: queryId,
   *   ok: true,
   *   shippingOptions: [{ id: "post", title: "Post", prices: [{ label: "Delivery", amount: 500 }] }],
   * });
   * ```
   */
  answerShippingQuery(
    params: MethodParameters["answerShippingQuery"],
  ): Promise<MethodsLibReturnType["answerShippingQuery"]>;
  /**
   * Once the user has confirmed their payment and shipping details, the Bot API sends the final confirmation in the form of an Update with the field pre_checkout_query. Use this method to respond to such pre-checkout queries. On success, True is returned. Note: The Bot API must receive an answer within 10 seconds after the pre-checkout query was sent.
   * @example
   * ```ts
   * await client.answerPreCheckoutQuery({ preCheckoutQueryId: queryId, ok: true });
   * ```
   */
  answerPreCheckoutQuery(
    params: MethodParameters["answerPreCheckoutQuery"],
  ): Promise<MethodsLibReturnType["answerPreCheckoutQuery"]>;
  /**
   * Returns the bot's Telegram Star transactions in chronological order. On success, returns a StarTransactions object.
   * @example
   * ```ts
   * const transactions = await client.getStarTransactions(0, 20);
   * ```
   */
  getStarTransactions(
    offset?: number,
    limit?: number,
  ): Promise<MethodsLibReturnType["getStarTransactions"]>;
  /**
   * Refunds a successful payment in Telegram Stars. Returns True on success
   * @example
   * ```ts
   * await client.refundStarPayment(userId, paymentId);
   * ```
   */
  refundStarPayment(
    userId: number | string,
    telegramPaymentChargeId: string,
  ): Promise<MethodsLibReturnType["refundStarPayment"]>;
  /** Informs a user that some of the Telegram Passport elements they provided contains errors. The user will not be able to re-submit their Passport to you until the errors are fixed (the contents of the field for which you returned the error must change). Returns True on success.
  
	Use this if the data submitted by the user doesn't satisfy the standards your service requires for any reason. For example, if a birthday date seems invalid, a submitted document is blurry, a scan shows evidence of tampering, etc. Supply some details in the error message to make sure the user knows how to correct the issues.
   * @example
   * ```ts
   * await client.setPassportDataErrors(userId, [
   *   {
   *     source: "data",
   *     type: "passport",
   *     field_name: "document_no",
   *     data_hash: dataHash,
   *     message: "The passport has expired",
   *   },
   * ]);
   * ```
   */
  setPassportDataErrors(
    userId: number | string,
    errors: MethodParameters["setPassportDataErrors"]["errors"],
  ): Promise<MethodsLibReturnType["setPassportDataErrors"]>;
  /**
   * Use this method to send a game. On success, the sent Message is returned.
   * @example
   * ```ts
   * await client.sendGame({ chatId, gameShortName: "my_game" });
   * ```
   */
  sendGame(
    params: MethodParameters["sendGame"],
  ): Promise<MethodsLibReturnType["sendGame"]>;
  /**
   * Use this method to set the score of the specified user in a game message. On success, if the message is not an inline message, the Message is returned, otherwise True is returned. Returns an error, if the new score is not greater than the user's current score in the chat and force is False.
   * @example
   * ```ts
   * await client.setGameScore({ userId, score: 100, chatId, messageId });
   * ```
   */
  setGameScore(
    params: MethodParameters["setGameScore"],
  ): Promise<MethodsLibReturnType["setGameScore"]>;
  /** Use this method to get data for high score tables. Will return the score of the specified user and several of their neighbors in a game. Returns an Array of GameHighScore objects.
  
	This method will currently return scores for the target user, plus two of their closest neighbors on each side. Will also return the top three users if the user and their neighbors are not among them. Please note that this behavior is subject to change.
   * @example
   * ```ts
   * const scores = await client.getGameHighScores({ userId, chatId, messageId });
   * ```
   */
  getGameHighScores(
    params: MethodParameters["getGameHighScores"],
  ): Promise<MethodsLibReturnType["getGameHighScores"]>;
  /**
   * Use this method to edit an ephemeral text message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline. On success, True is returned.
   * @example
   * ```ts
   * await client.editEphemeralMessageText({ chatId, receiverUserId: userId, ephemeralMessageId, text: "Done ✅" });
   * ```
   */
  editEphemeralMessageText(
    params: MethodParameters["editEphemeralMessageText"],
  ): Promise<MethodsLibReturnType["editEphemeralMessageText"]>;
  /**
   * Use this method to edit the media of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline. On success, True is returned.
   * @example
   * ```ts
   * await client.editEphemeralMessageMedia({
   *   chatId,
   *   receiverUserId: userId,
   *   ephemeralMessageId,
   *   media: { type: "photo", media: "https://example.com/new.jpg" },
   * });
   * ```
   */
  editEphemeralMessageMedia(
    params: MethodParameters["editEphemeralMessageMedia"],
  ): Promise<MethodsLibReturnType["editEphemeralMessageMedia"]>;
  /**
   * Use this method to edit the caption of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline. On success, True is returned.
   * @example
   * ```ts
   * await client.editEphemeralMessageCaption({
   *   chatId,
   *   receiverUserId: userId,
   *   ephemeralMessageId,
   *   caption: "New caption",
   * });
   * ```
   */
  editEphemeralMessageCaption(
    params: MethodParameters["editEphemeralMessageCaption"],
  ): Promise<MethodsLibReturnType["editEphemeralMessageCaption"]>;
  /**
   * Use this method to edit only the reply markup of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline. On success, True is returned.
   * @example
   * ```ts
   * const keyboard = new InlineKeyboardBuilder().text("Done", "done");
   * await client.editEphemeralMessageReplyMarkup({
   *   chatId,
   *   receiverUserId: userId,
   *   ephemeralMessageId,
   *   replyMarkup: keyboard,
   * });
   * ```
   */
  editEphemeralMessageReplyMarkup(
    params: MethodParameters["editEphemeralMessageReplyMarkup"],
  ): Promise<MethodsLibReturnType["editEphemeralMessageReplyMarkup"]>;
  /** Use this method to delete a message, including service messages, with the following limitations:
   * - A message can only be deleted if it was sent less than 48 hours ago.
   * - Service messages about a supergroup, channel, or forum topic creation can't be deleted.
   * - A dice message in a private chat can only be deleted if it was sent more than 24 hours ago.
   * - Bots can delete outgoing messages in private chats, groups, and supergroups.
   * - Bots can delete incoming messages in private chats.
   * - Bots granted can_post_messages permissions can delete outgoing messages in channels.
   * - If the bot is an administrator of a group, it can delete any message there.
   * - If the bot has can_delete_messages administrator right in a supergroup or a channel, it can delete any message there.
   * - If the bot has can_manage_direct_messages administrator right in a channel, it can delete any message in the corresponding direct messages chat.
   * Returns True on success.
   * @example
   * ```ts
   * await client.deleteMessage(chatId, messageId);
   * ```
   */
  deleteMessage(
    chatId: number | string,
    messageId: number | string,
  ): Promise<MethodsLibReturnType["deleteMessage"]>;
  /**
   * Use this method to delete an ephemeral message. Note that it is not guaranteed that the user will receive the message deletion event, especially if they are offline. Returns True on success.
   * @example
   * ```ts
   * await client.deleteEphemeralMessage({ chatId, receiverUserId: userId, ephemeralMessageId });
   * ```
   */
  deleteEphemeralMessage(
    args: MethodParameters["deleteEphemeralMessage"],
  ): Promise<MethodsLibReturnType["deleteEphemeralMessage"]>;
  /**
   * Use this method to delete multiple messages simultaneously. Returns True on success.
   * @example
   * ```ts
   * await client.deleteMessages(chatId, [10, 11, 12]);
   * ```
   */
  deleteMessages(
    chatId: number | string,
    messageIds: (number | string)[],
  ): Promise<MethodsLibReturnType["deleteMessages"]>;
  /**
   * Use this method to remove up to 10000 recent reactions in a group or a supergroup chat added by a given user or chat. The bot must have the 'can_delete_messages' administrator right in the chat. Returns True on success.
   * @example
   * ```ts
   * await client.deleteMessageReaction({ chatId, messageId, userId });
   * ```
   */
  deleteMessageReaction(
    params: MethodParameters["deleteMessageReaction"],
  ): Promise<MethodsLibReturnType["deleteMessageReaction"]>;
  /**
   * Use this method to remove up to 10000 recent reactions in a group or a supergroup chat added by a given user or chat. The bot must have the 'can_delete_messages' administrator right in the chat. Returns True on success.
   * @example
   * ```ts
   * await client.deleteAllMessageReactions({ chatId, userId });
   * ```
   */
  deleteAllMessageReactions(
    params: MethodParameters["deleteAllMessageReactions"],
  ): Promise<MethodsLibReturnType["deleteAllMessageReactions"]>;
  /**
   * Delete messages on behalf of a business account. Requires the can_delete_outgoing_messages business bot right to delete messages sent by the bot itself, or the can_delete_all_messages business bot right to delete any message. Returns True on success.
   * @example
   * ```ts
   * await client.deleteBusinessMessages(businessConnectionId, [10, 11, 12]);
   * ```
   */
  deleteBusinessMessages(
    businessConnectionId: string,
    messageIds: (number | string)[],
  ): Promise<MethodsLibReturnType["deleteBusinessMessages"]>;
}

/** Represents a client for handling Telegram updates using long polling. */
export declare class PollingClient {
  readonly client: TelegramClient;
  /** The offset used to keep track of the latest updates. */
  offset: number;
  /** Indicates whether the polling client is closed. */
  isClosed: boolean;
  /**
   * Creates an instance of PollingClient.
   * @param client - The Telegram client instance.
   * @param offset - The initial offset for polling.
   */
  constructor(client: TelegramClient, offset?: number);
  /**
   * Starts the polling process to receive updates from Telegram.
   * @param options - The polling options.
   * @example
   * ```ts
   * // client.login() does the same and also deletes the webhook
   * await client.polling.startPolling({ timeout: 30, limit: 100 });
   * ```
   */
  startPolling(options?: ILoginOptions["polling"]): Promise<void>;
  /**
   * Polls for new updates from Telegram.
   * @param options - The polling options.
   * @example
   * ```ts
   * await client.polling.poll({ timeout: 30 });
   * ```
   */
  poll(options: ILoginOptions["polling"]): Promise<void>;
  /**
   * Tells Telegram which updates were handled, so that they are not sent again after a restart.
   * @example
   * ```ts
   * // client.destroy() does the same
   * client.polling.close();
   * await client.polling.confirmOffset();
   * ```
   */
  confirmOffset(): Promise<void>;
  /**
   * Closes the polling client: aborts the current request and stops further updates.
   * @returns The closed state of the polling client.
   * @example
   * ```ts
   * client.polling.close();
   * ```
   */
  close(): boolean;
}

/** Represents a client for handling Telegram updates using webhooks. */
export declare class WebhookClient {
  readonly client: TelegramClient;
  /** The offset used to keep track of the latest updates. */
  offset: number;
  /** Indicates whether the webhook client is closed. */
  isClosed: boolean;
  /** The HTTP or HTTPS server for handling webhook requests. */
  webhookServer: http.Server | https.Server | null;
  /**
   * Filters incoming webhook requests to verify their authenticity.
   * @param request - The incoming request.
   * @param options - The options for filtering the request.
   * @returns Whether the request is valid.
   */
  webhookFilter: (
    request: IncomingMessage & {
      body?: Update;
    },
    options: {
      path: string;
      token: string;
      secretToken?: string;
    },
  ) => boolean;
  /**
   * Creates an instance of WebhookClient.
   * @param client - The Telegram client instance.
   */
  constructor(client: TelegramClient);
  /**
   * Starts the webhook server to receive updates from Telegram.
   * @param path - The path for the webhook endpoint.
   * @param secretToken - The secret token for verifying webhook requests.
   * @param options - The options for the webhook server.
   * @example
   * ```ts
   * // client.login() does the same and also calls setWebhook
   * await client.webhook.startWebhook("/telegram", "my-secret", { port: 3000, host: "0.0.0.0" });
   * ```
   */
  startWebhook(
    path?: string,
    secretToken?: string,
    options?: {
      tlsOptions?: TlsOptions;
      port?: number;
      host?: string;
      requestCallback?: RequestListener;
    },
  ): Promise<void>;
  /**
   * Creates a callback function for handling webhook requests.
   * Without `secretToken` the callback accepts requests from anyone who knows the path and emits a warning.
   * Only `POST` requests with the `application/json` content type are accepted, others are answered with the 405 and 415 statuses.
   * A request with a body larger than 1 MB is answered with the 413 status and its connection is closed.
   * @param requestCallback - Handles the requests to other paths than the webhook path, for example a health check. Without it they are answered with the 403 status.
   * @param options - The options for creating the webhook callback.
   * @returns The created callback function.
   * @example
   * ```ts
   * // Use the callback with your own HTTP server
   * const callback = await client.webhook.createWebhookCallback(undefined, {
   *   path: "/telegram",
   *   secretToken: "my-secret",
   * });
   * createServer(callback).listen(3000);
   * ```
   */
  createWebhookCallback(
    requestCallback?: RequestListener,
    {
      path,
      secretToken,
    }?: {
      path?: string;
      secretToken?: string;
    },
  ): Promise<
    | RequestListener
    | ((
        request: IncomingMessage & {
          body?: Update;
        },
        response: ServerResponse,
      ) => void)
  >;
  /**
   * Closes the webhook server.
   * @returns The closed state of the webhook client.
   * @example
   * ```ts
   * await client.webhook.close();
   * ```
   */
  close(): Promise<boolean>;
}

/** Handles incoming updates from the Telegram API and routes them to the appropriate event handlers. */
export declare class WorkerClient {
  readonly client: TelegramClient;
  /**
   * Creates an instance of WorkerClient.
   * @param client - The Telegram client instance.
   */
  constructor(client: TelegramClient);
  /**
   * Processes an incoming update and stores the result in the updates cache of the client.
   * @param data - The update data received from Telegram.
   * @example
   * ```ts
   * // Pass an update received in your own way, for example in a serverless function
   * client.worker.handleUpdate(update);
   * ```
   */
  handleUpdate(data: Update): void;
  /**
   * Processes an incoming update and emits the corresponding event.
   * @param data - The update data received from Telegram.
   * @example
   * ```ts
   * const result = client.worker.processUpdate(update);
   * ```
   */
  processUpdate(
    data: Update,
  ):
    | Message
    | BusinessConnection
    | BusinessMessagesDeleted
    | MessageReactionUpdated
    | MessageReactionCountUpdated
    | InlineQuery
    | ChosenInlineResult
    | CallbackQuery
    | ShippingQuery
    | PreCheckoutQuery
    | Poll
    | PollAnswer
    | ChatMemberUpdated
    | ChatJoinRequest
    | ChatBoostUpdated
    | ChatBoostRemoved
    | PaidMediaPurchased
    | BotSubscriptionUpdated
    | MessageGenerationStopped;
  /**
   * Handles new messages, channel posts, business or guest messages.
   * @param data - The message data.
   * @param event - The event to emit, defaults to `message`.
   * @example
   * ```ts
   * if (update.message) client.worker.onMessage(update.message);
   * if (update.channel_post) client.worker.onMessage(update.channel_post, Events.ChannelPost);
   * ```
   */
  onMessage(
    data:
      | NonNullable<Update["message"]>
      | NonNullable<Update["channel_post"]>
      | NonNullable<Update["business_message"]>
      | NonNullable<Update["guest_message"]>,
    event?: "message" | "guestMessage" | "channelPost" | "businessMessage",
  ): Message;
  /**
   * Handles new business connections.
   * @param data - The business connection data.
   * @example
   * ```ts
   * if (update.business_connection) client.worker.onBusinessConnection(update.business_connection);
   * ```
   */
  onBusinessConnection(
    data: NonNullable<Update["business_connection"]>,
  ): BusinessConnection;
  /**
   * Handles edited messages, channel posts, or business messages.
   * @param data - The edited message data.
   * @param event - The event to emit, defaults to `messageUpdate`.
   * @example
   * ```ts
   * if (update.edited_message) client.worker.onMessageEdit(update.edited_message);
   * ```
   */
  onMessageEdit(
    data:
      | NonNullable<Update["edited_message"]>
      | NonNullable<Update["edited_channel_post"]>
      | NonNullable<Update["edited_business_message"]>,
    event?: "messageUpdate" | "channelPostUpdate" | "businessMessageUpdate",
  ): Message;
  /**
   * Handles deleted business messages.
   * @param data - The deleted business messages data.
   * @example
   * ```ts
   * if (update.deleted_business_messages) {
   *   client.worker.onDeletedBusinessMessages(update.deleted_business_messages);
   * }
   * ```
   */
  onDeletedBusinessMessages(
    data: NonNullable<Update["deleted_business_messages"]>,
  ): BusinessMessagesDeleted;
  /**
   * Handles reactions to messages.
   * @param data - The message reaction data.
   * @example
   * ```ts
   * if (update.message_reaction) client.worker.onMessageReaction(update.message_reaction);
   * ```
   */
  onMessageReaction(
    data: NonNullable<Update["message_reaction"]>,
  ): MessageReactionUpdated;
  /**
   * Handles updates to message reaction counts.
   * @param data - The message reaction count data.
   * @example
   * ```ts
   * if (update.message_reaction_count) {
   *   client.worker.onMessageReactionCount(update.message_reaction_count);
   * }
   * ```
   */
  onMessageReactionCount(
    data: NonNullable<Update["message_reaction_count"]>,
  ): MessageReactionCountUpdated;
  /**
   * Handles incoming inline queries.
   * @param data - The inline query data.
   * @example
   * ```ts
   * if (update.inline_query) client.worker.onInlineQuery(update.inline_query);
   * ```
   */
  onInlineQuery(data: NonNullable<Update["inline_query"]>): InlineQuery;
  /**
   * Handles chosen inline results.
   * @param data - The chosen inline result data.
   * @example
   * ```ts
   * if (update.chosen_inline_result) client.worker.onChosenInlineResult(update.chosen_inline_result);
   * ```
   */
  onChosenInlineResult(
    data: NonNullable<Update["chosen_inline_result"]>,
  ): ChosenInlineResult;
  /**
   * Handles incoming callback queries.
   * @param data - The callback query data.
   * @example
   * ```ts
   * if (update.callback_query) client.worker.onCallbackQuery(update.callback_query);
   * ```
   */
  onCallbackQuery(data: NonNullable<Update["callback_query"]>): CallbackQuery;
  /**
   * Handles incoming queries from a widget in a message sent by the bot or via the bot.
   * @param data - The widget query data.
   * @example
   * ```ts
   * if (update.widget_query) client.worker.onWidgetQuery(update.widget_query);
   * ```
   */
  onWidgetQuery(data: NonNullable<Update["widget_query"]>): WidgetQuery;
  /**
   * Handles incoming queries from a forwarded message with a shared widget.
   * @param data - The shared widget query data.
   * @example
   * ```ts
   * if (update.shared_widget_query) client.worker.onSharedWidgetQuery(update.shared_widget_query);
   * ```
   */
  onSharedWidgetQuery(
    data: NonNullable<Update["shared_widget_query"]>,
  ): SharedWidgetQuery;
  /**
   * Handles incoming shipping queries.
   * @param data - The shipping query data.
   * @example
   * ```ts
   * if (update.shipping_query) client.worker.onShippingQuery(update.shipping_query);
   * ```
   */
  onShippingQuery(data: NonNullable<Update["shipping_query"]>): ShippingQuery;
  /**
   * Handles pre-checkout queries.
   * @param data - The pre-checkout query data.
   * @example
   * ```ts
   * if (update.pre_checkout_query) client.worker.onPreCheckoutQuery(update.pre_checkout_query);
   * ```
   */
  onPreCheckoutQuery(
    data: NonNullable<Update["pre_checkout_query"]>,
  ): PreCheckoutQuery;
  /**
   * Handles new polls.
   * @param data - The poll data.
   * @example
   * ```ts
   * if (update.poll) client.worker.onPoll(update.poll);
   * ```
   */
  onPoll(data: NonNullable<Update["poll"]>): Poll;
  /**
   * Handles new poll answers.
   * @param data - The poll answer data.
   * @example
   * ```ts
   * if (update.poll_answer) client.worker.onPollAnswer(update.poll_answer);
   * ```
   */
  onPollAnswer(data: NonNullable<Update["poll_answer"]>): PollAnswer;
  /**
   * Handles updates to the client's chat member status.
   * @param data - The chat member update data.
   * @example
   * ```ts
   * if (update.my_chat_member) client.worker.onMyChatMember(update.my_chat_member);
   * ```
   */
  onMyChatMember(
    data: NonNullable<Update["my_chat_member"]>,
  ): ChatMemberUpdated;
  /**
   * Handles updates to chat members.
   * @param data - The chat member update data.
   * @example
   * ```ts
   * if (update.chat_member) client.worker.onChatMember(update.chat_member);
   * ```
   */
  onChatMember(data: NonNullable<Update["chat_member"]>): ChatMemberUpdated;
  /**
   * Handles new chat members being added.
   * @param data - The message data containing new chat members.
   * @example
   * ```ts
   * if (update.message?.new_chat_members) client.worker.onChatMemberAdd(update.message);
   * ```
   */
  onChatMemberAdd(data: NonNullable<Update["message"]>): Message;
  /**
   * Handles chat members being removed.
   * @param data - The message data containing removed chat members.
   * @example
   * ```ts
   * if (update.message?.left_chat_member) client.worker.onChatMemberRemove(update.message);
   * ```
   */
  onChatMemberRemove(data: NonNullable<Update["message"]>): Message;
  /**
   * Handles chat join requests.
   * @param data - The chat join request data.
   * @example
   * ```ts
   * if (update.chat_join_request) client.worker.onChatJoinRequest(update.chat_join_request);
   * ```
   */
  onChatJoinRequest(
    data: NonNullable<Update["chat_join_request"]>,
  ): ChatJoinRequest;
  /**
   * Handles updates to chat boosts.
   * @param data - The chat boost update data.
   * @example
   * ```ts
   * if (update.chat_boost) client.worker.onChatBoost(update.chat_boost);
   * ```
   */
  onChatBoost(data: NonNullable<Update["chat_boost"]>): ChatBoostUpdated;
  /**
   * Handles removed chat boosts.
   * @param data - The removed chat boost data.
   * @example
   * ```ts
   * if (update.removed_chat_boost) client.worker.onRemovedChatBoost(update.removed_chat_boost);
   * ```
   */
  onRemovedChatBoost(
    data: NonNullable<Update["removed_chat_boost"]>,
  ): ChatBoostRemoved;
  /**
   * Handles purchased paid media.
   * @param data - The purchased paid media.
   * @example
   * ```ts
   * if (update.purchased_paid_media) client.worker.onPurchasedPaidMedia(update.purchased_paid_media);
   * ```
   */
  onPurchasedPaidMedia(
    data: NonNullable<Update["purchased_paid_media"]>,
  ): PaidMediaPurchased;
  /**
   * Handles managed bot events.
   * @param data - The managed bot data.
   * @example
   * ```ts
   * if (update.managed_bot) client.worker.onManagedUpdatedBot(update.managed_bot);
   * ```
   */
  onManagedUpdatedBot(
    data: NonNullable<Update["managed_bot"]>,
  ): ManagedBotUpdated;
  /**
   * Handles bot subscription updates.
   * @param data - The subscription update data.
   * @example
   * ```ts
   * if (update.subscription) client.worker.onBotSubscriptionUpdated(update.subscription);
   * ```
   */
  onBotSubscriptionUpdated(
    data: NonNullable<Update["subscription"]>,
  ): BotSubscriptionUpdated;
  /**
   * Handles bot message stopped updates.
   * @param data - The message stopped data.
   * @example
   * ```ts
   * if (update.stopped_message_generation) {
   *   client.worker.onStoppedMessageGeneration(update.stopped_message_generation);
   * }
   * ```
   */
  onStoppedMessageGeneration(
    data: NonNullable<Update["stopped_message_generation"]>,
  ): MessageGenerationStopped;
}

export declare class MenuButton {
  /** @param data - Data about the interface describes the bot's menu button in a private chat */
  constructor(data: import("@telegram.ts/types").MenuButton);
  /** The text on the button */
  text?: string;
  /** Description of the Web App that will be launched when the user presses the button. The Web App will be able to send an arbitrary message on behalf of the user using the method answerWebAppQuery. Alternatively, a t.me link to a Web App can be specified in the object instead of the Web App's URL, in which case the Web App will be opened as if the user pressed the link */
  webApp?: {
    url: string;
  };

  /**
   * @example
   * ```ts
   * if (menuButton.isDefaultAndCmd()) console.log("The menu shows the commands");
   * ```
   */
  isDefaultAndCmd(): this is this & {
    text?: undefined;
    webApp?: undefined;
  };

  /**
   * @example
   * ```ts
   * if (menuButton.isWebApp()) console.log(menuButton.text, menuButton.webApp.url);
   * ```
   */
  isWebApp(): this is this & {
    text: string;
    webApp: WebAppInfo;
  };
}

export declare class PreparedInlineMessage {
  /** @param data - Data about the inline message to be sent by a user of a Mini App. */
  constructor(data: import("@telegram.ts/types").PreparedInlineMessage);
  /** Unique identifier of the prepared message */
  id: string;
  /** Expiration date of the prepared message, in Unix time. Expired prepared messages can no longer be used */
  expirationUnixTime: number;
  /** Return the timestamp prepared message, in milliseconds */
  get expirationTimestamp(): number | null;
  /** Date the prepared message */
  get expirationAt(): Date | null;
}

export declare class ClientUser extends User {
  /**
   * @param client - The client that instantiated this
   * @param data - Full information about the bot itself that was returned by `getMe`
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").BotFullInfo,
  );
  /** Indicates if this user is a bot */
  isBot: true;
  /** Bot's username */
  username: string;
  /** If non-empty, the list of all active usernames of the bot */
  activeUsernames?: string[];
  /** Placeholder for inline queries, which is shown in the input field after the bot's username; omitted if the default placeholder is used */
  inlineQueryPlaceholder?: string;
  /** Represents a set of bot capabilities and provides methods to manage them. */
  capabilities: ClientCapabilities;
  /** The authentication token for the Telegram bot */
  get token(): string;
  /**
   * Fetch about the client/bot
   * @param options - options for fetch client/bot
   * @example
   * ```ts
   * const fresh = await botUser.fetch();
   * const full = await botUser.fetch({ fullInfo: true });
   * console.log(full.bio);
   * ```
   */
  override fetch(
    options?: Omit<IFetchOptions, "cache" | "fullInfo"> & { fullInfo?: false },
  ): Promise<ClientUser>;
  /**
   * Fetch about the client/bot
   * @param options - options for fetch client/bot
   */
  override fetch(
    options?: Omit<IFetchOptions, "cache" | "fullInfo"> & { fullInfo: true },
  ): Promise<ChatFullInfo>;
  /**
   * Fetch about the client/bot
   * @param options - options for fetch client/bot
   */
  override fetch(
    options?: Omit<IFetchOptions, "cache">,
  ): Promise<ClientUser | ChatFullInfo>;
  /**
   * Returns the bot's Telegram Star transactions in chronological order.
   * @param options - out parameters.
   * @returns On success, returns a StarTransactions object.
   * @example
   * ```ts
   * const transactions = await botUser.fetchStarTransactions({ limit: 20 });
   * for (const transaction of transactions) console.log(transaction.amount);
   * ```
   */
  fetchStarTransactions(options?: {
    /** The maximum number of transactions to be retrieved. Values between 1-100 are accepted. Defaults to 100. */
    limit?: number;
    /** Number of transactions to skip in the response */
    offset?: number;
  }): Promise<StarTransactions>;
  /**
   * Returns the list of gifts that can be sent by the bot to users. Requires no parameters.
   * @returns Returns a Gifts object.
   * @example
   * ```ts
   * const gifts = await botUser.fetchGifts();
   * for (const gift of gifts) console.log(gift.id);
   * ```
   */
  fetchGifts(): Promise<Gifts>;
  /**
   * Use this method to change the list of the bot's commands. See https://core.telegram.org/bots/features#commands for more details about bot commands.
   * @param commands - A list of bot commands to be set as the list of the bot's commands. At most 100 commands can be specified
   * @param options - Options for setting commands, including scope and language code
   * @returns Returns True on success.
   * @example
   * ```ts
   * await botUser.setCommands([
   *   { command: "start", description: "Start the bot" },
   *   { command: "help", description: "Show help" },
   * ]);
   * ```
   */
  setCommands(
    commands: readonly BotCommand[],
    options?: {
      /** An object, describing scope of users for which the commands are relevant. Defaults to BotCommandScopeDefault */
      scope?: BotCommandScope;
      /** A two-letter ISO 639-1 language code. If empty, commands will be applied to all users from the given scope, for whose language there are no dedicated commands */
      languageCode?: LanguageCode;
    },
  ): Promise<true>;
  /**
   * Use this method to get the current list of the bot's commands for the given scope and user language.
   * @param scope - An object, describing scope of users for which the commands are relevant. Defaults to BotCommandScopeDefault
   * @param language - A two-letter ISO 639-1 language code or an empty string
   * @returns Returns an Array of BotCommand objects. If commands aren't set, an empty list is returned.
   * @example
   * ```ts
   * const commands = await botUser.fetchCommands();
   * ```
   */
  fetchCommands(
    scope?: BotCommandScope,
    language?: LanguageCode,
  ): Promise<BotCommand[]>;
  /**
   * Use this method to delete the list of the bot's commands for the given scope and user language. After deletion, higher level commands will be shown to affected users.
   * @param scope - An object, describing scope of users for which the commands are relevant. Defaults to BotCommandScopeDefault
   * @param language - A two-letter ISO 639-1 language code. If empty, commands will be applied to all users from the given scope, for whose language there are no dedicated commands
   * @returns Returns True on success.
   * @example
   * ```ts
   * await botUser.deleteCommands();
   * ```
   */
  deleteCommands(
    scope?: BotCommandScope,
    language?: LanguageCode,
  ): Promise<true>;
  /**
   * Use this method to change the bot's name.
   * @param name - New bot name; 0-64 characters. Pass an empty string to remove the dedicated name for the given language
   * @param language - A two-letter ISO 639-1 language code. If empty, the name will be shown to all users for whose language there is no dedicated name
   * @returns Returns True on success.
   * @example
   * ```ts
   * await botUser.setName("Weather bot");
   * ```
   */
  setName(name?: string, language?: LanguageCode): Promise<true>;
  /**
   * Use this method to change settings of the bot. Settings that aren't specified remain unchanged.
   * @param settings - New settings of the bot
   * @returns Returns True on success.
   * @example
   * ```ts
   * await botUser.setSettings({ canJoinGroups: true, hasTopicsEnabled: false });
   * ```
   */
  setSettings(settings: MethodParameters["setMySettings"]): Promise<true>;
  /**
   * Use this method to get the current bot name for the given user language.
   * @param language - A two-letter ISO 639-1 language code or an empty string
   * @returns Returns bot name on success
   * @example
   * ```ts
   * const name = await botUser.fetchName();
   * ```
   */
  fetchName(language?: LanguageCode): Promise<string>;
  /**
   * Use this method to change the bot's description, which is shown in the chat with the bot if the chat is empty.
   * @param description - New bot description; 0-512 characters. Pass an empty string to remove the dedicated description for the given language
   * @param language - A two-letter ISO 639-1 language code. If empty, the description will be applied to all users for whose language there is no dedicated description
   * @returns Returns True on success.
   * @example
   * ```ts
   * await botUser.setDescription("Sends a forecast every morning.");
   * ```
   */
  setDescription(description?: string, language?: LanguageCode): Promise<true>;
  /**
   * Use this method to get the current bot description for the given user language.
   * @param language - A two-letter ISO 639-1 language code or an empty string
   * @returns Returns bot description on success.
   * @example
   * ```ts
   * const description = await botUser.fetchDescription();
   * ```
   */
  fetchDescription(language?: LanguageCode): Promise<string>;
  /**
   * Use this method to change the bot's short description, which is shown on the bot's profile page and is sent together with the link when users share the bot.
   * @param description - New short description for the bot; 0-120 characters. Pass an empty string to remove the dedicated short description for the given language
   * @param language - A two-letter ISO 639-1 language code. If empty, the short description will be applied to all users for whose language there is no dedicated short description
   * @returns Returns True on success.
   * @example
   * ```ts
   * await botUser.setShortDescription("Daily weather forecast");
   * ```
   */
  setShortDescription(
    description?: string,
    language?: LanguageCode,
  ): Promise<true>;
  /**
   * Use this method to get the current bot short description for the given user language.
   * @param language - A two-letter ISO 639-1 language code or an empty string
   * @returns Returns bot short description on success
   * @example
   * ```ts
   * const description = await botUser.fetchShortDescription();
   * ```
   */
  fetchShortDescription(language?: LanguageCode): Promise<string>;
  /**
   * Changes the profile photo of the bot.
   * @param photo - The new profile photo to set.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await botUser.setProfilePhoto({ type: "static", photo: createReadStream("./avatar.jpg") });
   * ```
   */
  setProfilePhoto(photo: InputProfilePhoto): Promise<true>;
  /**
   * Removes the profile photo of the bot.
   * @returns Returns True on success.
   * @example
   * ```ts
   * await botUser.removeProfilePhoto();
   * ```
   */
  removeProfilePhoto(): Promise<true>;
  /**
   * Use this method to change the bot's menu button in a private chat, or the default menu button.
   * @param chatId - Unique identifier for the target private chat. If not specified, default bot's menu button will be changed
   * @param menu - An object for the bot's new menu button. Defaults to MenuButtonDefault
   * @returns Returns True on success.
   * @example
   * ```ts
   * await botUser.setMenuButton(undefined, { type: "commands" });
   * ```
   */
  setMenuButton(
    chatId?: number,
    menu?: import("@telegram.ts/types").MenuButton,
  ): Promise<true>;
  /**
   * Use this method to get the current value of the bot's menu button in a private chat, or the default menu button.
   * @param chatId - Unique identifier for the target private chat. If not specified, default bot's menu button will be returned
   * @returns Returns MenuButton on success.
   * @example
   * ```ts
   * const button = await botUser.fetchMenuButton();
   * ```
   */
  fetchMenuButton(chatId?: number): Promise<MenuButton>;
  /**
   * Use this method to change the default administrator rights requested by the bot when it's added as an administrator to groups or channels. These rights will be suggested to users, but they are free to modify the list before adding the bot.
   * @param rights - An object describing new default administrator rights. If not specified, the default administrator rights will be cleared
   * @param forChannels - Pass True to change the default administrator rights of the bot in channels. Otherwise, the default administrator rights of the bot for groups and supergroups will be changed
   * @returns Returns True on success.
   * @example
   * ```ts
   * await botUser.setAdministratorRights({ pinMessages: true, inviteUsers: true });
   * ```
   */
  setAdministratorRights(
    rights?: ChatPermissionFlags,
    forChannels?: boolean,
  ): Promise<true>;
  /**
   * Use this method to get the current default administrator rights of the bot.
   * @param forChannels - Pass True to get default administrator rights of the bot in channels. Otherwise, default administrator rights of the bot for groups and supergroups will be returned.
   * @returns Returns ChatAdministratorRights on success.
   * @example
   * ```ts
   * const rights = await botUser.fetchAdministratorRigths();
   * ```
   */
  fetchAdministratorRigths(
    forChannels?: boolean,
  ): Promise<ChatAdministratorRights>;
  /**
   * A method to get the current Telegram Stars balance of the bot. Requires no parameters.
   * @returns On success, returns a StarAmount object.
   * @example
   * ```ts
   * const balance = await botUser.fetchStarBalance();
   * console.log(balance.amount);
   * ```
   */
  fetchStarBalance(): Promise<StarAmount>;
  /**
   * Checks if this ClientUser is equal to another ClientUser.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of ClientUser and are equal based on key properties, otherwise false.
   * @example
   * ```ts
   * if (client.user && botUser.equals(client.user)) console.log("This is me");
   * ```
   */
  override equals(other: ClientUser): boolean;
}

export class BotAccessSettings extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the access settings of a bot.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").BotAccessSettings,
  );
  /** The list of other users who have access to the bot if the access is restricted */
  users?: User[];
  /** Whether the bot's access is restricted */
  isAccessRestricted: boolean;
  /**
   * Makes the class iterable, returning each `User` object.
   * @example
   * ```ts
   * for (const user of settings) console.log(user.firstName);
   * ```
   */
  [Symbol.iterator](): IterableIterator<User>;
}

/** Interface representing options for logging in. */
export interface ILoginOptions {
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
    /** Handles the requests to other paths than the webhook path, for example a health check. Without it they are answered with the 403 status */
    requestCallback?: RequestListener;
    allowedUpdates?: ReadonlyArray<Exclude<keyof Update, "update_id">>;
    dropPendingUpdates?: boolean;
    /** The secret token that Telegram sends in every webhook request. A random token is generated if it is not set */
    secretToken?: string;
  };
  /** How long to wait, in milliseconds, for polling or the webhook server to start before login fails */
  timeout?: number;
}

/** Interface representing client options. */
export interface ClientOptions {
  offset?: number;
  restOptions?: IRestOptions;
  /** Maximum number of chats kept in the cache, the ones without updates for the longest time are removed first. Pass 0 to disable, -1 for no limit. Defaults to 10000. */
  chatCacheMaxSize?: number;
  /** Maximum number of users kept in the cache, the ones without updates for the longest time are removed first. Pass 0 to disable, -1 for no limit. Defaults to 10000. */
  userCacheMaxSize?: number;
  /** Maximum number of processed updates kept in `client.updates`, the oldest are removed first. Pass 0 to disable, -1 for no limit. Defaults to 0: a kept update keeps its message, users and chats in memory and slows the garbage collector. */
  updateCacheMaxSize?: number;
  userCacheFilter?: (user: User) => boolean;
  chatCacheFilter?: (chat: Chat) => boolean;
  /** Pause in milliseconds after an empty getUpdates response when long polling is off (`timeout: 0`). With updates or with long polling the next request is sent at once. After an error the pause doubles from 1 second up to 1 minute; on 401, 404 and 409 polling stops and `disconnect` is emitted. Defaults to 300. */
  pollingTimeout?: number;
}

/**
 * Shows the text in a draft while it is being generated, then sends it as a regular message.
 * @param client - The client that sends the message.
 * @param target - The chat, drafts are shown only in private chats.
 * @param source - The pieces of the text.
 * @param options - The options of the stream and of the sent message.
 * @example
 * ```ts
 * async function* generate() {
 *   yield "The answer ";
 *   yield "appears piece by piece.";
 * }
 * await streamMessage(client, { chatId, isPrivate: true }, generate());
 * ```
 */
export declare function streamMessage(
  client: TelegramClient | BaseClient,
  target: { chatId: string; isPrivate: boolean },
  source: MessageStreamSource,
  options?: IMessageStreamOptions,
): Promise<IMessageStreamResult>;

/** Represents a Telegram client for interacting with the Telegram API. */
export declare class TelegramClient extends BaseClient {
  readonly authToken: string;
  readonly options: ClientOptions;
  /** The polling client for handling updates via long polling. */
  readonly polling: PollingClient;
  /** The webhook client for handling updates via webhooks. */
  readonly webhook: WebhookClient;
  /** The worket client for handling updates. */
  readonly worker: WorkerClient;
  /** The timestamp when the client became ready. */
  readyTimestamp: number | null;
  /** The authenticated user associated with the client. */
  user: ClientUser | null;
  /**
   * Creates an instance of TelegramClient.
   * @param authToken - The authentication token for the Telegram bot.
   * @param options - Optional client parameters.
   * @throws {TelegramError} If the authentication token is not specified.
   */
  constructor(authToken: string, options?: ClientOptions);
  /**
   * Gets the client's uptime in milliseconds.
   * @returns The uptime in milliseconds, or null if the client is not ready.
   */
  get uptime(): number | null;
  /**
   * Fetch about the client/bot
   * @example
   * ```ts
   * const bot = await client.fetchApplication();
   * console.log(bot.username);
   * ```
   */
  fetchApplication(): Promise<ClientUser>;
  /**
   * Logs in to the Telegram API using the specified options.
   * @param options - The login options.
   * @throws {TelegramError} If invalid options are provided.
   * @example
   * ```ts
   * // Long polling with the default settings
   * await client.login();
   *
   * // Or choose the update types to receive
   * await client.login({ polling: { allowedUpdates: ["message", "callback_query"] } });
   * ```
   */
  login(options?: ILoginOptions): Promise<void>;
  /**
   * Destroys the client: stops receiving updates, waits for the async event listeners that are still running, then closes all connections.
   * @param options - The longest time to wait for the listeners, in milliseconds; without it the client waits for all of them.
   * @example
   * ```ts
   * process.once("SIGTERM", () => client.destroy({ timeout: 10_000 }));
   * ```
   */
  destroy(options?: { timeout?: number }): Promise<void>;
  /**
   * Asynchronously disposes of the client, closing all connections.
   * Implements `Symbol.asyncDispose` by calling `destroy()`.
   * @example
   * ```ts
   * // The client is destroyed at the end of the block
   * await using bot = new TelegramClient(token);
   * await bot.login();
   * ```
   */
  [Symbol.asyncDispose](): Promise<void>;
}

export declare class Base {
  /**
   * @public
   * @param client - The client that instantiated this
   */
  constructor(client: TelegramClient | BaseClient);
  /** The client that instantiated this */
  get client(): TelegramClient;
  /**
   * Patches the current instance with new data
   * @param data - The data to patch the instance with
   * @returns The patched data
   * @protected
   */
  protected _patch(data: Record<string, any>): Record<string, any>;
  /**
   * Creates a clone of the current instance
   * @returns A clone of the current instance
   * @protected
   */
  protected _clone(): Base;
  /**
   * Updates the current instance with new data and returns a clone of the updated instance
   * @param data - The data to update the instance with
   * @returns A clone of the updated instance
   * @protected
   */
  protected _update(data: Record<string, any>): Base;
  /**
   * Flatten an object. Any properties that are collections will get converted to an array of keys.
   * @param propsRecursive Optional. If true, calls toJSON method on nested objects.
   * @param props Optional. Specific properties to include/exclude, or rename.
   * @returns Flattened object.
   * @example
   * ```ts
   * console.log(JSON.stringify(user.toJSON()));
   * ```
   */
  toJSON(
    propsRecursive?: boolean,
    ...props: Record<string, boolean | string>[]
  ): Record<string, any>;
  /**
   * Returns the id instance Chat, User, ChatMember and other
   * @example
   * ```ts
   * console.log(user.valueOf());
   * ```
   */
  valueOf(): string | null;
}

export class BotSubscriptionUpdated extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents changes to a user payment subscription toward the current bot.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").BotSubscriptionUpdated,
  );
  /** User who subscribed for payments toward the bot */
  user: User;
  /** Bot-specified invoice payload */
  invoicePayload: string;
  /** The new state of the subscription. Currently, it can be one of “canceled” if the user canceled the subscription, “active” if the user re-enabled a previously canceled subscription, or “failed” if payment for the subscription failed. */
  state: "failed" | "canceled" | "active";
}

export declare class WebhookInfo extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the describes the current status of a webhook
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").WebhookInfo,
  );
  /** Webhook URL, may be empty if webhook is not set up */
  url?: string;
  /** True, if a custom certificate was provided for webhook certificate checks */
  customCertificate: boolean;
  /** Number of updates awaiting delivery */
  pendingCount: number;
  /** Currently used webhook IP address */
  ipAddress?: string;
  /** Unix time for the most recent error that happened when trying to deliver an update via webhook */
  lastedUnixTime?: number;
  /** Error message in human-readable format for the most recent error that happened when trying to deliver an update via webhook */
  errorMessage?: string;
  /** Unix time of the most recent error that happened when trying to synchronize available updates with Telegram datacenters */
  synchronizatedUnixTime?: number;
  /** The maximum allowed number of simultaneous HTTPS connections to the webhook for update delivery */
  connections?: number;
  /** A list of update types the bot is subscribed to. Defaults to all update types except chat_member */
  allowedUpdates: (
    | "chat_member"
    | "poll"
    | "message"
    | "edited_message"
    | "channel_post"
    | "edited_channel_post"
    | "business_connection"
    | "business_message"
    | "edited_business_message"
    | "deleted_business_messages"
    | "message_reaction"
    | "message_reaction_count"
    | "inline_query"
    | "chosen_inline_result"
    | "callback_query"
    | "shipping_query"
    | "pre_checkout_query"
    | "poll_answer"
    | "my_chat_member"
    | "chat_join_request"
    | "chat_boost"
    | "removed_chat_boost"
  )[];
  /**
   * Use this method to remove webhook integration if you decide to switch back to getUpdates.
   * @param dropPendingUpdates - Pass True to drop all pending updates
   * @returns Returns True on success.
   * @example
   * ```ts
   * await webhookInfo.delete(true);
   * ```
   */
  delete(dropPendingUpdates?: boolean): Promise<true>;
  /** Return the timestamp most recent error that happened when trying to deliver an update via webhook, in milliseconds */
  get lastedTimestamp(): number | null;
  /** Date for the most recent error that happened when trying to deliver an update via webhook */
  get lastedAt(): Date | null;
  /** Return the timestamp most recent error that happened when trying to synchronize available updates with Telegram datacenters, in milliseconds */
  get synchronizatedTimestamp(): number | null;
  /** Date of the most recent error that happened when trying to synchronize available updates with Telegram datacenters */
  get synchronizatedAt(): Date | null;
}

export declare class UserRating {
  /** @param data - Data about the rating of a user based on their Telegram Star spendings */
  constructor(data: import("@telegram.ts/types").UserRating);
  /** Current level of the user, indicating their reliability when purchasing digital goods and services. A higher level suggests a more trustworthy customer; a negative level is likely reason for concern */
  level: number;
  /** Numerical value of the user's rating; the higher the rating, the better */
  rating: number;
  /** The rating value required to get the current level */
  currentLevel: number;
  /** The rating value required to get to the next level; omitted if the maximum level was reached */
  nextLevel?: number;
  /**
   * Checks if this UserRating is equal to another UserRating.
   * @param other - The other object to compare with.
   * @returns True if both objects are instances of UserRating and are equal based on key properties, otherwise false.
   */
  equals(other: UserRating): boolean;
}

export declare class ChatFullInfo extends Chat {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the full information of a chat
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").ChatFullInfo,
  );
  /**
   * @param data - Data about the full information of a chat
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").ChatFullInfo,
  ): import("@telegram.ts/types").ChatFullInfo;
  /** True, if paid media messages can be sent or forwarded to the channel chat. The field is available only for channel chats. */
  canSendPaidMedia?: boolean;
  /** The accent color ID of the chat. */
  accentColorId?: number;
  /** The maximum number of reactions allowed in the chat. */
  maxReactionCount?: number;
  /** The photo of the chat. */
  photo: {
    smail: Photo;
    big: Photo;
  };
  /** For private chats, the first audio added to the profile of the user */
  firstProfileAudio?: Audio;
  /** The active usernames of the chat. */
  activeUsernames?: string[];
  /** The birthdate of the chat. */
  birthdate?: {
    day: number;
    month: number;
    year?: number;
  };
  /** The business introduction of the chat. */
  businessIntro?: {
    title?: string;
    message?: string;
    sticker?: Sticker;
  };
  /** The business location of the chat. */
  businessLocation?: {
    address: string;
    location?: Location;
  };
  /** The business opening hours of the chat. */
  businessOpeningHours?: {
    timeZone: string;
    hours: {
      opening: number;
      closing: number;
    }[];
  };
  /** The personal chat associated with this chat. */
  personalChat?: Chat;
  /** For private chats, the rating of the user if any */
  userRating?: UserRating;
  /** The available reactions in the chat. */
  availableReactions?: ReactionType[];
  /** The custom emoji ID for the chat background. */
  backgroundCustomEmojiId?: string;
  /** The profile accent color ID of the chat. */
  profileAccentColorId?: number;
  /** The color scheme based on a unique gift that must be used for the chat's name, message replies and link previews */
  uniqueGiftColors?: {
    /** Custom emoji identifier of the unique gift's model */
    modelCustomEmojiId: string;
    /** Custom emoji identifier of the unique gift's symbol */
    symbolCustomEmojiId: string;
    /** Light theme colors */
    lightTheme: {
      /** Main color used in light theme; RGB format */
      mainColor: number;
      /** List of 1-3 additional colors used in light theme; RGB format */
      otherColors: number[];
    };
    /** Dark theme colors */
    darkTheme: {
      /** Main color used in dark theme; RGB format */
      mainColor: number;
      /** List of 1-3 additional colors used in dark theme; RGB format */
      otherColors: number[];
    };
  };
  /** The custom emoji ID for the profile background. */
  profileBackgroundCustomEmojiId?: string;
  /** The custom emoji ID for the emoji status. */
  emojiStatusCustomEmojiId?: string;
  /** The expiration date for the emoji status. */
  emojiStatusExpirationDate?: number;
  /** The bio of the chat. */
  bio?: string;
  /** Whether the chat has private forwards. */
  privateForwards?: boolean;
  /** Whether the chat has restricted voice and video messages. */
  restrictedMediaMessages?: boolean;
  /** Whether users need to join to send messages in the chat. */
  joinToSendMessages?: boolean;
  /** Whether users need to request to join the chat. */
  joinByRequest?: boolean;
  /** The description of the chat. */
  description?: string;
  /** The invite link for the chat. */
  inviteLink?: string;
  /** The pinned message in the chat. */
  pinnedMessage?: Message;
  /** The permissions in the chat. */
  permissions?: ChatPermissions;
  /** Information about types of gifts that are accepted by the chat or by the corresponding user for private chats */
  acceptedGiftTypes?: {
    /** True, if unlimited regular gifts are accepted */
    unlimited: boolean;
    /** True, if limited regular gifts are accepted */
    limited: boolean;
    /** True, if unique gifts or gifts that can be upgraded to unique for free are accepted */
    unique: boolean;
    /** True, if a Telegram Premium subscription is accepted */
    premiumSubscription: boolean;
    /** True, if transfers of unique gifts from channels are accepted */
    authorChannels: boolean;
  };
  /** The slow mode delay in the chat. */
  slowModeDelay?: number;
  /** The unrestrict boost count of the chat. */
  unrestrictBoostCount?: number;
  /** The message auto delete time in the chat. */
  messageAutoDeleteTime?: number;
  /** Whether the chat has aggressive anti-spam enabled. */
  aggressiveAntiSpamEnabled?: boolean;
  /** Whether the chat has hidden members. */
  hiddenMembers?: boolean;
  /** Whether the chat has protected content. */
  protectedContent?: boolean;
  /** Whether the chat has visible history. */
  visibleHistory?: boolean;
  /** The name of the sticker set in the chat. */
  stickerSetName?: string;
  /** Whether the chat can set a sticker set. */
  setStickeredSet?: boolean;
  /** The name of the custom emoji sticker set in the chat. */
  customEmojiStickerSetName?: string;
  /** The linked chat ID. */
  linkedId?: string;
  /** Information about the corresponding channel chat; for direct messages chats only */
  parentChat?: Chat;
  /** The number of Telegram Stars a general user have to pay to send a message to the chat */
  paidMessageStarCount?: number;
  /** The bot that processes join request queries in the chat. The field is only available to chat administrators. */
  guardBot?: User;
  /** The location of the chat. */
  location?: {
    location: Location;
    address: string;
  };
  /** Represents a community (a group of chats). */
  community?: {
    /** Unique identifier for this community */
    id: number;
    /** Name of the community */
    title: string;
  };
  /** For private chats, the TON wallet card of the user, which is shown on their profile page */
  tonWalletCard?: TonWalletCard;
  /** For private chats, supergroups and channels, the theme of the screen for sharing a link to the user or the chat; omitted if the default theme is used */
  shareTheme?:
    | {
        /** Type of the theme, always "emoji" */
        type: "emoji";
        /** The emoji; 0-6 regular or custom emoji */
        emojis: (
          | {
              /** Type of the emoji, always "emoji" */
              type: "emoji";
              /** The emoji */
              emoji: string;
            }
          | {
              /** Type of the emoji, always "custom_emoji" */
              type: "custom_emoji";
              /** Identifier of the custom emoji */
              customEmojiId: string;
            }
        )[];
        /** Identifier of the backdrop used as the background; omitted if the default background is used. Use getChatShareThemeBackdrops to get details about the backdrop */
        backgroundBackdropId?: number;
      }
    | {
        /** Type of the theme, always "unique_gift" */
        type: "unique_gift";
        /** The gift */
        gift: UniqueGift;
      };
}

export declare class UserChatBoosts {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the user chat boosts
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").UserChatBoosts,
  );
  /** The list of boosts added to the chat by the user */
  boosts: Collection<string, ChatBoost>;
  /** The boost count added to the chat by the user */
  count: number;
  /**
   * Makes the class iterable, returning each `ChatBoost` object.
   * @example
   * ```ts
   * for (const boost of boosts) console.log(boost.id);
   * ```
   */
  [Symbol.iterator](): IterableIterator<ChatBoost>;
}

export declare class StickerSet extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the represents a sticker
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").StickerSet,
  );
  /** Sticker set name */
  name: string;
  /** Sticker set title */
  title: string;
  /** Type of stickers in the set, currently one of “regular”, “mask”, “custom_emoji” */
  stickerType: "regular" | "custom_emoji" | "mask";
  /** List of all set stickers */
  stickers: Sticker[];
  /** Sticker set thumbnail in the .WEBP, .TGS, or .WEBM format */
  thumbnail?: Photo;
  /**
   * Adds a new sticker to the set. The set must be created by the bot.
   * @param userId - User identifier of the sticker set owner
   * @param sticker - Information about the added sticker
   * @returns Returns True on success.
   * @example
   * ```ts
   * await set.add(ownerId, { sticker: fileId, format: "static", emoji_list: ["😺"] });
   * ```
   */
  add(
    userId: string | number,
    sticker: MethodParameters["addStickerToSet"]["sticker"],
  ): Promise<true>;
  /**
   * Replaces an existing sticker in the set with a new one.
   * @param userId - User identifier of the sticker set owner
   * @param oldSticker - The replaced sticker or its file identifier
   * @param sticker - Information about the added sticker
   * @returns Returns True on success.
   * @example
   * ```ts
   * await set.replace(ownerId, set.stickers[0], { sticker: fileId, format: "static", emoji_list: ["😺"] });
   * ```
   */
  replace(
    userId: string | number,
    oldSticker: string | Sticker,
    sticker: MethodParameters["replaceStickerInSet"]["sticker"],
  ): Promise<true>;
  /**
   * Sets the title of the set and updates `title`.
   * @param title - Sticker set title, 1-64 characters
   * @returns Returns True on success.
   */
  setTitle(title: string): Promise<true>;
  /**
   * Sets the thumbnail of a regular or mask sticker set. Without a thumbnail the first sticker is used.
   * @param userId - User identifier of the sticker set owner
   * @param format - Format of the thumbnail: “static”, “animated” or “video”
   * @param thumbnail - The thumbnail file
   * @returns Returns True on success.
   * @example
   * ```ts
   * await set.setThumbnail(ownerId, "static", createReadStream("./thumbnail.webp"));
   * ```
   */
  setThumbnail(
    userId: string | number,
    format: MethodParameters["setStickerSetThumbnail"]["format"],
    thumbnail?: MethodParameters["setStickerSetThumbnail"]["thumbnail"],
  ): Promise<true>;
  /**
   * Sets the thumbnail of a custom emoji sticker set. Without an identifier the first sticker is used.
   * @param customEmojiId - Custom emoji identifier of a sticker from the set
   * @returns Returns True on success.
   */
  setCustomEmojiThumbnail(customEmojiId?: string): Promise<true>;
  /**
   * Deletes the set. The set must be created by the bot.
   * @returns Returns True on success.
   */
  delete(): Promise<true>;
}

export declare class RevenueWithdrawalState {
  /** @param data - Data about the describes the state of a revenue withdrawal operation */
  constructor(data: import("@telegram.ts/types").RevenueWithdrawalState);
  /** Date the withdrawal was completed in Unix time */
  createdUnixTime?: number;
  /** An HTTPS URL that can be used to see transaction details */
  url?: string;
  /** Type of the state, always “failed” */
  failed?: boolean;
  /** Type of the state, always “pending” */
  pending?: boolean;
  /** Return the timestamp withdrawal was completed, in milliseconds */
  get createdTimestamp(): number | null;
  /** Date the withdrawal was completed */
  get createdAt(): Date | null;

  /**
   * @example
   * ```ts
   * if (withdrawal.isSucceeded()) console.log(withdrawal.url);
   * ```
   */
  isSucceeded(): this is this & {
    createdTimestamp: number;
    url: string;
  };
}

export declare class TransactionPartner extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the describes the source of a transaction, or its recipient for outgoing transactions
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").TransactionPartner,
  );
  /** Type of the transaction partner */
  type:
    | "other"
    | "user"
    | "fragment"
    | "telegram_ads"
    | "telegram_api"
    | "affiliate_program";
  /** Type of the transaction, currently one of “invoice_payment” for payments via invoices, “paid_media_payment” for payments for paid media, “gift_purchase” for gifts sent by the bot, “premium_purchase” for Telegram Premium subscriptions gifted by the bot, “business_account_transfer” for direct transfers from managed business accounts */
  transactionType?:
    | "invoice_payment"
    | "paid_media_payment"
    | "gift_purchase"
    | "premium_purchase"
    | "business_account_transfer";
  /**
   * @param data - Data about the describes the source of a transaction, or its recipient for outgoing transactions
   * @override
   */
  override _patch(
    data: import("@telegram.ts/types").TransactionPartner,
  ): import("@telegram.ts/types").TransactionPartner;
  /** State of the transaction if the transaction is outgoing */
  withdrawal?: RevenueWithdrawalState;
  /** Information about the user */
  user?: User;
  /** Information about the paid media bought by the user; for “paid_media_payment” transactions only. */
  paidMedia?: ReadonlyCollection<number, PaidMedia>;
  /** Bot-specified paid media payload. Can be available only for “paid_media_payment” transactions. */
  paidMediaPayload?: string;
  /** Bot-specified invoice payload. Can be available only for “invoice_payment” transactions. */
  payload?: string;
  /** The duration of the paid subscription. Can be available only for “invoice_payment” transactions. */
  subscriptionPeriod?: number;
  /** The number of successful requests that exceeded regular limits and were therefore billed. */
  requestCount?: number;
  /** The gift sent to the user by the bot; for “gift_purchase” transactions only. */
  gift?: string;
  /** Information about the chat. */
  chat?: Chat;
  /** Information about the affiliate that received a commission via this transaction. Can be available only for “invoice_payment” and “paid_media_payment” transactions. */
  affiliate?: AffiliateInfo;
  /** Information about the bot that sponsored the affiliate program. */
  sponsorUser?: User;
  /** The number of Telegram Stars received by the bot for each 1000 Telegram Stars received by the affiliate program sponsor from referred users. */
  commissionRate?: number;
  /** Number of months the gifted Telegram Premium subscription will be active for; for “premium_purchase” transactions only */
  premiumSubscriptionDuration?: number;

  /**
   * @example
   * ```ts
   * if (partner.isUser()) console.log(partner.user.firstName);
   * ```
   */
  isUser(): this is this & {
    withdrawal?: undefined;
    user: User;
    paidMedia?: ReadonlyCollection<number, PaidMedia>;
    paidMediaPayload?: string;
    gift?: Gift;
    subscriptionPeriod?: number;
    requestCount?: undefined;
    affiliate?: AffiliateInfo;
    sponsorUser?: undefined;
    commissionRate?: undefined;
    chat?: undefined;
    premiumSubscriptionDuration?: number;
  };

  /**
   * @example
   * ```ts
   * if (partner.isChat()) console.log(partner.chat.title);
   * ```
   */
  isChat(): this is this & {
    withdrawal?: undefined;
    user?: undefined;
    paidMedia?: undefined;
    paidMediaPayload?: string;
    gift?: Gift;
    subscriptionPeriod?: number;
    requestCount?: undefined;
    affiliate?: AffiliateInfo;
    sponsorUser?: undefined;
    commissionRate?: undefined;
    chat: Chat;
    premiumSubscriptionDuration?: undefined;
  };

  /**
   * @example
   * ```ts
   * if (partner.isFragment()) console.log(partner.withdrawal?.url);
   * ```
   */
  isFragment(): this is this & {
    withdrawal: RevenueWithdrawalState;
    user?: undefined;
    paidMedia?: undefined;
    paidMediaPayload?: undefined;
    gift?: undefined;
    subscriptionPeriod?: undefined;
    requestCount?: undefined;
    affiliate?: undefined;
    sponsorUser?: undefined;
    commissionRate?: undefined;
    chat?: undefined;
    premiumSubscriptionDuration?: undefined;
  };

  /**
   * @example
   * ```ts
   * if (partner.isTelegramApi()) console.log(partner.requestCount);
   * ```
   */
  isTelegramApi(): this is this & {
    withdrawal?: undefined;
    user?: undefined;
    paidMedia?: undefined;
    paidMediaPayload?: undefined;
    gift?: undefined;
    subscriptionPeriod?: undefined;
    requestCount: number;
    affiliate?: undefined;
    sponsorUser?: undefined;
    commissionRate?: undefined;
    chat?: undefined;
    premiumSubscriptionDuration?: undefined;
  };

  /**
   * @example
   * ```ts
   * if (partner.isAffiliateProgram()) console.log(partner.commissionRate);
   * ```
   */
  isAffiliateProgram(): this is this & {
    withdrawal?: undefined;
    user?: undefined;
    paidMedia?: undefined;
    paidMediaPayload?: undefined;
    gift?: undefined;
    subscriptionPeriod?: undefined;
    requestCount: undefined;
    affiliate?: undefined;
    sponsorUser?: User;
    commissionRate?: number;
    chat?: undefined;
    premiumSubscriptionDuration?: undefined;
  };
}

export declare class StarTransaction extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the describes a Telegram Star transaction. Note that if the buyer initiates a chargeback with the payment provider from whom they acquired Stars (e.g., Apple, Google) following this transaction, the refunded Stars will be deducted from the bot's balance. This is outside of Telegram's control.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").StarTransaction,
  );
  /** Unique identifier of the transaction. Coincides with the identifier of the original transaction for refund transactions. Coincides with SuccessfulPayment.telegram_payment_charge_id for successful incoming payments from users. */
  id: string;
  /** Integer amount Telegram Stars transferred by the transaction */
  amount: number;
  /** The number of 1/1000000000 shares of Telegram Stars transferred by the transaction; from 0 to 999999999 */
  nanostarAmount?: number;
  /** Date the transaction was created in Unix time */
  createdUnixTime: number;
  /** Source of an incoming transaction (e.g., a user purchasing goods or services, Fragment refunding a failed withdrawal). Only for incoming transactions */
  source?: TransactionPartner;
  /** Receiver of an outgoing transaction (e.g., a user for a purchase refund, Fragment for a withdrawal). Only for outgoing transactions */
  receiver?: TransactionPartner;
  /**
   * Refunds a successful payment in Telegram Stars.
   * @param userId - Identifier of the user whose payment will be refunded
   * @returns Returns True on success.
   * @example
   * ```ts
   * await transaction.refundStarPayment(userId);
   * ```
   */
  refundStarPayment(userId: string | number): Promise<true>;
  /** Return the timestamp transaction was created */
  get createdTimestamp(): number;
  /** Date the transaction was created */
  get createdAt(): Date;
}

export class SuggestedPostApprovalFailed {
  /**
   * @param client - The client that instantiated this.
   * @param data - Data about the failed approval of a suggested post. Currently, only caused by insufficient user funds at the time of approval.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").SuggestedPostApprovalFailed,
  );
  /** Expected price of the post. */
  price?: SuggestedPostPrice;
  /** Message containing the suggested post whose approval has failed. Note that the Message object in this field will not contain the reply_to_message field even if it itself is a reply. */
  postMessage?: Message;
}

export class SuggestedPostApproved {
  /**
   * @param client - The client that instantiated this.
   * @param data - Data about the approval of a suggested post.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").SuggestedPostApproved,
  );
  /** Message containing the suggested post. Note that the Message object in this field will not contain the reply_to_message field even if it itself is a reply. */
  postMessage?: Message;
  /** Proposed price of the post. If the field is omitted, then the post is unpaid. */
  price?: SuggestedPostPrice;
  /** Date when the post will be published. */
  createdUnixTime?: number;
  /** Return the timestamp post will be published, in milliseconds */
  get createdTimestamp(): number | null;
  /** Date the post will be published */
  get createdAt(): null | Date;
}

export class SuggestedPostDeclined {
  /**
   * @param client - The client that instantiated this.
   * @param data - Data about the the rejection of a suggested post.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").SuggestedPostDeclined,
  );
  /** Comment with which the post was declined. */
  comment?: string;
  /** Message containing the suggested post. Note that the Message object in this field will not contain the reply_to_message field even if it itself is a reply. */
  postMessage?: Message;
}

export class SuggestedPostInfo {
  /** @param data - Data about the contains information about a suggested post. */
  constructor(data: import("@telegram.ts/types").SuggestedPostInfo);
  /** State of the suggested post. Currently, it can be one of “pending”, “approved”, “declined”. */
  state: "pending" | "approved" | "declined";
  /** Proposed price of the post. If the field is omitted, then the post is unpaid. */
  price?: SuggestedPostPrice;
  /** Proposed send date of the post. If the field is omitted, then the post can be published at any time within 30 days at the sole discretion of the user or administrator who approves it. */
  createdUnixTime?: number;
  /** Return the timestamp withdrawal was completed, in milliseconds */
  get createdTimestamp(): number | null;
  /** Date the withdrawal was completed */
  get createdAt(): null | Date;
}

export class SuggestedPostPaid {
  /**
   * @param client - The client that instantiated this.
   * @param data - Data about the successful payment for a suggested post
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").SuggestedPostPaid,
  );
  /** Message containing the suggested post. Note that the Message object in this field will not contain the reply_to_message field even if it itself is a reply. */
  postMessage?: Message;
  /** Currency in which the payment was made. Currently, one of “XTR” for Telegram Stars or “TON” for TON grams. */
  currency: "XTR" | "TON";
  /** The amount of the currency that was received by the channel in nanograms; for payments in TON grams only */
  amount?: number;
  /** The amount of Telegram Stars that was received by the channel; for payments in Telegram Stars only. */
  starAmount?: StarAmount;
}

export class SuggestedPostPrice {
  /** @param data - Data about the describes price of a suggested post */
  constructor(data: import("@telegram.ts/types").SuggestedPostPrice);
  /** Currency in which the post will be paid. Currently, must be one of “XTR” for Telegram Stars or “TON” for TON grams. */
  currency: "XTR" | "TON";
  /** The amount of the currency that will be paid for the post in the smallest units of the currency, i.e. Telegram Stars or nanograms. Currently, price in Telegram Stars must be between 5 and 100000, and price in nanograms must be between 10000000 and 10000000000000. */
  amount: number;
}

export class SuggestedPostRefunded {
  /**
   * @param client - The client that instantiated this.
   * @param data - Data about the payment refund for a suggested post.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").SuggestedPostRefunded,
  );
  /** Reason for the refund. Currently, one of “post_deleted” if the post was deleted within 24 hours of being posted or removed from scheduled messages without being posted, or “payment_refunded” if the payer refunded their payment. */
  reason: string;
  /** Message containing the suggested post. Note that the Message object in this field will not contain the reply_to_message field even if it itself is a reply. */
  postMessage?: Message;
}

export class PaidMediaPurchased extends Base {
  /**
   * @param client - The client that instantiated this
   * @param data - information about a paid media purchase.
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").PaidMediaPurchased,
  );
  /** User who purchased the media */
  author: User;
  /** Bot-specified paid media payload */
  payload: string;
}

type ApiMethodParameters<T> = T extends (...args: infer P) => any ? P : never;

type MethodParameters<M = ApiMethods> = {
  [K in keyof M]: M[K] extends Function ? ApiMethodParameters<M[K]>[0] : never;
};

export type MethodsApiReturnType = {
  [M in keyof Methods]: ReturnType<Methods[M]>;
};

export type MethodsLibReturnType = {
  [M in keyof ApiMethods]: ReturnType<ApiMethods[M]>;
};

export type MsgWith<T, P extends keyof T> = Record<P, NonNullable<T[P]>>;

export interface IRequestFailt {
  ok: false;
  error_code: string | number;
  description: string;
  parameters?: {
    retry_after?: number;
    migrate_to_chat_id?: number;
  };
}

export interface IRequestSuccess<T> {
  ok: true;
  result: T;
}

export type Awaitable<V> = PromiseLike<V> | V;

export type PossiblyAsync<T> = T | Promise<T>;

export type MarkupOptions = {
  /** The custom emoji id shown before the button text. */
  icon?: string;
  /** The style of the button. */
  style?: "danger" | "success" | "primary" | "red" | "green" | "blue";
};

/** Represents an inline keyboard for Telegram bots. */
export declare class InlineKeyboardBuilder {
  readonly inline_keyboard: InlineKeyboardButton[][];
  readonly force_reply?: boolean;
  /**
   * Creates an instance of InlineKeyboard.
   * @param inline_keyboard - A 2D array of inline keyboard buttons.
   * @param force_reply - Pass True if the reply interface must be shown to the user, as if they had manually selected the bot's message and tapped 'Reply'. The value of the field can't be changed when the inline keyboard is edited.
   */
  constructor(
    inline_keyboard?: InlineKeyboardButton[][],
    force_reply?: boolean,
  );
  /**
   * Adds buttons to the last row of the inline keyboard.
   * @param buttons - The buttons to add.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * keyboard.add(
   *   InlineKeyboardBuilder.text("Yes", "yes"),
   *   InlineKeyboardBuilder.text("No", "no"),
   * );
   * ```
   */
  add(...buttons: InlineKeyboardButton[]): this;
  /**
   * Adds a new row of buttons to the inline keyboard.
   * @param buttons - The buttons to add.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * keyboard.text("First row", "first").row().text("Second row", "second");
   * ```
   */
  row(...buttons: InlineKeyboardButton[]): this;
  /**
   * Adds a URL button to the inline keyboard.
   * @param text - The button text.
   * @param url - The URL to be opened when the button is pressed.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * keyboard.url("Open the site", "https://telegramsjs.dev");
   * ```
   */
  url(text: string, url: string, options?: MarkupOptions): this;
  /**
   * Creates a URL button.
   * @param text - The button text.
   * @param url - The URL to be opened when the button is pressed.
   * @param options - Additional button style and icon.
   * @returns The created URL button.
   * @example
   * ```ts
   * const button = InlineKeyboardBuilder.url("Open the site", "https://telegramsjs.dev");
   * ```
   */
  static url(
    text: string,
    url: string,
    options?: MarkupOptions,
  ): InlineKeyboardButton.UrlButton;
  /**
   * Adds a callback button to the inline keyboard.
   * @param text - The button text.
   * @param data - The callback data.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * keyboard.text("Buy", "buy", { style: "success" });
   * ```
   */
  text(text: string, data?: string, options?: MarkupOptions): this;
  /**
   * Creates a callback button.
   * @param text - The button text.
   * @param data - The callback data.
   * @param options - Additional button style and icon.
   * @returns The created callback button.
   * @example
   * ```ts
   * const button = InlineKeyboardBuilder.text("Buy", "buy");
   * ```
   */
  static text(
    text: string,
    data?: string,
    options?: MarkupOptions,
  ): InlineKeyboardButton.CallbackButton;
  /**
   * Adds a WebApp button to the inline keyboard.
   * @param text - The button text.
   * @param url - The URL to the WebApp.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * keyboard.webApp("Open the app", "https://example.com/app");
   * ```
   */
  webApp(text: string, url: string, options?: MarkupOptions): this;
  /**
   * Creates a WebApp button.
   * @param text - The button text.
   * @param url - The URL to the WebApp.
   * @param options - Additional button style and icon.
   * @returns The created WebApp button.
   * @example
   * ```ts
   * const button = InlineKeyboardBuilder.webApp("Open the app", "https://example.com/app");
   * ```
   */
  static webApp(
    text: string,
    url: string,
    options?: MarkupOptions,
  ): InlineKeyboardButton.WebAppButton;
  /**
   * Adds a login button to the inline keyboard.
   * @param text - The button text.
   * @param loginUrl - The login URL or LoginUrl object.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * keyboard.login("Log in", "https://example.com/login");
   * ```
   */
  login(
    text: string,
    loginUrl: string | LoginUrl,
    options?: MarkupOptions,
  ): this;
  /**
   * Creates a login button.
   * @param text - The button text.
   * @param loginUrl - The login URL or LoginUrl object.
   * @param options - Additional button style and icon.
   * @returns The created login button.
   * @example
   * ```ts
   * const button = InlineKeyboardBuilder.login("Log in", "https://example.com/login");
   * ```
   */
  static login(
    text: string,
    loginUrl: string | LoginUrl,
    options?: MarkupOptions,
  ): InlineKeyboardButton.LoginButton;
  /**
   * Adds a switch inline button to the inline keyboard.
   * @param text - The button text.
   * @param query - The inline query to switch to.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * keyboard.switchInline("Share", "cats");
   * ```
   */
  switchInline(text: string, query?: string, options?: MarkupOptions): this;
  /**
   * Creates a switch inline button.
   * @param text - The button text.
   * @param query - The inline query to switch to.
   * @param options - Additional button style and icon.
   * @returns The created switch inline button.
   * @example
   * ```ts
   * const button = InlineKeyboardBuilder.switchInline("Share", "cats");
   * ```
   */
  static switchInline(
    text: string,
    query?: string,
    options?: MarkupOptions,
  ): InlineKeyboardButton.SwitchInlineButton;
  /**
   * Adds a switch inline current chat button to the inline keyboard.
   * @param text - The button text.
   * @param query - The inline query to switch to in the current chat.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * keyboard.switchInlineCurrent("Search here", "cats");
   * ```
   */
  switchInlineCurrent(
    text: string,
    query?: string,
    options?: MarkupOptions,
  ): this;
  /**
   * Creates a switch inline current chat button.
   * @param text - The button text.
   * @param query - The inline query to switch to in the current chat.
   * @param options - Additional button style and icon.
   * @returns The created switch inline current chat button.
   * @example
   * ```ts
   * const button = InlineKeyboardBuilder.switchInlineCurrent("Search here", "cats");
   * ```
   */
  static switchInlineCurrent(
    text: string,
    query?: string,
    options?: MarkupOptions,
  ): InlineKeyboardButton.SwitchInlineCurrentChatButton;
  /**
   * Adds a switch inline chosen chat button to the inline keyboard.
   * @param text - The button text.
   * @param query - The inline query to switch to in the chosen chat.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * keyboard.switchInlineChosen("Share in a group", { query: "cats", allow_group_chats: true });
   * ```
   */
  switchInlineChosen(
    text: string,
    query?: SwitchInlineQueryChosenChat,
    options?: MarkupOptions,
  ): this;
  /**
   * Creates a switch inline chosen chat button.
   * @param text - The button text.
   * @param query - The inline query to switch to in the chosen chat.
   * @param options - Additional button style and icon.
   * @returns The created switch inline chosen chat button.
   * @example
   * ```ts
   * const button = InlineKeyboardBuilder.switchInlineChosen("Share in a group", {
   *   query: "cats",
   *   allow_group_chats: true,
   * });
   * ```
   */
  static switchInlineChosen(
    text: string,
    query?: SwitchInlineQueryChosenChat,
    options?: MarkupOptions,
  ): InlineKeyboardButton.SwitchInlineChosenChatButton;
  /**
   * Adds a copy text button to the inline keyboard.
   * @param text - The button text.
   * @param copyText - The text copy or CopyTextButton object.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * keyboard.copyText("Copy the code", "SALE-2026");
   * ```
   */
  copyText(
    text: string,
    copyText?: string | CopyTextButton,
    options?: MarkupOptions,
  ): this;
  /**
   * Creates a copy text button.
   * @param text - The button text.
   * @param copyText - The text copy or CopyTextButton object.
   * @param options - Additional button style and icon.
   * @returns The created copy text button.
   * @example
   * ```ts
   * const button = InlineKeyboardBuilder.copyText("Copy the code", "SALE-2026");
   * ```
   */
  static copyText(
    text: string,
    copyText?: string | CopyTextButton,
    options?: MarkupOptions,
  ): InlineKeyboardButton.CopyTextButtonButton;
  /**
   * Adds a game button to the inline keyboard.
   * @param text - The button text.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * // Must be the first button in the first row
   * keyboard.game("Play");
   * ```
   */
  game(text: string, options?: MarkupOptions): this;
  /**
   * Creates a game button.
   * @param text - The button text.
   * @param options - Additional button style and icon.
   * @returns The created game button.
   * @example
   * ```ts
   * const button = InlineKeyboardBuilder.game("Play");
   * ```
   */
  static game(
    text: string,
    options?: MarkupOptions,
  ): InlineKeyboardButton.GameButton;
  /**
   * Adds a pay button to the inline keyboard.
   * @param text - The button text.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * // Must be the first button in the first row
   * keyboard.pay("Pay 10 ⭐");
   * ```
   */
  pay(text: string, options?: MarkupOptions): this;
  /**
   * Creates a pay button.
   * @param text - The button text.
   * @param options - Additional button style and icon.
   * @returns The created pay button.
   * @example
   * ```ts
   * const button = InlineKeyboardBuilder.pay("Pay 10 ⭐");
   * ```
   */
  static pay(
    text: string,
    options?: MarkupOptions,
  ): InlineKeyboardButton.PayButton;
  /**
   * Creates a deep copy of the current InlineKeyboard instance.
   * @returns A new instance of InlineKeyboard with the same buttons.
   * @example
   * ```ts
   * const copy = keyboard.clone().text("Back", "back");
   * ```
   */
  /**
   * Adds a disabled button that does nothing.
   * @param text - The button text.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * keyboard.disabled("Sold out");
   * ```
   */
  disabled(text: string): this;
  /**
   * Creates a disabled button that does nothing.
   * @param text - The button text.
   * @returns The disabled button.
   * @example
   * ```ts
   * keyboard.add(InlineKeyboardBuilder.disabled("Sold out"));
   * ```
   */
  static disabled(text: string): InlineKeyboardButton;
  clone(): InlineKeyboardBuilder;
  /**
   * Combines the current inline keyboard with another one.
   * @param other - The other InlineKeyboard instance to combine with.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * const navigation = new InlineKeyboardBuilder().text("Back", "back");
   * keyboard.combine(navigation);
   * ```
   */
  combine(
    other:
      | InlineKeyboardBuilder
      | InlineKeyboardButton[][]
      | { inline_keyboard: InlineKeyboardButton[][] }
      | { toJSON(): { inline_keyboard: InlineKeyboardButton[][] } },
  ): InlineKeyboardBuilder;
  /**
   * Creates an InlineKeyboard instance from another instance or a 2D array of buttons.
   * @param source - The source InlineKeyboard instance or 2D array of buttons.
   * @returns A new instance of InlineKeyboard.
   * @example
   * ```ts
   * const keyboard = InlineKeyboardBuilder.from([[{ text: "Yes", callback_data: "yes" }]]);
   * ```
   */
  static from(
    source: InlineKeyboardBuilder | InlineKeyboardButton[][],
  ): InlineKeyboardBuilder;
  /**
   * Checks if this inline keyboard is equal to another inline keyboard.
   * @param other - The other inline keyboard to compare with.
   * @returns True if both keyboards are equal based on their structure and button properties, otherwise false.
   * @example
   * ```ts
   * console.log(keyboard.equals(keyboard.clone())); // true
   * ```
   */
  equals(
    other:
      InlineKeyboardBuilder | { inline_keyboard: InlineKeyboardButton[][] },
  ): boolean;
  /**
   * Converts the inline keyboard to a JSON format suitable for Telegram API.
   * @returns An object representing the inline keyboard in JSON format.
   * @example
   * ```ts
   * const { inline_keyboard } = keyboard.toJSON();
   * ```
   */
  toJSON(): { inline_keyboard: InlineKeyboardButton[][] };
}

/** Represents a custom keyboard for Telegram bots. */
export declare class KeyboardBuilder {
  readonly keyboard: KeyboardButton[][];
  /** Indicates whether the keyboard is persistent. */
  is_persistent?: boolean;
  /** Indicates whether the keyboard is selective. */
  selective?: boolean;
  /** Indicates whether the reply interface must be shown to the user. */
  force_reply?: boolean;
  /** Indicates whether the keyboard is a one-time keyboard. */
  one_time_keyboard?: boolean;
  /** Indicates whether the keyboard should be resized. */
  resize_keyboard?: boolean;
  /** The placeholder text for the input field. */
  input_field_placeholder?: string;
  /**
   * Creates an instance of Keyboard.
   * @param keyboard - A 2D array of keyboard buttons.
   */
  constructor(keyboard?: KeyboardButton[][]);
  /**
   * Adds buttons to the last row of the keyboard.
   * @param buttons - The buttons to add.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.add(KeyboardBuilder.text("Yes"), KeyboardBuilder.text("No"));
   * ```
   */
  add(...buttons: KeyboardButton[]): this;
  /**
   * Adds a new row of buttons to the keyboard.
   * @param buttons - The buttons to add.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.text("First row").row().text("Second row");
   * ```
   */
  row(...buttons: KeyboardButton[]): this;
  /**
   * Adds a text button to the keyboard.
   * @param text - The button text.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.text("Menu").text("Help");
   * ```
   */
  text(text: string, options?: MarkupOptions): this;
  /**
   * Creates a text button.
   * @param text - The button text.
   * @param options - Additional button style and icon.
   * @returns The created text button.
   * @example
   * ```ts
   * const button = KeyboardBuilder.text("Menu");
   * ```
   */
  static text(
    text: string,
    options?: MarkupOptions,
  ): KeyboardButton.CommonButton;
  /**
   * Adds a request users button to the keyboard.
   * @param text - The button text.
   * @param requestId - The request ID.
   * @param options - Additional options for the button.
   * @param buttonOptions - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.requestUsers("Choose a friend", 1, { request_id: 1, request_name: true });
   * ```
   */
  requestUsers(
    text: string,
    requestId: number,
    options?: Omit<KeyboardButtonRequestUsers, "requestId">,
    buttonOptions?: MarkupOptions,
  ): this;
  /**
   * Creates a request users button.
   * @param text - The button text.
   * @param requestId - The request ID.
   * @param options - Additional options for the button.
   * @param buttonOptions - Additional button style and icon.
   * @returns The created request users button.
   * @example
   * ```ts
   * const button = KeyboardBuilder.requestUsers("Choose a friend", 1);
   * ```
   */
  static requestUsers(
    text: string,
    requestId: number,
    options?: Omit<KeyboardButtonRequestUsers, "requestId">,
    buttonOptions?: MarkupOptions,
  ): KeyboardButton.RequestUsersButton;
  /**
   * Adds a request chat button to the keyboard.
   * @param text - The button text.
   * @param requestId - The request ID.
   * @param options - Additional options for the button.
   * @param buttonOptions - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.requestChat("Choose a channel", 2, { request_id: 2, chat_is_channel: true });
   * ```
   */
  requestChat(
    text: string,
    requestId: number,
    options?: Omit<KeyboardButtonRequestChat, "requestId">,
    buttonOptions?: MarkupOptions,
  ): this;
  /**
   * Creates a request chat button.
   * @param text - The button text.
   * @param requestId - The request ID.
   * @param options - Additional options for the button.
   * @param buttonOptions - Additional button style and icon.
   * @returns The created request chat button.
   * @example
   * ```ts
   * const button = KeyboardBuilder.requestChat("Choose a group", 2);
   * ```
   */
  static requestChat(
    text: string,
    requestId: number,
    options?: Omit<KeyboardButtonRequestChat, "requestId">,
    buttonOptions?: MarkupOptions,
  ): KeyboardButton.RequestChatButton;
  /**
   * Adds a request contact button to the keyboard.
   * @param text - The button text.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.requestContact("Share my phone number");
   * ```
   */
  requestContact(text: string, options?: MarkupOptions): this;
  /**
   * Creates a request contact button.
   * @param text - The button text.
   * @param options - Additional button style and icon.
   * @returns The created request contact button.
   * @example
   * ```ts
   * const button = KeyboardBuilder.requestContact("Share my phone number");
   * ```
   */
  static requestContact(
    text: string,
    options?: MarkupOptions,
  ): KeyboardButton.RequestContactButton;
  /**
   * Adds a request location button to the keyboard.
   * @param text - The button text.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.requestLocation("Share my location");
   * ```
   */
  requestLocation(text: string, options?: MarkupOptions): this;
  /**
   * Creates a request location button.
   * @param text - The button text.
   * @param options - Additional button style and icon.
   * @returns The created request location button.
   * @example
   * ```ts
   * const button = KeyboardBuilder.requestLocation("Share my location");
   * ```
   */
  static requestLocation(
    text: string,
    options?: MarkupOptions,
  ): KeyboardButton.RequestLocationButton;
  /**
   * Adds a request poll button to the keyboard.
   * @param text - The button text.
   * @param type - The type of the poll button.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.requestPoll("Create a quiz", "quiz");
   * ```
   */
  requestPoll(
    text: string,
    type?: KeyboardButtonPollType["type"],
    options?: MarkupOptions,
  ): this;
  /**
   * Creates a request poll button.
   * @param text - The button text.
   * @param type - The type of the poll button.
   * @param options - Additional button style and icon.
   * @returns The created request poll button.
   * @example
   * ```ts
   * const button = KeyboardBuilder.requestPoll("Create a quiz", "quiz");
   * ```
   */
  static requestPoll(
    text: string,
    type?: KeyboardButtonPollType["type"],
    options?: MarkupOptions,
  ): KeyboardButton.RequestPollButton;
  /**
   * Adds a request managed bot to the keyboard.
   * @param text - The button text.
   * @param requestId - Signed 32-bit identifier of the request. Must be unique within the message.
   * @param options - Additional options for the button.
   * @param buttonOptions - Additional button style and icon.
   * @returns The created instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.requestManagedBot("Create a bot", 3, { suggested_name: "My shop" });
   * ```
   */
  requestManagedBot(
    text: string,
    requestId: number,
    options?: Omit<KeyboardButtonRequestManagedBot, "request_id">,
    buttonOptions?: MarkupOptions,
  ): this;
  /**
   * Creates a request managed bot button.
   * @param text - The button text.
   * @param requestId - Signed 32-bit identifier of the request. Must be unique within the message.
   * @param options - Additional options for the button.
   * @param buttonOptions - Additional button style and icon.
   * @returns The created request managed bot button.
   * @example
   * ```ts
   * const button = KeyboardBuilder.requestManagedBot("Create a bot", 3);
   * ```
   */
  static requestManagedBot(
    text: string,
    requestId: number,
    options?: Omit<KeyboardButtonRequestManagedBot, "request_id">,
    buttonOptions?: MarkupOptions,
  ): KeyboardButton.RequestManagedBotButton;
  /**
   * Adds a web app button to the keyboard.
   * @param text - The button text.
   * @param url - The URL of the web app.
   * @param options - Additional button style and icon.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.webApp("Open the app", "https://example.com/app");
   * ```
   */
  webApp(text: string, url: string, options?: MarkupOptions): this;
  /**
   * Creates a web app button.
   * @param text - The button text.
   * @param url - The URL of the web app.
   * @param options - Additional button style and icon.
   * @returns The created web app button.
   * @example
   * ```ts
   * const button = KeyboardBuilder.webApp("Open the app", "https://example.com/app");
   * ```
   */
  static webApp(
    text: string,
    url: string,
    options?: MarkupOptions,
  ): KeyboardButton.WebAppButton;
  /**
   * Sets the keyboard as persistent or not.
   * @param isEnabled - Indicates whether the keyboard should be persistent.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.text("Menu").persistent();
   * ```
   */
  persistent(isEnabled?: boolean): this;
  /**
   * Sets the keyboard as selective or not.
   * @param isEnabled - Indicates whether the keyboard should be selective.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * // Show the keyboard only to the mentioned users
   * replyKeyboard.text("Menu").selected();
   * ```
   */
  selected(isEnabled?: boolean): this;
  /**
   * Sets the keyboard as a one-time keyboard or not.
   * @param isEnabled - Indicates whether the keyboard should be a one-time keyboard.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.text("Yes").text("No").oneTime();
   * ```
   */
  oneTime(isEnabled?: boolean): this;
  /**
   * Sets the keyboard as force reply or not.
   * @param force - Pass True if the reply interface must be shown to the user, as if they had manually selected the bot's message and tapped 'Reply'.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.text("Cancel").forceReply();
   * ```
   */
  forceReply(force?: boolean): this;
  /**
   * @deprecated Use {@link KeyboardBuilder.forceReply} instead. Unlike `forceReply()`, calling it without an argument turns force reply off.
   */
  forceReplay(force?: boolean): this;
  /**
   * Sets the keyboard to be resized or not.
   * @param isEnabled - Indicates whether the keyboard should be resized.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.text("Menu").resized();
   * ```
   */
  resized(isEnabled?: boolean): this;
  /**
   * Sets the placeholder text for the input field.
   * @param value - The placeholder text.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.text("Menu").placeholder("Choose an option");
   * ```
   */
  placeholder(value: string): this;
  /**
   * Creates a deep copy of the current Keyboard instance.
   * @returns A new instance of Keyboard with the same buttons and properties.
   * @example
   * ```ts
   * const copy = replyKeyboard.clone();
   * ```
   */
  clone(keyboard?: KeyboardButton[][]): KeyboardBuilder;
  /**
   * Builds the keyboard structure.
   * @returns The built keyboard structure.
   * @example
   * ```ts
   * const rows = replyKeyboard.build();
   * ```
   */
  build(): KeyboardButton[][];
  /**
   * Combines the current keyboard with another one.
   * @param keyboard - The other Keyboard instance to combine with.
   * @returns The current instance for chaining.
   * @example
   * ```ts
   * replyKeyboard.combine(new KeyboardBuilder().text("Back"));
   * ```
   */
  combine(
    keyboard:
      | KeyboardBuilder
      | ReplyKeyboardMarkup
      | KeyboardButton[][]
      | { keyboard: KeyboardButton[][] }
      | {
          toJSON: () => ReplyKeyboardMarkup;
        },
  ): KeyboardBuilder;
  /**
   * Creates a Keyboard instance from another instance or a 2D array of buttons.
   * @param source - The source Keyboard instance or 2D array of buttons.
   * @returns A new instance of Keyboard.
   * @example
   * ```ts
   * const keyboard = KeyboardBuilder.from([["Yes", "No"], ["Cancel"]]);
   * ```
   */
  static from(
    source: (string | KeyboardButton)[][] | KeyboardBuilder,
  ): KeyboardBuilder;
  /**
   * Checks if this keyboard is equal to another keyboard.
   * @param other - The other keyboard to compare with.
   * @returns True if both keyboards are equal based on their structure and properties, otherwise false.
   * @example
   * ```ts
   * console.log(replyKeyboard.equals(new KeyboardBuilder().text("Menu")));
   * ```
   */
  equals(other: KeyboardBuilder | ReplyKeyboardMarkup): boolean;
  /**
   * Converts the keyboard to a JSON format suitable for Telegram API.
   * @returns An object representing the keyboard in JSON format.
   * @example
   * ```ts
   * await chat.send("Choose:", { replyMarkup: replyKeyboard.toJSON() });
   * ```
   */
  toJSON(): ReplyKeyboardMarkup;
}

export declare class InlineQueryResultBuilder {
  /** Cached result of InlineQuery builder */
  static cached: typeof InlineQueryResultCachedBuilder;
  /**
   * Represents a link to an article or web page.
   * @param id - Unique identifier for this result, 1-64 Bytes.
   * @param title - Title of the result.
   * @param inputMessageContent - Content of the message to be sent.
   * @param options - out parameters.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.text("Hello!");
   * const result = InlineQueryResultBuilder.article("1", "Greeting", content);
   * ```
   */
  static article(
    id: string,
    title: string,
    inputMessageContent: InputMessageContent,
    options?: Omit<
      InlineQueryResultArticle,
      "type" | "title" | "id" | "input_message_content"
    >,
  ): InlineQueryResultArticle;
  /**
   * Represents a link to an MP3 audio file. By default, this audio file will be sent by the user. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the audio.
   * @param id - Unique identifier for this result, 1-64 Bytes.
   * @param title - Title.
   * @param audioUrl - A valid URL for the audio file.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.audio("1", "Song", "https://example.com/song.mp3");
   * ```
   */
  static audio(
    id: string,
    title: string,
    audioUrl: string,
    options?: Omit<
      InlineQueryResultAudio,
      "type" | "title" | "id" | "audio_url"
    >,
  ): InlineQueryResultAudio;
  /**
   * Represents a contact with a phone number. By default, this contact will be sent by the user. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the contact.
   * @param id - Unique identifier for this result, 1-64 Bytes.
   * @param phoneNumber - Contact's phone number.
   * @param firstName - Contact's first name
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.contact("1", "+380000000000", "Ann");
   * ```
   */
  static contact(
    id: string,
    phoneNumber: string,
    firstName: string,
    options?: Omit<
      InlineQueryResultContact,
      "type" | "phone_number" | "id" | "first_name"
    >,
  ): InlineQueryResultContact;
  /**
   * Represents a [Game](https://core.telegram.org/bots/api/#games).
   * @param id - Unique identifier for this result, 1-64 Bytes.
   * @param gameShortName - Short name of the game.
   * @param replyMarkup - Inline keyboard attached to the message.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.game("1", "my_game");
   * ```
   */
  static game(
    id: string,
    gameShortName: string,
    replyMarkup?: InlineQueryResultGame["reply_markup"],
  ): InlineQueryResultGame;
  /**
   * Represents a link to a file. By default, this file will be sent by the user with an optional caption. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the file. Currently, only **.PDF** and **.ZIP** files can be sent using this method.
   * @param id - Unique identifier for this result, 1-64 Bytes.
   * @param title - Title for the result.
   * @param url - A valid URL for the file.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.documentPdf("1", "Report", "https://example.com/report.pdf");
   * ```
   */
  static documentPdf(
    id: string,
    title: string,
    url: string,
    options?: Omit<
      InlineQueryResultDocument,
      "type" | "mime_type" | "id" | "title" | "document_url"
    >,
  ): InlineQueryResultDocument;
  /**
   * Represents a link to a file. By default, this file will be sent by the user with an optional caption. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the file. Currently, only **.PDF** and **.ZIP** files can be sent using this method.
   * @param id - Unique identifier for this result, 1-64 Bytes.
   * @param title - Title for the result.
   * @param url - A valid URL for the file.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.documentZip("1", "Archive", "https://example.com/files.zip");
   * ```
   */
  static documentZip(
    id: string,
    title: string,
    url: string,
    options?: Omit<
      InlineQueryResultDocument,
      "type" | "mime_type" | "id" | "title" | "document_url"
    >,
  ): InlineQueryResultDocument;
  /**
   * Represents a link to an animated GIF file. By default, this animated GIF file will be sent by the user with optional caption. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the animation.
   * @param id - Unique identifier for this result, 1-64 Bytes.
   * @param gifUrl - A valid URL for the GIF file. File size must not exceed 1MB.
   * @param thumbnailUrl - URL of the static (JPEG or GIF) or animated (MPEG4) thumbnail for the result.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.gif(
   *   "1",
   *   "https://example.com/funny.gif",
   *   "https://example.com/funny.jpg",
   * );
   * ```
   */
  static gif(
    id: string,
    gifUrl: string,
    thumbnailUrl: string,
    options?: Omit<
      InlineQueryResultGif,
      "type" | "gif_url" | "id" | "thumbnail_url"
    >,
  ): InlineQueryResultGif;
  /**
   * Represents a location on a map. By default, the location will be sent by the user. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the location.
   * @param id - Unique identifier for this result, 1-64 Bytes.
   * @param latitude - Location latitude in degrees.
   * @param longitude - Location longitude in degrees.
   * @param title - Location title.
   * @param options - out parameters
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.location("1", 50.4501, 30.5234, "Kyiv");
   * ```
   */
  static location(
    id: string,
    latitude: number,
    longitude: number,
    title: string,
    options?: Omit<
      InlineQueryResultLocation,
      "type" | "latitude" | "id" | "longitude" | "title"
    >,
  ): InlineQueryResultLocation;
  /**
   * Represents a link to a video animation (H.264/MPEG-4 AVC video without sound). By default, this animated MPEG-4 file will be sent by the user with optional caption. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the animation.
   * @param id - Unique identifier for this result, 1-64 Bytes.
   * @param mpeg4Url - A valid URL for the MPEG4 file. File size must not exceed 1MB.
   * @param thumbnailUrl - URL of the static (JPEG or GIF) or animated (MPEG4) thumbnail for the result.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.mpeg4Gif(
   *   "1",
   *   "https://example.com/funny.mp4",
   *   "https://example.com/funny.jpg",
   * );
   * ```
   */
  static mpeg4Gif(
    id: string,
    mpeg4Url: string,
    thumbnailUrl: string,
    options?: Omit<
      InlineQueryResultMpeg4Gif,
      "type" | "mpeg4_url" | "id" | "thumbnail_url"
    >,
  ): InlineQueryResultMpeg4Gif;
  /**
   * Represents a link to a photo. By default, this photo will be sent by the user with optional caption. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the photo.
   * @param id - Unique identifier for this result, 1-64 Bytes.
   * @param photoUrl - A valid URL of the photo. Photo must be in jpeg format. Photo size must not exceed 5MB.
   * @param thumbnailUrl - URL of the thumbnail for the photo.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.photo(
   *   "1",
   *   "https://example.com/cat.jpg",
   *   "https://example.com/cat-small.jpg",
   * );
   * ```
   */
  static photo(
    id: string,
    photoUrl: string,
    thumbnailUrl: string,
    options?: Omit<
      InlineQueryResultPhoto,
      "type" | "photo_url" | "id" | "thumbnail_url"
    >,
  ): InlineQueryResultPhoto;
  /**
   * Represents a venue. By default, the venue will be sent by the user. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the venue.
   * @param id - Unique identifier for this result, 1-64 Bytes.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.venue("1", {
   *   latitude: 50.4501,
   *   longitude: 30.5234,
   *   title: "Coffee shop",
   *   address: "Khreshchatyk St, 1",
   * });
   * ```
   */
  static venue(
    id: string,
    options: Omit<InlineQueryResultVenue, "type" | "id">,
  ): InlineQueryResultVenue;
  /**
   * Represents a link to a page containing an embedded video player or a video file. By default, this video file will be sent by the user with an optional caption. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the video.
   *
   * If an InlineQueryResultVideo message contains an embedded video (e.g., YouTube), you **must** replace its content using *input\_message\_content*.
   * @param id - Unique identifier for this result, 1-64 bytes.
   * @param title - Title for the result.
   * @param videoUrl - A valid URL for the embedded video player or video file.
   * @param thumbnailUrl - URL of the thumbnail (JPEG only) for the video.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.videoHtml(
   *   "1",
   *   "Trailer",
   *   "https://example.com/player.html",
   *   "https://example.com/trailer.jpg",
   *   { input_message_content: InputMessageContentBuilder.text("https://example.com/player.html") },
   * );
   * ```
   */
  static videoHtml(
    id: string,
    title: string,
    videoUrl: string,
    thumbnailUrl: string,
    options?: Omit<
      InlineQueryResultVideo,
      "type" | "video_url" | "id" | "thumbnail_url" | "mime_type" | "title"
    >,
  ): InlineQueryResultVideo;
  /**
   * Represents a link to a page containing an embedded video player or a video file. By default, this video file will be sent by the user with an optional caption. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the video.
   *
   * If an InlineQueryResultVideo message contains an embedded video (e.g., YouTube), you **must** replace its content using *input\_message\_content*.
   * @param id - Unique identifier for this result, 1-64 bytes.
   * @param title - Title for the result.
   * @param videoUrl - A valid URL for the embedded video player or video file.
   * @param thumbnailUrl - URL of the thumbnail (JPEG only) for the video.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.videoMp4(
   *   "1",
   *   "Trailer",
   *   "https://example.com/trailer.mp4",
   *   "https://example.com/trailer.jpg",
   * );
   * ```
   */
  static videoMp4(
    id: string,
    title: string,
    videoUrl: string,
    thumbnailUrl: string,
    options?: Omit<
      InlineQueryResultVideo,
      "type" | "video_url" | "id" | "thumbnail_url" | "mime_type" | "title"
    >,
  ): InlineQueryResultVideo;
  /**
   * Represents a link to a voice recording in an .OGG container encoded with OPUS. By default, this voice recording will be sent by the user. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the the voice message.
   * @param id - Unique identifier for this result, 1-64 bytes.
   * @param title - Recording title.
   * @param url - A valid URL for the voice recording.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultBuilder.voice("1", "Greeting", "https://example.com/voice.ogg");
   * ```
   */
  static voice(
    id: string,
    title: string,
    url: string,
    options?: Omit<
      InlineQueryResultVoice,
      "type" | "voice_url" | "id" | "title"
    >,
  ): InlineQueryResultVoice;
}

export declare class InlineQueryResultCachedBuilder {
  /**
   * Represents a link to an MP3 audio file stored on the Telegram servers. By default, this audio file will be sent by the user. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the audio.
   * @param id - Unique identifier for this result, 1-64 bytes.
   * @param fileId - A valid file identifier for the audio file.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultCachedBuilder.audio("1", fileId);
   * ```
   */
  static audio(
    id: string,
    fileId: string,
    options?: Omit<
      InlineQueryResultCachedAudio,
      "type" | "audio_file_id" | "id"
    >,
  ): InlineQueryResultCachedAudio;
  /**
   * Represents a link to a file stored on the Telegram servers. By default, this file will be sent by the user with an optional caption. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the file.
   * @param id - Unique identifier for this result, 1-64 bytes.
   * @param title - Title for the result.
   * @param fileId - A valid file identifier for the file.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultCachedBuilder.document("1", "Report", fileId);
   * ```
   */
  static document(
    id: string,
    title: string,
    fileId: string,
    options?: Omit<
      InlineQueryResultCachedDocument,
      "type" | "document_file_id" | "id" | "title"
    >,
  ): InlineQueryResultCachedDocument;
  /**
   * Represents a link to an animated GIF file stored on the Telegram servers. By default, this animated GIF file will be sent by the user with an optional caption. Alternatively, you can use *input\_message\_content* to send a message with specified content instead of the animation.
   * @param id - Unique identifier for this result, 1-64 bytes.
   * @param fileId - A valid file identifier for the GIF file.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultCachedBuilder.gif("1", fileId);
   * ```
   */
  static gif(
    id: string,
    fileId: string,
    options?: Omit<InlineQueryResultCachedGif, "type" | "gif_file_id" | "id">,
  ): InlineQueryResultCachedGif;
  /**
   * Represents a link to a video animation (H.264/MPEG-4 AVC video without sound) stored on the Telegram servers. By default, this animated MPEG-4 file will be sent by the user with an optional caption. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the animation.
   * @param id - Unique identifier for this result, 1-64 bytes.
   * @param fileId - A valid file identifier for the GIF file.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultCachedBuilder.mpeg4Gif("1", fileId);
   * ```
   */
  static mpeg4Gif(
    id: string,
    fileId: string,
    options?: Omit<
      InlineQueryResultCachedMpeg4Gif,
      "type" | "mpeg4_file_id" | "id"
    >,
  ): InlineQueryResultCachedMpeg4Gif;
  /**
   * Represents a link to a photo stored on the Telegram servers. By default, this photo will be sent by the user with an optional caption. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the photo.
   * @param id - Unique identifier for this result, 1-64 bytes.
   * @param fileId - A valid file identifier of the photo.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultCachedBuilder.photo("1", fileId, { caption: "A cat" });
   * ```
   */
  static photo(
    id: string,
    fileId: string,
    options?: Omit<
      InlineQueryResultCachedPhoto,
      "type" | "photo_file_id" | "id"
    >,
  ): InlineQueryResultCachedPhoto;
  /**
   * Represents a link to a sticker stored on the Telegram servers. By default, this sticker will be sent by the user. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the sticker.
   * @param id - Unique identifier for this result, 1-64 bytes.
   * @param fileId - A valid file identifier of the sticker.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultCachedBuilder.sticker("1", fileId);
   * ```
   */
  static sticker(
    id: string,
    fileId: string,
    options?: Omit<
      InlineQueryResultCachedSticker,
      "type" | "sticker_file_id" | "id"
    >,
  ): InlineQueryResultCachedSticker;
  /**
   * Represents a link to a video file stored on the Telegram servers. By default, this video file will be sent by the user with an optional caption. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the video.
   * @param id - Unique identifier for this result, 1-64 bytes.
   * @param title - Title for the result.
   * @param fileId - A valid file identifier for the video file.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultCachedBuilder.video("1", "Trailer", fileId);
   * ```
   */
  static video(
    id: string,
    title: string,
    fileId: string,
    options?: Omit<
      InlineQueryResultCachedVideo,
      "type" | "video_file_id" | "id" | "title"
    >,
  ): InlineQueryResultCachedVideo;
  /**
   * Represents a link to a voice message stored on the Telegram servers. By default, this voice message will be sent by the user. Alternatively, you can use *input\_message\_content* to send a message with the specified content instead of the voice message.
   * @param id - Unique identifier for this result, 1-64 bytes.
   * @param title - Voice message title.
   * @param fileId - A valid file identifier for the voice message.
   * @param options - out parameters.
   * @example
   * ```ts
   * const result = InlineQueryResultCachedBuilder.voice("1", "Greeting", fileId);
   * ```
   */
  static voice(
    id: string,
    title: string,
    fileId: string,
    options?: Omit<
      InlineQueryResultCachedVoice,
      "type" | "voice_file_id" | "id" | "title"
    >,
  ): InlineQueryResultCachedVoice;
}

export declare class InputMessageContentBuilder {
  /**
   * Represents the [content](https://core.telegram.org/bots/api/#inputmessagecontent) of a text message to be sent as the result of an inline query.
   * @param text - Text of the message to be sent, 1-4096 characters.
   * @param options - out parameters.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.text("<b>Hello!</b>", { parse_mode: "HTML" });
   * ```
   */
  static text(
    text: InputTextMessageContent["message_text"],
    options?: Omit<InputTextMessageContent, "message_text">,
  ): InputTextMessageContent;
  /**
   * Represents the [content](https://core.telegram.org/bots/api/#inputmessagecontent) of a rich text message to be sent as the result of an inline query.
   * @param text - Text of the message to be sent, 1-4096 characters.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.richText({ markdown: "# Report\n\nAll tests passed." });
   * ```
   */
  static richText(
    text: InputRichMessageContent["rich_message"],
  ): InputRichMessageContent;
  /**
   * Represents the [content](https://core.telegram.org/bots/api/#inputmessagecontent) of a location message to be sent as the result of an inline query.
   * @param latitude - Latitude of the location in degrees.
   * @param longitude - Longitude of the location in degrees.
   * @param options - out parameters.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.location(50.4501, 30.5234);
   * ```
   */
  static location(
    latitude: number,
    longitude: number,
    options?: Omit<InputLocationMessageContent, "latitude" | "longitude">,
  ): InputLocationMessageContent;
  /**
   * Represents the [content](https://core.telegram.org/bots/api/#inputmessagecontent) of a venue message to be sent as the result of an inline query.
   * @param latitude - Latitude of the venue in degrees.
   * @param longitude - Longitude of the venue in degrees.
   * @param options - out parameters.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.venue(50.4501, 30.5234, {
   *   title: "Coffee shop",
   *   address: "Khreshchatyk St, 1",
   * });
   * ```
   */
  static venue(
    latitude: number,
    longitude: number,
    options?: Omit<InputVenueMessageContent, "latitude" | "longitude">,
  ): InputLocationMessageContent;
  /**
   * Represents the [content](https://core.telegram.org/bots/api/#inputmessagecontent) of a contact message to be sent as the result of an inline query.
   * @param phoneNumber - Contact's phone number.
   * @param firstName - Contact's first name.
   * @param options - out parameters.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.contact("+380000000000", "Ann");
   * ```
   */
  static contact(
    phoneNumber: string,
    firstName: string,
    options?: Omit<InputContactMessageContent, "phone_number" | "first_name">,
  ): InputContactMessageContent;
  /**
   * Represents the [content](https://core.telegram.org/bots/api/#inputmessagecontent) of an invoice message to be sent as the result of an inline query.
   * @param options - out parameters.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.invoice({
   *   title: "Coffee",
   *   description: "A cup of coffee",
   *   payload: "coffee",
   *   currency: "XTR",
   *   prices: [{ label: "Coffee", amount: 10 }],
   * });
   * ```
   */
  static invoice(
    options: InputInvoiceMessageContent,
  ): InputInvoiceMessageContent;
  /**
   * Represents the [content](https://core.telegram.org/bots/api/#inputmessagecontent) of a message with an HTML widget to be sent as the result of an inline query. Currently, widgets can't be sent in response to inline queries in the production environment.
   * @param html - HTML code of the widget, 1-32768 bytes. The code must not exceed 4096 bytes when compressed by zlib with the maximum compression level.
   * @param options - out parameters.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.widget("<h1>Hello!</h1>", { width: 320, height: 200 });
   * ```
   */
  static widget(
    html: InputWidgetMessageContent["html"],
    options?: Omit<InputWidgetMessageContent, "html">,
  ): InputWidgetMessageContent;
  /**
   * Represents the [content](https://core.telegram.org/bots/api/#inputmessagecontent) of a message with a shared widget to be sent as the result of an inline query. Currently, widgets can't be sent in response to inline queries in the production environment.
   * @param widgetId - Unique identifier of the shared widget created by the bot
   * @param options - out parameters.
   * @example
   * ```ts
   * const content = InputMessageContentBuilder.sharedWidget(widgetId);
   * ```
   */
  static sharedWidget(
    widgetId: InputSharedWidgetMessageContent["widget_id"],
    options?: Omit<InputSharedWidgetMessageContent, "widget_id">,
  ): InputSharedWidgetMessageContent;
}

export declare const DefaultPollingParameters: {
  readonly offset: 0;
  readonly limit: 100;
  readonly timeout: 30;
  readonly allowedUpdates: readonly [
    "message",
    "guest_message",
    "edited_message",
    "channel_post",
    "edited_channel_post",
    "callback_query",
    "inline_query",
    "my_chat_member",
    "chat_member",
    "chat_join_request",
    "stopped_message_generation",
  ];
};

export declare const DefaultClientParameters: {
  readonly chatCacheMaxSize: 10000;
  readonly userCacheMaxSize: 10000;
  readonly updateCacheMaxSize: 0;
  readonly pollingTimeout: 300;
  readonly restOptions: {
    readonly agent: (parsedUrl: { protocol?: string | null }) => http.Agent;
    readonly enableRateLimit: true;
  };
};

export declare const Events: {
  readonly Ready: "ready";
  readonly Error: "error";
  readonly Disconnect: "disconnect";
  readonly RawUpdate: "rawUpdate";
  readonly Message: "message";
  readonly GuestMessage: "guestMessage";
  readonly ChannelPost: "channelPost";
  readonly BusinessMessage: "businessMessage";
  readonly BusinessConnection: "businessConnection";
  readonly EditedMessage: "messageUpdate";
  readonly EditedChannelPost: "channelPostUpdate";
  readonly EditedBusinessMessage: "businessMessageUpdate";
  readonly DeletedBusinessMessages: "deletedBusinessMessages";
  readonly MessageReaction: "messageReaction";
  readonly MessageReactionCount: "messageReactionCount";
  readonly InlineQuery: "inlineQuery";
  readonly ChosenInlineResult: "chosenInlineResult";
  readonly CallbackQuery: "callbackQuery";
  readonly WidgetQuery: "widgetQuery";
  readonly SharedWidgetQuery: "sharedWidgetQuery";
  readonly ShippingQuery: "shippingQuery";
  readonly PreCheckoutQuery: "preCheckoutQuery";
  readonly Poll: "poll";
  readonly PollAnswer: "pollAnswer";
  readonly MyChatMember: "myChatMember";
  readonly ChatMember: "chatMember";
  readonly ChatCreate: "chatCreate";
  readonly ChatMemberAdd: "chatMemberAdd";
  readonly ChatDelete: "chatDelete";
  readonly ChatMemberRemove: "chatMemberRemove";
  readonly ChatJoinRequest: "chatJoinRequest";
  readonly ChatBoost: "chatBoost";
  readonly RemovedChatBoost: "removedChatBoost";
  readonly PurchasedPaidMedia: "purchasedPaidMedia";
  readonly ManagedBotUpdated: "managedBotUpdated";
  readonly Subscription: "subscription";
  readonly MessageGenerationStopped: "messageGenerationStopped";
};

export declare const CollectorEvents: {
  readonly Collect: "collect";
  readonly Ignore: "ignore";
  readonly Dispose: "dispose";
  readonly End: "end";
};

export declare const ReactionCollectorEvents: {
  readonly Collect: "collect";
  readonly Ignore: "ignore";
  readonly Dispose: "dispose";
  readonly End: "end";
  readonly User: "user";
  readonly Create: "create";
};

export declare const RestEvents: {
  readonly RateLimit: "rateLimit";
  readonly ApiRequest: "apiRequest";
  readonly ApiResponse: "apiResponse";
};

export declare const MarkupStyles: {
  readonly Red: "danger";
  readonly Green: "success";
  readonly Blue: "primary";
  readonly Danger: "danger";
  readonly Success: "success";
  readonly Primary: "primary";
};

/** A map of API flags and their corresponding values. */
export declare const ApiPermissionsFlags: {
  readonly changeInfo: "can_change_info";
  readonly postMessages: "can_post_messages";
  readonly editMessages: "can_edit_messages";
  readonly deleteMessages: "can_delete_messages";
  readonly inviteUsers: "can_invite_users";
  readonly restrictMembers: "can_restrict_members";
  readonly pinMessages: "can_pin_messages";
  readonly promoteMembers: "can_promote_members";
  readonly sendMessages: "can_send_messages";
  readonly sendMediaMessages: "can_send_media_messages";
  readonly sendAudios: "can_send_audios";
  readonly sendDocuments: "can_send_documents";
  readonly sendPhotos: "can_send_photos";
  readonly sendVideos: "can_send_videos";
  readonly sendVideoNotes: "can_send_video_notes";
  readonly sendVoiceNotes: "can_send_voice_notes";
  readonly reactToMessages: "can_react_to_messages";
  readonly sendPolls: "can_send_polls";
  readonly sendOtherMessages: "can_send_other_messages";
  readonly addWebPagePreviews: "can_add_web_page_previews";
  readonly manageVideoChats: "can_manage_video_chats";
  readonly manageChat: "can_manage_chat";
  readonly postStories: "can_post_stories";
  readonly editStories: "can_edit_stories";
  readonly deleteStories: "can_delete_stories";
  readonly manageTopics: "can_manage_topics";
  readonly manageTags: "can_manage_tags";
  readonly editTag: "can_edit_tag";
  readonly manageDirectMessages: "can_manage_direct_messages";
  readonly welcomeMessages: "can_send_welcome_messages";
  readonly isAnonymous: "is_anonymous";
};

/**
 * Converts the permission object to the API format.
 * @param permission - The permission object to convert.
 * @returns The API-compatible permission object.
 * @example
 * ```ts
 * const permissions = toApiFormat({ sendMessages: true });
 * ```
 */
export declare function toApiFormat(
  permission:
    ChatPermissionFlags | UserPermissionFlags | Record<string, boolean>,
): Record<
  (typeof ApiPermissionsFlags)[keyof typeof ApiPermissionsFlags],
  boolean
>;

/**
 * Reads permissions from the API format.
 * @param data - The API object with the permission fields.
 * @param flags - The permissions to read, all known ones by default.
 * @returns The permission object with the permissions present in the data.
 * @example
 * ```ts
 * const permissions = fromApiFormat({ can_send_messages: true }); // { sendMessages: true }
 * ```
 */
export declare function fromApiFormat(
  data: object,
  flags?: readonly (keyof typeof ApiPermissionsFlags | (string & {}))[],
): Partial<Record<keyof typeof ApiPermissionsFlags, boolean>>;

/**
 * Represents an HTTP response error received from Telegram API.
 * Extends the base `TelegramError` class to include specific details about the error response.
 */
export declare class HTTPResponseError extends Error {
  description: string;
  code: string | number;
  parameters: IRequestFailt["parameters"];
  /** In case of exceeding flood control, the number of seconds left to wait before the request can be repeated */
  retryAfter?: number;
  /** The group has been migrated to a supergroup with the specified identifier */
  migrateToChatId?: string;
  /**
   * @param response - The response data received from the Telegram API.
   * @param request - The original HTTP response object.
   */
  constructor(response: IRequestFailt, request?: Response);
  /**
   * The URL of the request that caused the error, with the bot token replaced by `bot***`.
   * @returns The URL of the request, or null if not available.
   */
  get url(): string | null;
  /**
   * The HTTP status code of the response.
   * @returns The HTTP status code, or null if not available.
   */
  get status(): number | null;
  /**
   * The status text of the HTTP response.
   * @returns The status text, or null if not available.
   */
  get statusText(): string | null;
  /**
   * The headers of the HTTP response.
   * @returns The response headers, or null if not available.
   */
  get headers(): Headers | null;
}

export declare enum ErrorCodes {
  InvalidOptions = "INVALID_OPTIONS",
  MissingUrlParameter = "MISSING_URL_PARAMETER",
  MissingToken = "MISSING_TOKEN",
  WebhookServerCreationFailed = "WEBHOOK_SERVER_CREATION_FAILED",
  InvalidFilterFunction = "INVALID_FILTER_FUNCTION",
  UserIdNotAvailable = "USER_ID_NOT_AVAILABLE",
  MessageIdNotAvailable = "MESSAGE_ID_NOT_AVAILABLE",
  ChatIdNotAvailable = "CHAT_ID_NOT_AVAILABLE",
  GuestQueryIdNotAvailable = "GUEST_QUERY_ID_NOT_AVAILABLE",
  FileRetrievalFailed = "FILE_RETRIEVAL_FAILED",
  FileDownloadFailed = "FILE_DOWNLOAD_FAILED",
  FileWriteInvalidType = "FILE_WRITE_INVALID_TYPE",
  InvalidUserId = "INVALID_USER_ID",
  InvalidChatId = "INVALID_CHAT_ID",
  InvalidClientId = "INVALID_CLIENT_ID",
  InvalidFileName = "INVALID_FILE_NAME",
  InvalidEphemeralMessageId = "INVALID_EPHEMERAL_MESSAGE_ID",
  WidgetNotShared = "WIDGET_NOT_SHARED",
  ComponentNotCollected = "COMPONENT_NOT_COLLECTED",
  FileNotFound = "FILE_NOT_FOUND",
  CollectorEnded = "COLLECTOR_ENDED",
  GiftNotManageable = "GIFT_NOT_MANAGEABLE",
  NotBusinessMessage = "NOT_BUSINESS_MESSAGE",
}

export declare const ErrorMessages: {
  readonly INVALID_OPTIONS: "The provided options are invalid.";
  readonly MISSING_URL_PARAMETER: "The 'url' parameter is required but was not provided.";
  readonly MISSING_TOKEN: "A token must be specified to receive updates from Telegram.";
  readonly WEBHOOK_SERVER_CREATION_FAILED: "The webhook server could not be created.";
  readonly INVALID_FILTER_FUNCTION: "The provided 'options.filter' is not a function.";
  readonly USER_ID_NOT_AVAILABLE: "The user ID related to this message is not available.";
  readonly MESSAGE_ID_NOT_AVAILABLE: "The message ID related to this message is not available.";
  readonly CHAT_ID_NOT_AVAILABLE: "The chat ID related to this message is not available.";
  readonly GUEST_QUERY_ID_NOT_AVAILABLE: "The guest query ID related to this message is not available.";
  readonly FILE_RETRIEVAL_FAILED: "Failed to retrieve the file from the path: <file_path>.";
  readonly FILE_DOWNLOAD_FAILED: "Failed to download the file. Error: ${err}.";
  readonly FILE_WRITE_INVALID_TYPE: "Invalid file write type specified. Available types: 'stream' or 'promise'.";
  readonly INVALID_USER_ID: "The provided ID is invalid for retrieving user information; it does not correspond to a valid user ID.";
  readonly INVALID_CHAT_ID: "The provided ID is invalid for retrieving chat information; it does not correspond to a valid chat ID.";
  readonly INVALID_CLIENT_ID: "The bot ID is not available. Please check if the bot has been initialized";
  readonly INVALID_EPHEMERAL_MESSAGE_ID: "The provided ID is invalid for retrieving ephemeral message information; it does not correspond to a valid ephemeral message ID.";
  readonly INVALID_FILE_NAME: "The name file is not valid. Please open issue https://github.com/telegramsjs/Telegramsjs/issues";
  readonly WIDGET_NOT_SHARED: "The widget is not shared, so its shared data can't be edited.";
  readonly COMPONENT_NOT_COLLECTED: "The component collector ended without a button press. Reason: ${reason}.";
  readonly COLLECTOR_ENDED: "The collector ended before the next item was collected. Reason: ${reason}.";
  readonly FILE_NOT_FOUND: "The local file passed in source.media does not exist: ${path}.";
};

/**
 * Flatten an object. Any properties that are collections will get converted to an array of keys.
 * @param obj The object to flatten.
 * @param propsRecursive Optional. If true, calls toJSON method on nested objects.
 * @param props Optional. Specific properties to include/exclude, or rename.
 * @returns Flattened object.
 * @example
 * ```ts
 * const result = flatten({ id: 1, name: "Ann" });
 * ```
 */
export declare function flatten(
  obj: Record<string, any>,
  propsRecursive?: boolean,
  ...props: Record<string, boolean | string>[]
): Record<string, any>;

/**
 * Represents a generic error from the Telegram API.
 * This error class extends the standard `Error` object and includes additional properties for error code and description.
 */
export declare class TelegramError extends Error {
  code: ErrorCodes;
  description: string;
  /**
   * Creates an instance of TelegramError.
   * @param code - The error code from the enum ErrorCodes.
   * @param params - An object containing values to replace placeholders in the error message.
   */
  constructor(code: ErrorCodes, params?: Record<string, any>);
  /**
   * Returns a string representation of the error.
   * @returns The error code and message.
   * @example
   * ```ts
   * try {
   *   await client.login();
   * } catch (error) {
   *   if (error instanceof TelegramError) console.log(error.toString()); // [code] message
   * }
   * ```
   */
  toString(): string;
}

export declare class StarTransactions {
  /**
   * @param client - The client that instantiated this
   * @param data - Data about the contains a list of Telegram Star transactions
   */
  constructor(
    client: TelegramClient | BaseClient,
    data: import("@telegram.ts/types").StarTransactions,
  );
  /** The list of transactions by their id. A refund has the id of the original transaction, so if both are in the list, the key of the refund is `${id}:refund` */
  transactions: Collection<string, StarTransaction>;
  /**
   * Makes the class iterable, returning each `StarTransaction` object.
   * @example
   * ```ts
   * for (const transaction of transactions) console.log(transaction.id, transaction.amount);
   * ```
   */
  [Symbol.iterator](): IterableIterator<StarTransaction>;
}

export declare const version: "4.18.0";

export * from "./telegram/index";
