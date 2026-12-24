// @ts-check
const { Base } = require("../Base");
const { UniqueGift } = require("./UniqueGift");
const { TelegramError } = require("../../errors/TelegramError");
const { ErrorCodes } = require("../../errors/ErrorCodes");

class OwnedGiftUnique extends Base {
  /**
   * @param {import("../../client/TelegramClient").TelegramClient | import("../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").OwnedGiftUnique} data - Data about the unique gift received and owned by a user or a chat.
   * @param {string} [businessConnectionId] - Identifier of the business connection the gift was fetched with
   */
  constructor(client, data, businessConnectionId) {
    super(client);

    if (businessConnectionId) {
      /** Identifier of the business connection the gift was fetched with; needed to manage the gift */
      this.businessConnectionId = businessConnectionId;
    }

    /** Type of the gift, always “unique” */
    this.type = data.type;

    /** Information about the unique gift */
    this.gift = new UniqueGift(client, data.gift);

    if ("owned_gift_id" in data) {
      /** Unique identifier of the gift for the bot; for gifts received on behalf of business accounts only */
      this.ownedGiftId = data.owned_gift_id;
    }

    if ("sender_user" in data) {
      /**
       * Sender of the gift if it is a known user
       * @type {import("../misc/user/User").User}
       */
      this.senderUser = client.users._add(data.sender_user);
    }

    /** Date the gift was sent in Unix time */
    this.senderUnixTime = data.send_date;

    if ("is_saved" in data) {
      /** True, if the gift is displayed on the account's profile page; for gifts received on behalf of business accounts only */
      this.isSaved = data.is_saved;
    }

    if ("can_be_transferred" in data) {
      /** True, if the gift can be transferred to another owner; for gifts received on behalf of business accounts only */
      this.beTransferred = data.can_be_transferred;
    }

    if ("transfer_star_count" in data) {
      /** Number of Telegram Stars that must be paid to transfer the gift; omitted if the bot cannot transfer the gift */
      this.transferStarCount = data.transfer_star_count;
    }

    if ("next_transfer_date" in data) {
      /**
       * Point in time (Unix timestamp) when the gift can be transferred. If it is in the past, then the gift can be transferred now
       * @type {number | undefined}
       */
      this.nextTransferUnixTime = data.next_transfer_date;
    }
  }

  /**
   * Return the timestamp gift can be transferred. If it is in the past, then the gift can be transferred now
   */
  get nextTransferTimestamp() {
    return this.nextTransferUnixTime ? this.nextTransferUnixTime * 1000 : null;
  }

  /**
   * Date the gift can be transferred. If it is in the past, then the gift can be transferred now
   * @type {null | Date}
   */
  get nextTransferAt() {
    return this.nextTransferTimestamp
      ? new Date(this.nextTransferTimestamp)
      : null;
  }

  /**
   * Return the timestamp message was sent, in milliseconds
   */
  get senderTimestamp() {
    return this.senderUnixTime * 1000;
  }

  /**
   * Date the message was sent. It is always a positive number, representing a valid date
   * @type {Date}
   */
  get senderAt() {
    return new Date(this.senderUnixTime);
  }

  /**
   * Transfers the gift to another user. Requires the can_transfer_and_upgrade_gifts business bot right, and the can_transfer_stars right if the transfer is paid.
   * @param {number} newOwnerChatId - Unique identifier of the chat which will own the gift. The chat must be active in the last 24 hours.
   * @param {number} starCount - The amount of Telegram Stars that will be paid for the transfer from the business account balance, see `transferStarCount`
   * @returns {Promise<true>} - Returns True on success.
   */
  async transfer(newOwnerChatId, starCount) {
    if (!this.businessConnectionId || !this.ownedGiftId) {
      throw new TelegramError(ErrorCodes.GiftNotManageable);
    }
    
    return this.client.transferGift({
      businessConnectionId: this.businessConnectionId,
      ownedGiftId: this.ownedGiftId,
      newOwnerChatId,
      starCount,
    });
  }
}

module.exports = { OwnedGiftUnique };
