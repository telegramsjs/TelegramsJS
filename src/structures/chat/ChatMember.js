// @ts-check
const { Base } = require("../Base");
const { TelegramError } = require("../../errors/TelegramError");
const { ErrorCodes } = require("../../errors/ErrorCodes");
const { UserPermissions } = require("../../util/permission/UserPermissions");
const { isDeepStrictEqual } = require("../../util/Utils");
const {
  ApiPermissionsFlags,
  fromApiFormat,
} = require("../../util/permission/ApiPermissions");

const MemberFlags = Object.keys(ApiPermissionsFlags).filter(
  (flag) => flag !== "isAnonymous" && flag !== "sendMediaMessages",
);

/**
 * @typedef {import("../../types").MethodParameters} MethodParameters
 */

class ChatMember extends Base {
  /**
   * @param {import("../../client/TelegramClient").TelegramClient | import("../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {string | number} chatId - Identifier of the chat
   * @param {import("@telegram.ts/types").ChatMember} data - Data about the contains information about one member of a chat
   */
  constructor(client, chatId, data) {
    super(client);

    /** Identifier of the chat */
    this.chatId = String(chatId);

    /** The member's status in the chat */
    this.status = data.status || null;

    /** @type {any} */
    const permissions = fromApiFormat(data, MemberFlags);

    if ("can_be_edited" in data) {
      permissions.beEdited = Boolean(data.can_be_edited);
    }

    /** Represents the rights of an administrator in a chat */
    this.permissions = new UserPermissions(
      this.status === "creator" ? UserPermissions.Flags : permissions,
    );

    this._patch(data);
  }

  /**
   * @param {import("@telegram.ts/types").ChatMember} data - Data about the contains information about one member of a chat
   * @override
   */
  _patch(data) {
    if ("user" in data) {
      /**
       * Information about the user
       * @type {import("../misc/user/User").User | undefined}
       */
      this.user = this.client.users._add(data.user);
    }

    /**
     * True, if the user's presence in the chat is hidden
     * @type {boolean}
     */
    this.anonymous = Boolean("is_anonymous" in data && data.is_anonymous);

    if ("custom_title" in data) {
      /**
       * Custom title for this user
       * @type {string | undefined}
       */
      this.nickName = data.custom_title;
    }

    if ("tag" in data) {
      /**
       * Custom tag for this member
       * @type {string | undefined}
       */
      this.tag = data.tag;
    }

    if ("is_member" in data) {
      /**
       * True, if the user is a member of the chat at the moment of the request
       * @type {boolean | undefined}
       */
      this.isMember = data.is_member;
    }

    if ("until_date" in data) {
      /**
       * Date when the user's subscription will expire; Unix time
       * @type {number | undefined}
       */
      this.untilUnixTime = data.until_date;
    }

    return data;
  }

  /**
   * Return the member id
   */
  get id() {
    return this.user?.id ?? null;
  }

  /**
   * Date when the user's subscription will expire, in milliseconds
   */
  get untilTimestamp() {
    return this.untilUnixTime ? this.untilUnixTime * 1000 : null;
  }

  /**
   * Date the user's subscription will expire
   * @type {null | Date}
   */
  get untilAt() {
    return this.untilTimestamp ? new Date(this.untilTimestamp) : null;
  }

  /**
   * Fetches this ChatMember
   * @returns {Promise<ChatMember | null>}
   */
  async fetch() {
    if (!this.id) return null;
    return this.client.getChatMember(this.chatId, this.id);
  }

  /**
   * Retrieves the permissions of the current member in a specific chat.
   * @param {ChatMember|string} channel - The identifier of the chat channel.
   * @param {boolean} [checkAdmin] - A flag to check if the member is an admin or creator.
   * @returns {Promise<UserPermissions|null>} The permissions object of the user in the chat or null if not available.
   */
  async permissionsIn(channel, checkAdmin) {
    const chat = this.client.chats.resolve(channel);

    if (!chat || chat.isPrivate() || !this.id) {
      return null;
    }

    return chat.memberPermissions(this.id, checkAdmin);
  }

  /**
   * Use this method to ban a user in a group, a supergroup or a channel. In the case of supergroups and channels, the user will not be able to return to the chat on their own using invite links, etc., unless unbanned first. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights.
   * @param {Omit<MethodParameters["banChatMember"], "userId" | "chatId">} [options={}]
   * @returns {Promise<true>} - Returns True on success.
   */
  ban(options = {}) {
    if (!this.id) {
      throw new TelegramError(ErrorCodes.UserIdNotAvailable);
    }

    return this.client.banChatMember({
      userId: this.id,
      chatId: this.chatId,
      ...options,
    });
  }

  /**
   * Use this method to unban a previously banned user in a supergroup or channel. The user will not return to the group or channel automatically, but will be able to join via link, etc. The bot must be an administrator for this to work. By default, this method guarantees that after the call the user is not a member of the chat, but will be able to join it. So if the user is a member of the chat they will also be removed from the chat. If you don't want this, use the parameter only_if_banned.
   * @param {boolean} [onlyIfBanned] - Do nothing if the user is not banned
   * @returns {Promise<true>} - Returns True on success.
   */
  unban(onlyIfBanned) {
    if (!this.id) {
      throw new TelegramError(ErrorCodes.UserIdNotAvailable);
    }

    return this.client.unbanChatMember({
      userId: this.id,
      chatId: this.chatId,
      ...(onlyIfBanned && { onlyIfBanned }),
    });
  }

