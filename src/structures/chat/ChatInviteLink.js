// @ts-check
const { Base } = require("../Base");
const { TelegramError } = require("../../errors/TelegramError");
const { ErrorCodes } = require("../../errors/ErrorCodes");

/**
 * @typedef {import("../../types").MethodParameters} MethodParameters
 */

class ChatInviteLink extends Base {
  /**
   * @param {import("../../client/TelegramClient").TelegramClient | import("../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").ChatInviteLink} data - Data about the represents an invite link for a chat
   * @param {string | number} [chatId] - Identifier of the chat the link belongs to
   */
  constructor(client, data, chatId) {
    super(client);

    if (chatId !== undefined) {
      /** Identifier of the chat the link belongs to; needed to edit or revoke the link */
      this.chatId = String(chatId);
    }

    /**
     * The invite link. If the link was created by another chat administrator, then the second part of the link will be replaced with "...".
     * @type {string}
     */
    this.link = data.invite_link;

    /**
     * Creator of the link
     * @type {import("../misc/user/User").User}
     */
    this.creator = this.client.users._add(data.creator);

    /**
     * True, if users joining the chat via the link need to be approved by chat administrators
     * @type {boolean}
     */
    this.createsRequest = data.creates_join_request;

    /**
     * True, if the link is primary
     * @type {boolean}
     */
    this.primary = data.is_primary;

    /**
     * True, if the link is revoked
     * @type {boolean}
     */
    this.revoked = data.is_revoked;

    if ("name" in data) {
      /**
       * Invite link name
       * @type {string | undefined}
       */
      this.name = data.name;
    }

    if ("expire_date" in data) {
      /**
       * Point in time (Unix timestamp) when the link will expire or has been expired
       * @type {number | undefined}
       */
      this.expiredUnixTime = data.expire_date;
    }

    if ("member_limit" in data) {
      /**
       * The maximum number of users that can be members of the chat simultaneously after joining the chat via this invite link; 1-99999
       * @type {number | undefined}
       */
      this.limit = data.member_limit;
    }

    if ("pending_join_request_count" in data) {
      /**
       * Number of pending join requests created using this link
       * @type {number | undefined}
       */
      this.requestsCount = data.pending_join_request_count;
    }

    if ("subscription_period" in data) {
      /**
       * The number of seconds the subscription will be active for before the next payment
       * @type {number | undefined}
       */
      this.subscriptionPeriod = data.subscription_period;
    }

    if ("subscription_price" in data) {
      /**
       * The amount of Telegram Stars a user must pay initially and after each subsequent subscription period to be a member of the chat using the link
       * @type {number | undefined}
       */
      this.subscriptionPrice = data.subscription_price;
    }
  }

  /**
   * Return the timestamp link will expire or has been expired, in milliseconds
   */
  get expiredTimestamp() {
    return this.expiredUnixTime ? this.expiredUnixTime * 1000 : null;
  }

  /**
   * Point in time when the link will expire or has been expired
   * @type {null | Date}
   */
  get expiredAt() {
    return this.expiredTimestamp ? new Date(this.expiredTimestamp) : null;
  }

  /**
   * Edits the link. It must be a non-primary link created by the bot.
   * @param {Omit<MethodParameters["editChatInviteLink"], "chatId" | "inviteLink">} options - out parameters.
   * @returns {Promise<ChatInviteLink>} - Returns the edited invite link.
   */
  async edit(options) {
    return this.client.editChatInviteLink({
      ...options,
      chatId: this.#chatId(),
      inviteLink: this.link,
    });
  }

  /**
   * Edits the subscription link. It must be created by the bot.
   * @param {string} [name] - Invite link name; 0-32 characters
   * @returns {Promise<ChatInviteLink>} - Returns the edited invite link.
   */
  async editSubscription(name) {
    return this.client.editChatSubscriptionInviteLink({
      chatId: this.#chatId(),
      inviteLink: this.link,
      ...(name !== undefined && { name }),
    });
  }

  /**
   * Revokes the link. If the primary link is revoked, a new link is generated.
   * @returns {Promise<ChatInviteLink>} - Returns the revoked invite link.
   */
  async revoke() {
    return this.client.revokeChatInviteLink(this.link, this.#chatId());
  }

  /**
   * @returns {string}
   */
  #chatId() {
    if (!this.chatId) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }
    
    return this.chatId;
  }
}

module.exports = { ChatInviteLink };
