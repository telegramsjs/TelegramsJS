// @ts-check
const { Photo } = require("./Photo");
const { InputFile } = require("../misc/InputFile");

class Sticker extends InputFile {
  /**
   * @param {import("../../client/TelegramClient").TelegramClient | import("../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").Sticker} data - Data about the represents a sticker
   */
  constructor(client, data) {
    super(client, data);

    /** Type of the sticker, currently one of “regular”, “mask”, “custom_emoji”. The type of the sticker is independent from its format, which is determined by the fields is_animated and is_video. */
    this.type = data.type;

    /** Sticker width */
    this.width = data.width;

    /** Sticker height */
    this.height = data.height;

    /** True, if the sticker is animated */
    this.animated = data.is_animated;

    /** True, if the sticker is a video sticker */
    this.video = data.is_video;

    if ("thumbnail" in data) {
      /** Sticker thumbnail in the .WEBP or .JPG format */
      this.thumbnail = new Photo(client, data.thumbnail);
    }

    if ("emoji" in data) {
      /** Emoji associated with the sticker */
      this.emoji = data.emoji;
    }

    if ("set_name" in data) {
      /** Name of the sticker set to which the sticker belongs */
      this.setName = data.set_name;
    }

    if ("premium_animation" in data) {
      /** For premium regular stickers, premium animation for the sticker */
      this.animation = new InputFile(client, data.premium_animation);
    }

    if ("mask_position" in data) {
      /** For mask stickers, the position where the mask should be placed */
      this.mask = data.mask_position;
    }

    if ("custom_emoji_id" in data) {
      /** For custom emoji stickers, unique identifier of the custom emoji */
      this.emojiId = data.custom_emoji_id;
    }
  }

  /**
   * Moves the sticker to a specific position in its set. The set must be created by the bot.
   * @param {number} position - New sticker position in the set, zero-based
   * @returns {Promise<true>} - Returns True on success.
   */
  setPosition(position) {
    return this.client.setStickerPositionInSet(this.id, position);
  }

  /**
   * Changes the list of emoji assigned to a regular or custom emoji sticker.
   * @param {string[]} emojiList - A list of 1-20 emoji associated with the sticker
   * @returns {Promise<true>} - Returns True on success.
   */
  async setEmojiList(emojiList) {
    const result = await this.client.setStickerEmojiList(this.id, emojiList);
    this.emoji = emojiList[0];
    return result;
  }

  /**
   * Changes search keywords assigned to a regular or custom emoji sticker. Without keywords they are removed.
   * @param {string[]} [keywords] - A list of 0-20 search keywords for the sticker
   * @returns {Promise<true>} - Returns True on success.
   */
  setKeywords(keywords) {
    return this.client.setStickerKeywords(this.id, keywords);
  }

  /**
   * Changes the mask position of a mask sticker. Without a position it is removed.
   * @param {import("@telegram.ts/types").MaskPosition} [maskPosition] - The position where the mask should be placed on faces
   * @returns {Promise<true>} - Returns True on success.
   */
  setMaskPosition(maskPosition) {
    return this.client.setStickerMaskPosition(this.id, maskPosition);
  }

  /**
   * Deletes the sticker from its set. The set must be created by the bot.
   * @returns {Promise<true>} - Returns True on success.
   */
  delete() {
    return this.client.deleteStickerFromSet(this.id);
  }
}

module.exports = { Sticker };
