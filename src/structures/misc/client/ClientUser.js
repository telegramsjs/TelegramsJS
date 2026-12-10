// @ts-check
const { User } = require("../user/User");
const {
  ClientCapabilities,
} = require("../../../util/permission/ClientCapabilities");

/**
 * @typedef {import("../../../client/interfaces/Language").LanguageCode} LanguageCode
 * @typedef {import("../../../types").MethodParameters} MethodParameters
 */

class ClientUser extends User {
  /**
   * @param {import("../../../client/TelegramClient").TelegramClient | import("../../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").BotFullInfo} data - Full information about the bot itself that was returned by `getMe`
   */
  constructor(client, data) {
    super(client, data);

    /** Indicates if this user is a bot */
    this.isBot = true;

    if ("username" in data) {
      /** Bot's username */
      this.username = data.username;
    }

    if ("active_usernames" in data) {
      /** If non-empty, the list of all active usernames of the bot */
      this.activeUsernames = data.active_usernames;
    }

    if ("inline_query_placeholder" in data) {
      /** Placeholder for inline queries, which is shown in the input field after the bot's username; omitted if the default placeholder is used */
      this.inlineQueryPlaceholder = data.inline_query_placeholder;
    }

    /** Represents a set of bot capabilities and provides methods to manage them. */
    this.capabilities = new ClientCapabilities({
      joinGroups: Boolean(data.can_join_groups),
      readAllMessages: Boolean(data.can_read_all_group_messages),
      guestQueries: Boolean(data.supports_guest_queries),
      inlineQueries: Boolean(data.supports_inline_queries),
      connectBusiness: Boolean(data.can_connect_to_business),
      mainWebApp: Boolean(data.has_main_web_app),
      topicsEnabled: Boolean(data.has_topics_enabled),
      userTopicCreation: Boolean(data.allows_users_to_create_topics),
      manageBots: Boolean(data.can_manage_bots),
      joinRequestQueries: Boolean(data.supports_join_request_queries),
      inlineQueryLocation: Boolean(data.needs_inline_query_location),
      topicSidebar: Boolean(data.has_topic_sidebar),
    });

    this._patch(data);
  }

  /**
   * The authentication token for the Telegram bot
   * @type {string}
   */
  get token() {
    return this.client.authToken;
  }

  /**
   * Fetch about the client/bot
   * @param {Omit<import("../../../managers/BaseManager").IFetchOptions, "cache">} [options] - options for fetch client/bot
   * @returns {Promise<ClientUser | import("../../chat/ChatFullInfo").ChatFullInfo>}
   * @override
   */
  fetch({ force = true, fullInfo = false } = {}) {
    if (fullInfo) {
      return this.client.users.fetch(this.id, { force, fullInfo });
    }
    return this.client.fetchApplication();
  }

  /**
   * @typedef {Object} StarTransactions
   * @property {number} [limit] - The maximum number of transactions to be retrieved. Values between 1-100 are accepted. Defaults to 100.
   * @property {number} [offset] - Number of transactions to skip in the response.
   */

  /**
   * Returns the bot's Telegram Star transactions in chronological order.
   * @param {StarTransactions} [options] - out parameters.
   * @returns {Promise<import("../../invoice/StarTransactions").StarTransactions>} - On success, returns a StarTransactions object.
   */
  fetchStarTransactions({ limit, offset } = {}) {
    return this.client.getStarTransactions(offset, limit);
  }

  /**
   * Returns the list of gifts that can be sent by the bot to users and channel chats. Requires no parameters.
   * @returns {Promise<import("../../gift/Gifts").Gifts>} - Returns a Gifts object.
   */
  fetchGifts() {
    return this.client.getAvailableGifts();
  }

  /**
   * @typedef {Object} SetMyCommands
   * @property {import("../../../client/interfaces/Bot").BotCommandScope} [scope] - Describes the scope for which the commands apply. Defaults to BotCommandScopeDefault.
   * @property {LanguageCode} [languageCode] - Two-letter ISO 639-1 language code. If not specified, commands will apply to users without a dedicated language.
   */

