// @ts-check
const { Base } = require("./Base");
const { TonWalletCard } = require("./misc/TonWalletCard");
const { TelegramError } = require("../errors/TelegramError");
const { ErrorCodes } = require("../errors/ErrorCodes");

/**
 * @typedef {Object} WidgetQueryWallet
 * @property {string} address - Address of the wallet
 * @property {string} amount - Balance of the wallet, in the smallest units of the cryptocurrency, as a decimal number
 * @property {string} [publicKey] - Hex-encoded public key of the wallet; omitted if unknown
 * @property {string} [stateInit] - Base64-encoded serialized StateInit of the wallet contract; omitted if and only if publicKey is omitted
 */

/**
 * @typedef {{ type: "data"; walletCard?: import("./misc/TonWalletCard").TonWalletCard } | { type: "sign_data"; wallet: WidgetQueryWallet; signData: string } | { type: "sent_transaction"; wallet: WidgetQueryWallet; msgHash: string }} WidgetQueryType
 */

/**
 * @param {import("@telegram.ts/types").WidgetQueryWallet} wallet - The TON wallet of the user
 * @returns {WidgetQueryWallet}
 */
function resolveWidgetQueryWallet(wallet) {
  return {
    address: wallet.address,
    amount: wallet.amount,
    ...(wallet.public_key !== undefined && { publicKey: wallet.public_key }),
    ...(wallet.state_init !== undefined && { stateInit: wallet.state_init }),
  };
}

/**
 * @param {import("../client/TelegramClient").TelegramClient | import("../client/BaseClient").BaseClient} client - The client that instantiated this
 * @param {import("@telegram.ts/types").WidgetQueryType} type - The type of a query from a widget
 * @returns {WidgetQueryType}
 */
function resolveWidgetQueryType(client, type) {
  switch (type.type) {
    case "sign_data":
      return {
        type: "sign_data",
        wallet: resolveWidgetQueryWallet(type.wallet),
        signData: type.sign_data,
      };
    case "sent_transaction":
      return {
        type: "sent_transaction",
        wallet: resolveWidgetQueryWallet(type.wallet),
        msgHash: type.msg_hash,
      };
    default:
      return {
        type: "data",
        ...(type.wallet_card && {
          walletCard: new TonWalletCard(client, type.wallet_card),
        }),
      };
  }
}

class SharedWidgetQuery extends Base {
  /**
   * @param {import("../client/TelegramClient").TelegramClient | import("../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").SharedWidgetQuery | import("@telegram.ts/types").WidgetQuery} data - Data about the incoming query from a widget
   */
  constructor(client, data) {
    super(client);

    /** Unique identifier for this query */
    this.id = data.id;

    /**
     * Sender
     * @type {import("./misc/user/User").User}
     */
    this.author = this.client.users._add(data.from);

    /**
     * Type of the query
     * @type {WidgetQueryType}
     */
    this.type = resolveWidgetQueryType(client, data.type);

    /** Data of the query, 1-64 bytes */
    this.data = data.data;

    if ("widget_id" in data && data.widget_id !== undefined) {
      /**
       * Unique identifier of the shared widget, which sent the query
       * @type {string | undefined}
       */
      this.widgetId = data.widget_id;
    }
  }

  /**
   * Use this method to send an answer to a query from a widget. The query must be answered within 15 seconds. The answer is received only by the widget that sent the query and doesn't change data of the widget.
   * @param {string} [data] - Data to be returned to the widget, 0-1024 bytes
   * @returns {Promise<true>} - On success, True is returned.
   */
  answer(data) {
    return this.client.answerWidgetQuery(this.id, data);
  }

  /**
   * Use this method to edit public data of the shared widget, which sent the query. A shared widget can be edited at most once per second.
   * @param {string} publicData - New public data of the widget, 0-1024 bytes; pass an empty string to remove the public data
   * @param {number} [cacheTime] - The maximum amount of time in seconds that the public data of the widget may be cached client-side; 5-3600
   * @returns {Promise<true>} - On success, True is returned.
   */
  editSharedData(publicData, cacheTime) {
    if (!this.widgetId) {
      throw new TelegramError(ErrorCodes.WidgetNotShared);
    }

    return this.client.editSharedWidgetData({
      widgetId: this.widgetId,
      publicData,
      ...(cacheTime !== undefined && { cacheTime }),
    });
  }
}

class WidgetQuery extends SharedWidgetQuery {
  /**
   * @param {import("../client/TelegramClient").TelegramClient | import("../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").WidgetQuery} data - Data about the incoming query from a widget in a message sent by the bot or via the bot
   */
  constructor(client, data) {
    super(client, data);

    if ("chat" in data && data.chat) {
      /**
       * Chat with the message containing the widget; omitted if the widget is in an inline message
       * @type {import("./chat/Chat").Chat | undefined}
       */
      this.chat = this.client.chats._add(data.chat);
    }

    if ("message_id" in data) {
      /** Identifier of the message containing the widget; omitted if the widget is in an inline message */
      this.messageId = data.message_id;
    }

    if ("inline_message_id" in data) {
      /** Identifier of the inline message containing the widget */
      this.inlineMessageId = data.inline_message_id;
    }

    /** Global identifier, uniquely corresponding to the chat to which the message with the widget was sent */
    this.chatInstance = data.chat_instance;

    if ("chat_type" in data) {
      /** For widgets in inline messages, type of the chat to which the message was sent. Can be either “sender” for a private chat with the inline query sender, “private”, “group”, “supergroup”, or “channel”. */
      this.chatType = data.chat_type;
    }
  }

  /**
   * Use this method to edit data of the widget, which sent the query. Public data of a shared widget can be changed at most once per second.
   * @param {{ publicData?: string; chatData?: string }} data - New public data and/or new data of the widget, which is specific to the message; pass an empty string to remove the data. If omitted, then the data isn't changed.
   * @returns {Promise<true>} - On success, True is returned.
   */
  editData({ publicData, chatData }) {
    return this.client.editMessageWidgetData({
      ...(this.inlineMessageId
        ? { inlineMessageId: this.inlineMessageId }
        : {
            ...(this.chat && { chatId: this.chat.id }),
            ...(this.messageId !== undefined && { messageId: this.messageId }),
          }),
      ...(publicData !== undefined && { publicData }),
      ...(chatData !== undefined && { chatData }),
    });
  }
}

module.exports = { WidgetQuery, SharedWidgetQuery, resolveWidgetQueryType };
