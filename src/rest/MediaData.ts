import path from "node:path";
import { Buffer } from "node:buffer";
import { randomBytes } from "node:crypto";
import fs, { ReadStream } from "node:fs";
import fetch, {
  type RequestInit,
  type BodyInit,
  type HeadersInit,
} from "node-fetch/lib/index.js";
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
 * A part of a multipart form: a text field or a file.
 */
type IFormPart =
  | { id: string; value: string }
  | { id: string; media: Buffer | ReadStream; filename?: string };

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
   * Builds the configuration for a request in one pass over the payload.
   * The request is sent as multipart form data only if it has a file to upload, otherwise as JSON.
   * The payload is not changed.
   * @param payload - The data to be sent in the request.
   * @param requestOptions - Additional options for the request.
   * @returns The configuration for the request.
   */
  async buildConfig(
    payload: Record<string, any>,
    requestOptions: RequestInit = {},
  ): Promise<IApiConfig> {
    const parts: IFormPart[] = [];

    for (const [id, value] of Object.entries(payload)) {
      await this.attachFormValue(parts, id, value, requestOptions.agent);
    }

    if (!parts.some((part) => "media" in part)) {
      return this.buildJSONConfig(payload, requestOptions);
    }

    return this.buildFormDataConfig(parts, requestOptions);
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
   * @param parts - The fields and files of the form, in order.
   * @param requestOptions - Additional options for the request.
   * @returns The configuration for the request.
   */
  buildFormDataConfig(
    parts: IFormPart[],
    requestOptions: RequestInit = {},
  ): IApiConfig {
    const boundary = randomBytes(32).toString("hex");
    const formData = new MultipartStream(boundary);

    for (const part of parts) {
      if ("media" in part) {
        this.attachFormMedia(formData, part.media, part);
      } else {
        formData.addPart({
          headers: { "content-disposition": `form-data; name="${part.id}"` },
          body: part.value,
        });
      }
    }

    return {
      method: requestOptions.method ?? "POST",
      compress: requestOptions.compress ?? true,
      headers: requestOptions.headers ?? {
        "content-type": `multipart/form-data; boundary=${boundary}`,
        "connection": "keep-alive",
      },
      body: formData,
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
   * Adds a value of the payload to the form parts, a file as its own part.
   * @param parts - The parts of the form.
   * @param id - The name of the form field.
   * @param value - The value of the field.
   * @param agent - The agent to use for fetching external resources.
   */
  async attachFormValue(
    parts: IFormPart[],
    id: string,
    value: any,
    agent: RequestInit["agent"],
  ): Promise<void> {
    if (value === undefined || value === null || value === "") return;

    if (value instanceof FormData) {
      for (const [formKey, formValue] of value.entries()) {
        await this.attachFormValue(parts, formKey, formValue, agent);
      }
      return;
    }

    const upload = await this.resolveUpload(id, value, agent);

    if (upload) {
      if (id === "thumbnail" || id === "cover") {
        const attachmentId = randomBytes(16).toString("hex");
        parts.push({ ...upload, id: attachmentId });
        parts.push({ id, value: `attach://${attachmentId}` });
        return;
      }
      parts.push({ ...upload, id });
      return;
    }

    parts.push({
      id,
      value:
        typeof value === "object"
          ? JSON.stringify(await this.attachNestedMedia(parts, value, agent))
          : String(value),
    });
  }

  /**
   * Adds the files found inside a JSON value to the form parts and replaces them with `attach://` links.
   * @param parts - The parts of the form.
   * @param value - The value to look through.
   * @param agent - The agent to use for fetching external resources.
   * @returns The copy of the value that can be JSON-encoded.
   */
  async attachNestedMedia(
    parts: IFormPart[],
    value: any,
    agent: RequestInit["agent"],
  ): Promise<any> {
    if (typeof value !== "object" || value === null) return value;

    if (Array.isArray(value)) {
      const items = [];
      for (const item of value) {
        items.push(await this.attachNestedMedia(parts, item, agent));
      }
      return items;
    }

    const copy: Record<string, any> = {};

    for (const [key, field] of Object.entries<any>(value)) {
      const upload = this.isMediaField(key)
        ? await this.resolveUpload(key, field, agent)
        : null;

      if (upload) {
        const id = randomBytes(16).toString("hex");
        parts.push({ ...upload, id });
        copy[key] = `attach://${id}`;
      } else {
        copy[key] = await this.attachNestedMedia(parts, field, agent);
      }
    }

    return copy;
  }

  /**
   * Attaches a file to the form data.
   * @param form - The form to which the file should be attached.
   * @param media - The file to attach: a buffer or a read stream.
   * @param options - The name of the form field and the file name.
   */
  attachFormMedia(
    form: MultipartStream,
    media: Buffer | ReadStream,
    options: { id: string; filename?: string },
  ): void {
    const streamPath = (media as ReadStream).path;
    const filename =
      options.filename ||
      (typeof streamPath === "string" && path.basename(streamPath)) ||
      `${options.id}.${this.extensions[options.id] || "txt"}`;

    const safeFilename = filename.replace(/[\p{Cc}"\\]/gu, "_");

    form.addPart({
      headers: {
        "content-disposition": `form-data; name="${options.id}"; filename="${safeFilename}"`,
      },
      body: media,
    });
  }
}

export { MediaData, type IApiConfig, type IFormPart };
