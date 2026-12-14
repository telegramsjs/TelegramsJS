import { Base } from "../structures/Base";
import { Collection } from "@telegram.ts/collection";
import type { BaseClient } from "../client/BaseClient";
import type { TelegramClient } from "../client/TelegramClient";

type Constructable<Entity> = new (...args: any[]) => Entity;

interface ICachedOptions<T> {
  /**
   * Optional maximum cache size. If not set, the cache is unlimited.
   */
  cacheSize?: number;
  /**
   * Optional filter function to determine if an item should be cached.
   * Returns `true` to cache the item, `false` otherwise.
   */
  cacheFilter?: (holds: T) => boolean;
}

interface IFetchOptions {
  /**
   * Whether to bypass the cache and fetch directly from the source.
   * Defaults to `false`.
   */
  force?: boolean;
  /**
   * Whether to cache the fetched data. Defaults to `true`.
   */
  cache?: boolean;
  /**
   * Whether to retrieve complete, detailed information.
   * Defaults to `false`.
   */
  fullInfo?: boolean;
}

class BaseManager<T extends Base, ApiObject extends { id: number }> {
  #holds: Constructable<T>;
  #apiClient: TelegramClient | BaseClient;
  cache: Collection<string, T>;
  cacheSize: number;
  cacheFilter?: (holds: T) => boolean;
  #cacheWarningEmitted: boolean = false;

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
    options: ICachedOptions<T>,
  ) {
    this.#holds = holds;

    this.#apiClient = client;

    this.cacheSize = options.cacheSize ?? -1;

    if (options.cacheFilter) {
      this.cacheFilter = options.cacheFilter;
    }

    /** The collection used for caching data objects. */
    this.cache = new Collection<string, T>();

    if (iterable) {
      for (const item of iterable) {
        this._add(item);
      }
    }
  }

  /**
   * The client that instantiated this
   */
  get client(): TelegramClient | BaseClient {
    return this.#apiClient;
  }

  /**
   * Adds or updates an entry in the cache.
   * @param data - The data to be added or updated in the cache.
   * @param options - Additional options.
   * @returns The cached or newly created entry.
   */
  _add(
    data: ApiObject,
    cache: boolean = true,
    { id, extras = [] }: { id?: string; extras?: unknown[] } = {},
  ): T {
    const existing = this.cache.get(String(id ?? data.id));
    if (existing) {
      if (cache) {
        existing._patch(data);
        return existing;
      }
      const clone = existing._clone();
      clone._patch(data);
      return clone;
    }

    const entry = new this.#holds(this.client, data, ...extras);

    if (cache && this.cacheSize !== -1 && this.cache.size >= this.cacheSize) {
      if (this.cacheSize > 0 && !this.#cacheWarningEmitted) {
        this.#cacheWarningEmitted = true;
        process.emitWarning(
          `The cache limit of ${this.constructor.name} (${this.cacheSize}) is reached, new entries are not cached`,
        );
      }
      return entry;
    }

    if (cache) {
      if (this.cacheFilter) {
        if (this.cacheFilter?.(entry)) {
          this.cache.set(String(id ?? entry.valueOf()), entry);
          return entry;
        } else return entry;
      }
      this.cache.set(String(id ?? entry.valueOf()), entry);
    }
    return entry;
  }

  /**
   * Removes an entry from the cache.
   * @param id - The ID of the entry to remove.
   * @returns Whether the entry was successfully removed.
   */
  remove(id: string): boolean {
    return this.cache.delete(id);
  }

  /**
   * Resolves an entry from the cache.
   * @param idOrInstance - The ID or instance to resolve.
   * @returns The resolved entry or null if not found.
   */
  resolve(idOrInstance: any): T | null {
    if (!idOrInstance) return null;
    if (idOrInstance instanceof this.#holds) return idOrInstance;
    if (typeof idOrInstance === "string") {
      return this.cache.get(idOrInstance) || null;
    }
    return null;
  }

  /**
   * Resolves the ID of an entry from the cache.
   * @param idOrInstance - The ID or instance to resolve.
   * @returns The resolved ID or null if not found.
   */
  resolveId(idOrInstance: any): string | null {
    if (!idOrInstance) return null;
    if (idOrInstance instanceof this.#holds) return idOrInstance.valueOf();
    if (typeof idOrInstance === "string") return idOrInstance;
    return null;
  }

  /**
   * Returns a new Iterator object that contains the [key, value] pairs for each element in the collection.
   * @returns An iterator object that can be used to iterate over the key-value pairs of the Collection.
   */
  *[Symbol.iterator](): IterableIterator<[string, T]> {
    yield* this.cache;
  }
}

export {
  BaseManager,
  type Constructable,
  type IFetchOptions,
  type ICachedOptions,
};