  /**
   * Use this method to change the list of the bot's commands. See https://core.telegram.org/bots/features#commands for more details about bot commands.
   * @param {readonly import("../../../client/interfaces/Bot").BotCommand[]} commands - A list of bot commands to set. Maximum of 100 commands.
   * @param {SetMyCommands} [options] - Options for setting commands, including scope and language code.
   * @returns {Promise<true>} - Returns true on success.
   */
  setCommands(commands, { scope, languageCode } = {}) {
    return this.client.setMyCommands({
      commands,
      ...(scope && { scope }),
      ...(languageCode && { languageCode }),
    });
  }

  /**
   * Use this method to get the current list of the bot's commands for the given scope and user language.
   * @param {import("../../../client/interfaces/Bot").BotCommandScope} [score] - An object, describing scope of users for which the commands are relevant. Defaults to BotCommandScopeDefault
   * @param {LanguageCode} [language] - A two-letter ISO 639-1 language code or an empty string
   * @returns {Promise<import("../../../client/interfaces/Bot").BotCommand[]>} - Returns an Array of BotCommand objects. If commands aren't set, an empty list is returned.
   */
  fetchCommands(score, language) {
    return this.client.getMyCommands(score, language);
  }

  /**
   * Use this method to delete the list of the bot's commands for the given scope and user language. After deletion, higher level commands will be shown to affected users.
   * @param {import("../../../client/interfaces/Bot").BotCommandScope} [score] - An object, describing scope of users for which the commands are relevant. Defaults to BotCommandScopeDefault
   * @param {LanguageCode} [language] - A two-letter ISO 639-1 language code. If empty, commands will be applied to all users from the given scope, for whose language there are no dedicated commands
   * @returns {Promise<true>} - Returns True on success.
   */
  deleteCommands(score, language) {
    return this.client.deleteMyCommands(score, language);
  }

  /**
   * Use this method to change the bot's name.
   * @param {string} [name] - New bot name; 0-64 characters. Pass an empty string to remove the dedicated name for the given language
   * @param {LanguageCode} [language] - A two-letter ISO 639-1 language code. If empty, the name will be shown to all users for whose language there is no dedicated name
   * @returns {Promise<true>} - Returns True on success.
   */
  setName(name, language) {
    return this.client.setMyName(name, language);
  }

  /**
   * Use this method to change settings of the bot. Settings that aren't specified remain unchanged.
   * @param {MethodParameters["setMySettings"]} settings - New settings of the bot
   * @returns {Promise<true>} - Returns True on success.
   */
  setSettings(settings) {
    return this.client.setMySettings(settings);
  }

  /**
   * Use this method to get the current bot name for the given user language.
   * @param {LanguageCode} [language] - A two-letter ISO 639-1 language code or an empty string
   * @returns {Promise<string>} - Returns bot name on success
   */
  fetchName(language) {
    return this.client.getMyName(language);
  }

  /**
   * Use this method to change the bot's description, which is shown in the chat with the bot if the chat is empty.
   * @param {string} [description] - New bot description; 0-512 characters. Pass an empty string to remove the dedicated description for the given language
   * @param {LanguageCode} [language] - A two-letter ISO 639-1 language code. If empty, the description will be applied to all users for whose language there is no dedicated description
   * @returns {Promise<true>} - Returns True on success.
   */
  setDescription(description, language) {
    return this.client.setMyDescription(description, language);
  }

  /**
   * Use this method to get the current bot description for the given user language.
   * @param {LanguageCode} [language] - A two-letter ISO 639-1 language code or an empty string
   * @returns {Promise<string>} - Returns bot description on success.
   */
  fetchDescription(language) {
    return this.client.getMyDescription(language);
  }

