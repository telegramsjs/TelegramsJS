import path from "node:path";
import { Buffer } from "node:buffer";
import { randomBytes } from "node:crypto";
import fs, { ReadStream } from "node:fs";
import fetch, {
  type RequestInit,
  type BodyInit,
  type HeadersInit,
} from "node-fetch";
import { defaultAgent } from "./Agent";
import { MultipartStream } from "./MultipartStream";
import { ErrorCodes } from "../errors/ErrorCodes";
import { TelegramError } from "../errors/TelegramError";

/**
 * Interface representing the configuration for an API request.
 */
interface IApiConfig {
  method: string;
  compress: boolean;
  headers: HeadersInit;
  body: MultipartStream | BodyInit;
  agent?: RequestInit["agent"];
}

/**
 * The time to download a thumbnail from a URL, in milliseconds.
 */
const ThumbnailTimeout = 10_000;

/**
 * The maximum size of a thumbnail downloaded from a URL in bytes, Telegram accepts up to 200 kB.
 */
const MaxThumbnailSize = 1024 * 1024;

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.promises.access(filePath, fs.constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * A class for handling media data and preparing configuration for API requests.
 */
class MediaData {
  /**
   * Mapping of media type extensions.
   */
  readonly extensions: Record<string, string> = {
    audio: "mp3",
    photo: "jpg",
    sticker: "webp",
    video: "mp4",
    animation: "mp4",
    video_note: "mp4",
    voice: "ogg",
  };

  /**
   * Fields in the form data that should be JSON-encoded.
   */
  readonly formDataJsonFields: string[] = [
    "results",
    "reply_markup",
    "mask_position",
    "shipping_options",
    "errors",
    "commands",
  ];

  /**
   * Parameters that can contain media data.
   */
  readonly sourceParametersMedia: string[] = [
    "sticker",
    "media",
    "photo",
    "live_photo",
    "audio",
    "document",
    "video",
    "animation",
    "voice",
    "video_note",
    "certificate",
  ];

  /**
   * Checks if the given value is a media-related object.
   * This function determines if the provided value is an object associated with media data types such as Buffer, ArrayBuffer, Blob, FormData, Uint8Array, or DataView.
   *
   * @param value - The value to check.
   * @returns `true` if the value is a media-related object; otherwise, `false`.
   */
  isMediaType(value: any): boolean {
    return Boolean(
      typeof value === "object" &&
      value !== null &&
      value.constructor &&
      (value instanceof Buffer ||
        value instanceof ReadStream ||
        value instanceof ArrayBuffer ||
        ArrayBuffer.isView(value) ||
        value instanceof Blob ||
        value instanceof FormData ||
        value instanceof Uint8Array ||
        value instanceof DataView ||
        this.isMediaType(value.source)),
    );
  }

  /**
   * Checks if a string in the given field may be a path to a local file.
   * @param id - The name of the form field.
   * @returns `true` if the field contains media; otherwise, `false`.
   */
  isMediaField(id: string): boolean {
    return (
      this.sourceParametersMedia.includes(id) ||
      id === "thumbnail" ||
      id === "cover"
    );
  }

  /**
   * Checks if the payload contains media data.
   * @param payload - The data to check.
   * @returns `true` if media is found, otherwise `false`.
   */
  hasMedia(payload: Record<string, any>): boolean {
    return Object.keys(payload).some((key): boolean => {
      if (this.sourceParametersMedia.includes(key)) {
        return true;
      }
      if (Array.isArray(payload[key])) {
        return payload[key].some(
          (item: Record<string, any> | null): boolean =>
            typeof item === "object" && item !== null && this.hasMedia(item),
        );
      }
      if (typeof payload[key] === "object" && payload[key] !== null) {
        return this.hasMedia(payload[key]);
      }
      return false;
    });
  }

  /**
   * Builds the configuration for a JSON request.
   * @param payload - The data to be sent in the request.
   * @param requestOptions - Additional options for the request.
   * @returns The configuration for the request.
   */
  buildJSONConfig(
    payload: Record<string, any>,
    requestOptions: RequestInit = {},
  ): IApiConfig {
    return {
      method: requestOptions.method ?? "POST",
      compress: requestOptions.compress ?? true,
      headers: requestOptions.headers ?? {
        "content-type": "application/json",
        "connection": "keep-alive",
      },
      body: JSON.stringify(payload) as BodyInit,
      agent: requestOptions.agent ?? defaultAgent,
    };
  }

  /**
   * Builds the configuration for a form-data request.
   * @param apiPayload - The data to be sent in the request.
   * @param requestOptions - Additional options for the request.
   * @returns The configuration for the request.
   */
  async buildFormDataConfig(
    apiPayload: Record<string, any>,
    requestOptions: RequestInit = {},
  ): Promise<IApiConfig> {
    Object.values(this.formDataJsonFields).map((fieldName) => {
      const fieldValue = apiPayload[fieldName];
      if (fieldValue && typeof fieldValue !== "string") {
        apiPayload[fieldName] = JSON.stringify(fieldValue);
      }
    });

    const boundary = randomBytes(32).toString("hex");
    const formData = new MultipartStream(boundary);

    await Promise.all(
      Object.keys(apiPayload).map(
        async (fieldName) =>
          await this.attachFormValue(
            formData,
            fieldName,
            apiPayload[fieldName],
            requestOptions.agent,
          ),
      ),
    );

    return {
      method: requestOptions.method ?? "POST",
      compress: requestOptions.compress ?? true,
      headers: requestOptions.headers ?? {
        "content-type": `multipart/form-data; boundary=${boundary}`,
        "connection": "keep-alive",
      },
      body: formData as MultipartStream,
      agent: requestOptions.agent ?? defaultAgent,
    };
  }

  /**
   * Turns the value of a media field into a file to upload.
   * A string is a file_id or a URL and is never read from the disk: a local file is read only from `{ source: { media: path } }`.
   * @param id - The name of the field.
   * @param value - The value of the field.
   * @param agent - The agent to use for fetching external resources.
   * @returns The file and its name, or `null` if the value is not a file.
   */
  async resolveUpload(
    id: string,
    value: any,
    agent: RequestInit["agent"],
  ): Promise<{ media: Buffer | ReadStream; filename?: string } | null> {
    const source =
      typeof value === "object" && value !== null && "source" in value
        ? value.source
        : null;
    let media = source ? source.media : value;
    const filename: string | undefined = source?.filename;

    if (typeof media === "string") {
      if (id === "thumbnail" && media.startsWith("http")) {
        const response = await fetch(media, {
          agent,
          timeout: ThumbnailTimeout,
          size: MaxThumbnailSize,
        });
        const buffer = Buffer.from(await response.arrayBuffer());

        if (!response.ok) {
          throw new TelegramError(ErrorCodes.FileDownloadFailed, {
            err: `${response.status} ${response.statusText}`,
          });
        }

        return { media: buffer };
      }
      if (!source) return null;
      if (!(await fileExists(media))) {
        throw new TelegramError(ErrorCodes.FileNotFound, { path: media });
      }
      return {
        media: fs.createReadStream(media),
        filename: filename ?? path.basename(media),
      };
    }

    if (media instanceof Blob) {
      media = Buffer.from(await media.arrayBuffer());
    } else if (media instanceof ArrayBuffer) {
      media = Buffer.from(media);
    } else if (ArrayBuffer.isView(media) && !Buffer.isBuffer(media)) {
      media = Buffer.from(media.buffer, media.byteOffset, media.byteLength);
    }

    if (Buffer.isBuffer(media) || MultipartStream.isStream(media)) {
      return {
        media: media as Buffer | ReadStream,
        ...(filename && { filename }),
      };
    }
    return null;
  }

  /**
   * Attaches a value to the form data.
   * @param form - The form to which the value should be attached.
   * @param id - The name of the form field.
   * @param value - The value to attach to the form.
   * @param agent - The agent to use for fetching external resources.
   */
  async attachFormValue(
    form: MultipartStream,
    id: string,
    value: any,
    agent: RequestInit["agent"],
  ): Promise<void> {
    if (value === undefined || value === null || value === "") return;

    if (value instanceof FormData) {
      for (const [formKey, formValue] of value.entries()) {
        await this.attachFormValue(form, formKey, formValue, agent);
      }
      return;
    }

    const upload = await this.resolveUpload(id, value, agent);

    if (upload) {
      if (id === "thumbnail" || id === "cover") {
        const attachmentId = randomBytes(16).toString("hex");
        await this.attachFormMedia(form, upload.media, {
          id: attachmentId,
          ...(upload.filename && { filename: upload.filename }),
        });
        form.addPart({
          headers: { "content-disposition": `form-data; name="${id}"` },
          body: `attach://${attachmentId}`,
        });
        return;
      }
      await this.attachFormMedia(form, upload.media, {
        id,
        ...(upload.filename && { filename: upload.filename }),
      });
      return;
    }

    if (typeof value !== "object") {
      form.addPart({
        headers: { "content-disposition": `form-data; name="${id}"` },
        body: String(value),
      });
      return;
    }

    form.addPart({
      headers: { "content-disposition": `form-data; name="${id}"` },
      body: JSON.stringify(await this.attachNestedMedia(form, value, agent)),
    });
  }

  /**
   * Attaches the files found inside a JSON value and replaces them with `attach://` links.
   * @param form - The form to which the files should be attached.
   * @param value - The value to look through.
   * @param agent - The agent to use for fetching external resources.
   * @returns The copy of the value that can be JSON-encoded.
   */
  async attachNestedMedia(
    form: MultipartStream,
    value: any,
    agent: RequestInit["agent"],
  ): Promise<any> {
    if (typeof value !== "object" || value === null) return value;

    if (Array.isArray(value)) {
      return Promise.all(
        value.map((item) => this.attachNestedMedia(form, item, agent)),
      );
    }

    const entries = await Promise.all(
      Object.entries<any>(value).map(async ([key, field]) => {
        const upload = this.isMediaField(key)
          ? await this.resolveUpload(key, field, agent)
          : null;

        if (!upload) {
          return [key, await this.attachNestedMedia(form, field, agent)];
        }

        const id = randomBytes(16).toString("hex");
        await this.attachFormMedia(form, upload.media, {
          id,
          ...(upload.filename && { filename: upload.filename }),
        });
        return [key, `attach://${id}`];
      }),
    );

    return Object.fromEntries(entries);
  }

  /**
   * Attaches media to the form data.
   * @param form - The form to which the media should be attached.
   * @param media - The media to attach: a buffer, a read stream or a path to a local file.
   * @param options - The name of the form field and the file name.
   */
  async attachFormMedia(
    form: MultipartStream,
    media: string | Buffer | ReadStream,
    options: { id: string; filename?: string },
  ): Promise<void> {
    if (typeof media === "string") {
      if (!(await fileExists(media))) {
        throw new TelegramError(ErrorCodes.FileNotFound, { path: media });
      }
      options = { filename: path.basename(media), ...options };
      media = fs.createReadStream(media);
    }

    const streamPath = (media as ReadStream).path;
    const filename =
      options.filename ||
      (typeof streamPath === "string" && path.basename(streamPath)) ||
      `${options.id}.${this.extensions[options.id] || "txt"}`;

    const safeFilename = filename.replace(/[\p{Cc}"\\]/gu, "_");

    await form.addPart({
      headers: {
        "content-disposition": `form-data; name="${options.id}"; filename="${safeFilename}"`,
      },
      body: media,
    });
  }
}

export { MediaData, type IApiConfig };
