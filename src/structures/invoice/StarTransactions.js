// @ts-check
const { StarTransaction } = require("./StarTransaction");
const { Collection } = require("@telegram.ts/collection");

class StarTransactions {
  /**
   * @param {import("../../client/TelegramClient").TelegramClient | import("../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").StarTransactions} data - Data about the contains a list of Telegram Star transactions
   */
  constructor(client, data) {
    /**
     * The list of transactions by their id. A refund has the id of the original transaction, so if both are in the list, the key of the refund is `${id}:refund`
     * @type {Collection<string, StarTransaction>}
     */
    this.transactions = new Collection();

    for (const transaction of data.transactions) {
      const { id } = transaction;
      this.transactions.set(
        this.transactions.has(id) ? `${id}:refund` : id,
        new StarTransaction(client, transaction),
      );
    }
  }

  /**
   * Makes the class iterable, returning each `StarTransaction` object.
   * @returns {IterableIterator<StarTransaction>}
   */
  *[Symbol.iterator]() {
    yield* this.transactions.values();
  }
}

module.exports = { StarTransactions };