  /**
   * Use this method to change the bot's short description, which is shown on the bot's profile page and is sent together with the link when users share the bot.
   * @param {string} [description] - New short description for the bot; 0-120 characters. Pass an empty string to remove the dedicated short description for the given language
   * @param {LanguageCode} [language] - A two-letter ISO 639-1 language code. If empty, the short description will be applied to all users for whose language there is no dedicated short description
   * @returns {Promise<true>} - Returns True on success.
   */
  setShortDescription(description, language) {
    return this.client.setMyShortDescription(description, language);
  }

  /**
   * Use this method to get the current bot short description for the given user language.
   * @param {LanguageCode} [language] - A two-letter ISO 639-1 language code or an empty string
   * @returns {Promise<string>} - Returns bot short description on success
   */
  fetchShortDescription(language) {
    return this.client.getMyShortDescription(language);
  }

  /**
   * Changes the profile photo of the bot.
   * @param {import("../../../client/interfaces/Methods").InputProfilePhoto} photo - The new profile photo to set.
   * @returns {Promise<true>} - Returns True on success.
   **/
  setProfilePhoto(photo) {
    return this.client.setMyProfilePhoto(photo);
  }

  /**
   * Removes the profile photo of the bot.
   * @returns {Promise<true>} - Returns True on success.
   **/
  removeProfilePhoto() {
    return this.client.removeMyProfilePhoto();
  }

  /**
   * Use this method to change the bot's menu button in a private chat, or the default menu button.
   * @param {number} [chatId] - Unique identifier for the target private chat. If not specified, default bot's menu button will be changed
   * @param {import("../../../client/interfaces/Bot").MenuButton} [menu] - An object for the bot's new menu button. Defaults to MenuButtonDefault
   * @returns {Promise<true>} - Returns True on success.
   */
  setMenuButton(chatId, menu) {
    return this.client.setChatMenuButton(chatId, menu);
  }

  /**
   * Use this method to get the current value of the bot's menu button in a private chat, or the default menu button.
   * @param {number} [chatId] - Unique identifier for the target private chat. If not specified, default bot's menu button will be returned
   * @returns {Promise<import("../MenuButton").MenuButton>} - Returns MenuButton on success.
   */
  fetchMenuButton(chatId) {
    return this.client.getChatMenuButton(chatId);
  }

  /**
   * Use this method to change the default administrator rights requested by the bot when it's added as an administrator to groups or channels. These rights will be suggested to users, but they are free to modify the list before adding the bot.
   * @param {import("../../../util/permission/ChatPermissions").ChatPermissionFlags} [rights] - An object describing new default administrator rights. If not specified, the default administrator rights will be cleared
   * @param {boolean} [forChannels] - Pass True to change the default administrator rights of the bot in channels. Otherwise, the default administrator rights of the bot for groups and supergroups will be changed
   * @returns {Promise<true>} - Returns True on success.
   */
  setAdministratorRights(rights, forChannels) {
    return this.client.setMyDefaultAdministratorRights(rights, forChannels);
  }

  /**
   * Use this method to get the current default administrator rights of the bot.
   * @param {boolean} [forChannels] - Pass True to get default administrator rights of the bot in channels. Otherwise, default administrator rights of the bot for groups and supergroups will be returned.
   * @returns {Promise<import("../../chat/ChatAdministratorRights").ChatAdministratorRights>} - Returns ChatAdministratorRights on success.
   */
  fetchAdministratorRigths(forChannels) {
    return this.client.getMyDefaultAdministratorRights(forChannels);
  }

  /**
   * A method to get the current Telegram Stars balance of the bot. Requires no parameters.
   * @returns {Promise<import("../StarAmount").StarAmount>} - On success, returns a StarAmount object.
   */
  fetchStarBalance() {
    return this.client.getMyStarBalance();
  }

  /**
   * Checks if this ClientUser is equal to another ClientUser.
   * @param {ClientUser} other - The other object to compare with.
   * @returns {boolean} True if both objects are instances of ClientUser and are equal based on key properties, otherwise false.
   * @override
   */
  equals(other) {
    if (!other || !(other instanceof ClientUser)) return false;

    if (!super.equals(other)) return false;

    return this.capabilities.equals(other.capabilities);
  }
}

module.exports = { ClientUser };
