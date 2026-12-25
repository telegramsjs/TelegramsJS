// @ts-check
const fs = require("node:fs");
const { once } = require("node:events");
const { Readable } = require("node:stream");
const { pipeline } = require("node:stream/promises");
const fetch = require("node-fetch/lib/index.js");
const { Base } = require("../Base");
const { TelegramError } = require("../../errors/TelegramError");
const { ErrorCodes } = require("../../errors/ErrorCodes");
const { redactToken } = require("../../util/Utils");
const { defaultAgent } = require("../../rest/Agent");

const DownloadTimeout = 30_000;

class InputFile extends Base {
  /**
   * @param {import("../../client/TelegramClient").TelegramClient | import("../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").File} data - Data about the file object from the Telegram API
   */
  constructor(client, data) {
    super(client);

    /**
     * The unique identifier for this file
     * @type {string}
     */
    this.id = data.file_id;

    /**
     * The unique identifier for this file, which is supposed to be consistent across different bots
     * @type {string}
     */
    this.uniqueId = data.file_unique_id;

    /**
     * The size of the file in bytes, if available
     * @type {number | null}
     */
    this.size = data.file_size || null;

    /**
     * The path to the file on the Telegram server, if available
     * @type {string | null}
     */
    this.path = data.file_path || null;
  }

  /**
   * Gets the URL to access the file on the Telegram server, null if the file is on the disk of a local Bot API server.
   * @returns {string | null}
   */
  get url() {
    return this.path && !this.client.rest.isLocalFile(this.path)
      ? this.client.rest.getFileUrl(this.path)
      : null;
  }

  /**
   * Fetch about the file
   * @returns {Promise<InputFile>}
   */
  fetch() {
    return this.client.getFile(this.id);
  }

  /**
   * @typedef {Object} DownloadOptions
   * @property {number} [timeout] - Time in milliseconds to wait for the next piece of the file, 0 disables the limit. Defaults to 30000.
   * @property {number} [maxSize] - The maximum size of the file in bytes. Not limited by default.
   * @property {AbortSignal} [signal] - An AbortSignal to abort the download.
   */

  /**
   * Reads the file piece by piece from the Telegram server or from the disk of a local Bot API server.
   * @param {DownloadOptions} options - The limits of the download.
   * @returns {AsyncGenerator<Buffer, void, void>}
   */
  async *#read({ timeout = DownloadTimeout, maxSize = Infinity, signal }) {
    const filePath = this.path || (await this.fetch().catch(() => null))?.path;

    if (!filePath) {
      throw new TelegramError(ErrorCodes.FileRetrievalFailed);
    }

    const { rest } = this.client;
    const controller = new AbortController();
    const abort = () => controller.abort();
    let timedOut = false;
    const timer =
      timeout > 0
        ? setTimeout(() => {
            timedOut = true;
            abort();
          }, timeout)
        : null;

    if (signal?.aborted) abort();
    signal?.addEventListener("abort", abort, { once: true });

    try {
      let body;
      if (rest.isLocalFile(filePath)) {
        body = fs.createReadStream(
          filePath,
          /** @type {any} */ ({ signal: controller.signal }),
        );
      } else {
        const response = await fetch(rest.getFileUrl(filePath), {
          agent: rest.options?.agent ?? defaultAgent,
          signal: /** @type {any} */ (controller.signal),
        });
        if (!response.ok) {
          throw new Error(`${response.status} ${response.statusText}`);
        }
        body = response.body;
      }

      let size = 0;
      for await (const chunk of body) {
        timer?.refresh();
        size += chunk.length;
        if (size > maxSize) {
          throw new Error(`the file is larger than ${maxSize} bytes`);
        }
        yield /** @type {Buffer} */ (chunk);
      }
    } catch (err) {
      throw new TelegramError(ErrorCodes.FileDownloadFailed, {
        err: timedOut
          ? `no data received for ${timeout} ms`
          : redactToken(String(err)),
      });
    } finally {
      if (timer) clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      abort();
    }
  }

  /**
   * Downloads the file from the Telegram server.
   * @param {DownloadOptions} [options] - The limits of the download.
   * @returns {Promise<Buffer>} - A promise that resolves with the file data as a Buffer.
   */
  async download(options = {}) {
    const chunks = [];
    for await (const chunk of this.#read(options)) chunks.push(chunk);
    return Buffer.concat(chunks);
  }

  /**
   * @typedef {Object} PromiseOptions
   * @property {BufferEncoding | undefined} [encoding] - The encoding to use.
   * @property {string} [flag] - File system flag.
   * @property {AbortSignal} [signal] - An AbortSignal to abort the operation.
   */

  /**
   * @typedef {Object} StreamOptions
   * @property {BufferEncoding | undefined} [encoding] - The encoding to use.
   * @property {boolean} [autoClose] - Automatically close the stream when the file is finished.
   * @property {boolean} [emitClose] - Emit a 'close' event when the stream is closed.
   * @property {number} [start] - The position to start reading data from the file.
   * @property {number} [highWaterMark] - The maximum number of bytes to store in the internal buffer.
   * @property {boolean} [flush] - Control whether the stream should flush data to disk.
   */

  /**
   * Writes the file to the specified path.
   * The "promise" type writes the file after it is fully downloaded, the "stream" type writes it piece by piece without keeping it in memory.
   * @param {string} path - The path where the file should be written.
   * @param {"promise"|"stream"} writeType - The type of write operation.
   * @param {(PromiseOptions|StreamOptions) & DownloadOptions} [options] - Additional options for downloading and writing the file.
   * @returns {Promise<void>} A promise that resolves when the file has been written.
   */
  async write(path, writeType = "promise", options = {}) {
    if (writeType === "promise") {
      const fileData = await this.download(options);
      await fs.promises.writeFile(path, fileData, options);
      return;
    }

    if (writeType === "stream") {
      const source = Readable.from(this.#read(options));
      await once(source, "readable");
      await pipeline(
        source,
        fs.createWriteStream(path, {
          ...options,
          encoding: options.encoding ?? undefined,
        }),
      );
      return;
    }

    throw new TelegramError(ErrorCodes.FileWriteInvalidType);
  }
}

module.exports = { InputFile };
