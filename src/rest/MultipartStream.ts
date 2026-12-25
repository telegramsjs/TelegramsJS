import { PassThrough, Readable, type Stream } from "node:stream";

/**
 * A class representing a multipart stream for composing HTTP multipart requests.
 */
class MultipartStream extends Readable {
  readonly #boundary: string;

  readonly #parts: { headers: string; body: any }[] = [];

  #chunks: AsyncGenerator<string | Buffer> | null = null;

  /**
   * Constructs a new MultipartStream instance with the specified boundary.
   * @param boundary - The boundary string used to separate parts in the multipart stream.
   */
  constructor(boundary: string) {
    super();

    this.#boundary = boundary;
  }

  /**
   * Adds a part to the multipart stream with optional headers and body.
   * @param part - An object representing the part to add to the multipart stream.
   *                May include headers and body.
   */
  addPart(part: { headers?: { [key: string]: string }; body?: any } = {}) {
    let headers = "";

    for (const [key, value] of Object.entries(part.headers ?? {})) {
      headers += `${key}:${value.replace(/[\r\n]+/g, " ")}\r\n`;
    }

    if (MultipartStream.isStream(part.body)) {
      part.body.once("error", (err) => this.destroy(err));
    }

    this.#parts.push({ headers, body: part.body });
  }

  override _read(): void {
    this.#chunks ??= this.#generate();
    this.#chunks.next().then(
      ({ value, done }) => this.push(done ? null : value),
      (err) => this.destroy(err),
    );
  }

  override _destroy(
    err: Error | null,
    callback: (err?: Error | null) => void,
  ): void {
    for (const { body } of this.#parts) {
      if (MultipartStream.isStream(body)) (body as Readable).destroy?.();
    }
    callback(err);
  }

  async *#generate(): AsyncGenerator<string | Buffer> {
    let separator = "";

    for (const { headers, body } of this.#parts) {
      yield `${separator}--${this.#boundary}\r\n${headers}\r\n`;
      separator = "\r\n";

      if (MultipartStream.isStream(body)) {
        const stream =
          Symbol.asyncIterator in body ? body : body.pipe(new PassThrough());

        for await (const chunk of stream as Readable) {
          if (chunk.length > 0) yield chunk;
        }
      } else if (body?.length > 0) {
        yield body;
      }
    }

    yield `\r\n--${this.#boundary}--`;
  }

  /**
   * Checks if the provided object is a stream.
   * @param stream - The object to check.
   * @returns A boolean indicating whether the object is a stream.
   */
  static isStream(stream: any): stream is Stream {
    return (
      stream && typeof stream === "object" && typeof stream?.pipe === "function"
    );
  }
}

export { MultipartStream };