  /**
   * Use this method to ban a channel chat in a supergroup or a channel. Until the chat is unbanned, the owner of the banned chat won't be able to send messages on behalf of any of their channels. The bot must be an administrator in the supergroup or channel for this to work and must have the appropriate administrator rights.
   * @param {string | number} senderChatId - Unique identifier of the target sender chat
   * @returns {Promise<true>} - Returns True on success.
   */
  banSenderChat(senderChatId) {
    return this.client.banChatSenderChat(this.chatId, senderChatId);
  }

  /**
   * Use this method to unban a previously banned channel chat in a supergroup or channel. The bot must be an administrator for this to work and must have the appropriate administrator rights.
   * @param {string | number} senderChatId - Unique identifier of the target sender chat
   * @returns {Promise<true>} - Returns True on success.
   */
  unbanSenderChat(senderChatId) {
    return this.client.unbanChatSenderChat(this.chatId, senderChatId);
  }

  /**
   * Use this method to restrict a user in a supergroup. The bot must be an administrator in the supergroup for this to work and must have the appropriate administrator rights. Pass True for all permissions to lift restrictions from a user. Returns True on success.
   * @param {import("../../util/permission/ChatPermissions").ChatPermissionFlags} perms - An object for new user permissions
   * @param {Omit<MethodParameters["restrictChatMember"], "userId" | "chatId" | "permissions">} [options={}] - out parameters
   * @returns {Promise<true>} - Returns True on success.
   */
  restrict(perms, options = {}) {
    if (!this.id) {
      throw new TelegramError(ErrorCodes.UserIdNotAvailable);
    }

    return this.client.restrictChatMember({
      userId: this.id,
      chatId: this.chatId,
      permissions: perms,
      ...options,
    });
  }

  /**
   * Use this method to promote or demote a user in a supergroup or a channel. The bot must be an administrator in the chat for this to work and must have the appropriate administrator rights. Pass False for all boolean parameters to demote a user.
   * @param {import("../../util/permission/UserPermissions").UserPermissionFlags} persm - The administrator rights, pass `false` for all of them to demote the user
   * @param {boolean} [isAnonymous] - Pass True if the administrator's presence in the chat is hidden
   * @returns {Promise<true>} - Returns True on success.
   */
  promote(persm, isAnonymous) {
    if (!this.id) {
      throw new TelegramError(ErrorCodes.UserIdNotAvailable);
    }

    return this.client.promoteChatMember({
      chatId: this.chatId,
      userId: this.id,
      ...(isAnonymous && { isAnonymous }),
      permissions: persm,
    });
  }

  /**
   * Use this method to set a custom title for an administrator in a supergroup promoted by the bot.
   * @param {string} name - New custom title for the administrator; 0-16 characters, emoji are not allowed
   * @returns {Promise<true>} - Returns True on success.
   */
  setNikeName(name) {
    if (!this.id) {
      throw new TelegramError(ErrorCodes.UserIdNotAvailable);
    }

    return this.client.setChatAdministratorCustomTitle({
      chatId: this.chatId,
      userId: this.id,
      customTitle: name,
    });
  }

  /**
   * Use this method to set a custom tag for a member of a supergroup.
   * @param {string} [tag] - New tag for the member; 0-32 characters
   * @returns {Promise<true>} - Returns True on success.
   */
  setTag(tag) {
    if (!this.id) {
      throw new TelegramError(ErrorCodes.UserIdNotAvailable);
    }

    return this.client.setChatMemberTag({
      chatId: this.chatId,
      userId: this.id,
      ...(tag && { tag }),
    });
  }

  /**
   * Fetches the list of boosts the member added to the chat. Requires administrator rights in the chat.
   * @returns {Promise<import("../boost/UserChatBoosts").UserChatBoosts>} - Returns a UserChatBoosts object.
   */
  async fetchBoosts() {
    if (!this.id) {
      throw new TelegramError(ErrorCodes.UserIdNotAvailable);
    }

    return this.client.getUserChatBoosts(this.chatId, this.id);
  }

  /**
   * Removes the member's reaction from a message. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @param {string | number} messageId - Identifier of the target message
   * @returns {Promise<true>} - Returns True on success.
   */
  async deleteReaction(messageId) {
    if (!this.id) {
      throw new TelegramError(ErrorCodes.UserIdNotAvailable);
    }

    return this.client.deleteMessageReaction({
      chatId: this.chatId,
      messageId,
      userId: this.id,
    });
  }

  /**
   * Removes up to 10000 recent reactions of the member in the chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @returns {Promise<true>} - Returns True on success.
   */
  async deleteAllReactions() {
    if (!this.id) {
      throw new TelegramError(ErrorCodes.UserIdNotAvailable);
    }

    return this.client.deleteAllMessageReactions({
      chatId: this.chatId,
      userId: this.id,
    });
  }

  /**
   * Checks if this member is equal to another member.
   * @param {ChatMember} other - The other object to compare with.
   * @returns {boolean} True if both objects are instances of ChatMember and are equal based on key properties, otherwise false.
   */
  equals(other) {
    if (!other || !(other instanceof ChatMember)) return false;

    return (
      this.chatId === other.chatId &&
      this.id === other.id &&
      this.status === other.status &&
      isDeepStrictEqual(this.permissions, other.permissions) &&
      this.user !== undefined &&
      other.user !== undefined &&
      this.user.equals(other.user) &&
      this.anonymous === other.anonymous &&
      this.nickName === other.nickName &&
      this.tag === other.tag &&
      this.isMember === other.isMember &&
      this.untilUnixTime === other.untilUnixTime
    );
  }

  /**
   * Return this member username, otherwise just an empty string
   * @override
   */
  toString() {
    return this.user?.toString() ?? "";
  }
}

module.exports = { ChatMember };
