// @ts-check
const { Base } = require("../Base");
const { TelegramError } = require("../../errors/TelegramError");
const { ErrorCodes } = require("../../errors/ErrorCodes");

class Widget extends Base {
  /**
   * @param {import("../../client/TelegramClient").TelegramClient | import("../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").Widget} data - Data about the HTML widget
   */
  constructor(client, data) {
    super(client);

    if ("id" in data) {
      /** Unique identifier of the shared widget, which can be used to send the widget again using the method sendSharedWidget; omitted if the widget isn't shared */
      this.id = data.id;
    }

    if ("width" in data) {
      /** Width of the widget in logical pixels; omitted if the widget must occupy the whole width of the message bubble */
      this.width = data.width;
    }

    if ("height" in data) {
      /** Height of the widget in logical pixels; omitted if the height of the widget isn't fixed */
      this.height = data.height;
    }

    /** HTML code of the widget */
    this.html = data.html;

    if ("public_data" in data) {
      /** Public data of the widget, which is available wherever the widget is shown. All messages with a shared widget have the same public data. */
      this.publicData = data.public_data;
    }

    if ("chat_data" in data) {
      /** Data of the widget, which is specific to the message */
      this.chatData = data.chat_data;
    }
  }

  /**
   * Checks if the widget is shared
   * @returns {this is this & { id: string }}
   */
  isShared() {
    return Boolean(this.id);
  }

  /**
   * Use this method to edit public data of a shared widget created by the bot. A shared widget can be edited at most once per second.
   * @param {string} publicData - New public data of the widget, 0-1024 bytes; pass an empty string to remove the public data
   * @param {number} [cacheTime] - The maximum amount of time in seconds that the public data of the widget may be cached client-side; 5-3600
   * @returns {Promise<true>} - On success, True is returned.
   */
  editSharedData(publicData, cacheTime) {
    if (!this.id) {
      throw new TelegramError(ErrorCodes.WidgetNotShared);
    }

    return this.client.editSharedWidgetData({
      widgetId: this.id,
      publicData,
      ...(cacheTime !== undefined && { cacheTime }),
    });
  }
}

module.exports = { Widget };
