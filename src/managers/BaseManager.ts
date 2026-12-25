import { Base } from "../structures/Base";
import { Collection } from "@telegram.ts/collection";
import type { BaseClient } from "../client/BaseClient";
import type { TelegramClient } from "../client/TelegramClient";

type Constructable<Entity> = new (...args: any[]) => Entity;

interface ICachedOptions<T> {
  /**
   * Optional maximum cache size, the entries that were not updated for the longest time are removed first. If not set, the cache is unlimited.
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
  /**
   * The ids of the cached entries from the least to the most recently updated ones.
   * The order of the cache itself must not change, otherwise a loop over it would never end.
   */
  #recentIds: Set<string> = new Set();
  #oldestIds: Iterator<string> = this.#recentIds.values();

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
    const existingId = String(id ?? data.id);
    const existing = this.cache.get(existingId);

    if (existing) {
      if (cache) {
        existing._patch(data);
        this.#touch(existingId);
        return existing;
      }
      const clone = existing._clone();
      clone._patch(data);
      return clone;
    }

    const entry = new this.#holds(this.client, data, ...extras);

    if (cache && (!this.cacheFilter || this.cacheFilter(entry))) {
      const entryId = String(id ?? entry.valueOf());
      this.cache.set(entryId, entry);
      this.#touch(entryId);
    }
    return entry;
  }

  /**
   * Marks the entry as the most recently updated one and removes the oldest entries over the limit.
   * The order is kept apart from the cache, so updating entries while iterating the cache does not move them.
   * @param id - The ID of the entry.
   */
  #touch(id: string): void {
    if (this.cacheSize === -1) return;

    if (this.#recentIds.has(id)) {
      this.#recentIds.delete(id);
    }
    this.#recentIds.add(id);

    while (this.#recentIds.size > this.cacheSize) {
      let oldest = this.#oldestIds.next();
      if (oldest.done) {
        this.#oldestIds = this.#recentIds.values();
        oldest = this.#oldestIds.next();
      }
      this.remove(oldest.value);
    }
  }

  /**
   * Removes an entry from the cache.
   * @param id - The ID of the entry to remove.
   * @returns Whether the entry was successfully removed.
   */
  remove(id: string): boolean {
    this.#recentIds.delete(id);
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
    if (typeof idOrInstance === "string" || typeof idOrInstance === "number") {
      return this.cache.get(String(idOrInstance)) || null;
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
    if (typeof idOrInstance === "string" || typeof idOrInstance === "number") {
      return String(idOrInstance);
    }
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
