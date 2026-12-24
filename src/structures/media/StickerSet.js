// @ts-check
const { Base } = require("../Base");
const { Photo } = require("./Photo");
const { Sticker } = require("./Sticker");

/**
 * @typedef {import("../../types").MethodParameters} MethodParameters
 */

class StickerSet extends Base {
  /**
   * @param {import("../../client/TelegramClient").TelegramClient | import("../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").StickerSet} data - Data about the represents a sticker
   */
  constructor(client, data) {
    super(client);

    /** Sticker set name */
    this.name = data.name;

    /** Sticker set title */
    this.title = data.title;

    /** Type of stickers in the set, currently one of “regular”, “mask”, “custom_emoji” */
    this.stickerType = data.sticker_type;

    /** List of all set stickers */
    this.stickers = data.stickers.map(
      (sticker) => new Sticker(client, sticker),
    );

    if ("thumbnail" in data) {
      /** Sticker set thumbnail in the .WEBP, .TGS, or .WEBM format */
      this.thumbnail = new Photo(client, data.thumbnail);
    }
  }

  /**
   * Adds a new sticker to the set. The set must be created by the bot.
   * @param {string | number} userId - User identifier of the sticker set owner
   * @param {MethodParameters["addStickerToSet"]["sticker"]} sticker - Information about the added sticker
   * @returns {Promise<true>} - Returns True on success.
   */
  add(userId, sticker) {
    return this.client.addStickerToSet({ userId, name: this.name, sticker });
  }

  /**
   * Replaces an existing sticker in the set with a new one.
   * @param {string | number} userId - User identifier of the sticker set owner
   * @param {string | Sticker} oldSticker - The replaced sticker or its file identifier
   * @param {MethodParameters["replaceStickerInSet"]["sticker"]} sticker - Information about the added sticker
   * @returns {Promise<true>} - Returns True on success.
   */
  replace(userId, oldSticker, sticker) {
    return this.client.replaceStickerInSet({
      userId,
      name: this.name,
      oldSticker: oldSticker instanceof Sticker ? oldSticker.id : oldSticker,
      sticker,
    });
  }

  /**
   * Sets the title of the set.
   * @param {string} title - Sticker set title, 1-64 characters
   * @returns {Promise<true>} - Returns True on success.
   */
  async setTitle(title) {
    const result = await this.client.setStickerSetTitle(this.name, title);
    this.title = title;
    return result;
  }

  /**
   * Sets the thumbnail of a regular or mask sticker set. Without a thumbnail the first sticker is used.
   * @param {string | number} userId - User identifier of the sticker set owner
   * @param {MethodParameters["setStickerSetThumbnail"]["format"]} format - Format of the thumbnail: “static”, “animated” or “video”
   * @param {MethodParameters["setStickerSetThumbnail"]["thumbnail"]} [thumbnail] - The thumbnail file
   * @returns {Promise<true>} - Returns True on success.
   */
  setThumbnail(userId, format, thumbnail) {
    return this.client.setStickerSetThumbnail({
      userId,
      name: this.name,
      format,
      ...(thumbnail !== undefined && { thumbnail }),
    });
  }

  /**
   * Sets the thumbnail of a custom emoji sticker set. Without an identifier the first sticker is used.
   * @param {string} [customEmojiId] - Custom emoji identifier of a sticker from the set
   * @returns {Promise<true>} - Returns True on success.
   */
  setCustomEmojiThumbnail(customEmojiId) {
    return this.client.setCustomEmojiStickerSetThumbnail(
      this.name,
      customEmojiId,
    );
  }

  /**
   * Deletes the set. The set must be created by the bot.
   * @returns {Promise<true>} - Returns True on success.
   */
  delete() {
    return this.client.deleteStickerSet(this.name);
  }
}

module.exports = { StickerSet };
