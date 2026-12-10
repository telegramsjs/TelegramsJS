// @ts-check
const { Base } = require("../Base");
const { UniqueGift } = require("../gift/UniqueGift");

/**
 * @typedef {Object} AreaPosition
 * @property {number} xPercentage - The abscissa of the area's center, as a percentage of the media or the card width
 * @property {number} yPercentage - The ordinate of the area's center, as a percentage of the media or the card height
 * @property {number} widthPercentage - The width of the area's rectangle, as a percentage of the media or the card width
 * @property {number} heightPercentage - The height of the area's rectangle, as a percentage of the media or the card height
 * @property {number} rotationAngle - The clockwise rotation angle of the rectangle, in degrees; 0-360
 * @property {number} cornerRadiusPercentage - The radius of the rectangle corner rounding, as a percentage of the media or the card width
 */

/**
 * @typedef {Object} TonNftAttribute
 * @property {string} traitType - Trait type of the attribute
 * @property {string} value - Value of the attribute
 */

/**
 * @typedef {Object} TonNft
 * @property {string} address - Address of the NFT
 * @property {string} [collectionAddress] - Address of the collection to which the NFT belongs; omitted if unknown
 * @property {string} index - Index of the NFT among all NFTs from the collection as a decimal number
 * @property {string} name - Name of the NFT
 * @property {string} description - Description of the NFT
 * @property {TonNftAttribute[]} [attributes] - Attributes of the NFT
 * @property {UniqueGift} [gift] - The unique gift corresponding to the NFT
 */

/**
 * @typedef {Object} TonWalletCardSticker
 * @property {AreaPosition} position - Position of the sticker on the card
 * @property {TonNft} nft - The NFT shown as the sticker
 */

class TonWalletCard extends Base {
  /**
   * @param {import("../../client/TelegramClient").TelegramClient | import("../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").TonWalletCard} data - Data about the TON wallet card, which is shown on the profile page of a user to everyone
   */
  constructor(client, data) {
    super(client);

    /** Address of the wallet */
    this.address = data.address;

    /** Balance of the wallet, in the smallest units of the cryptocurrency, as a decimal number */
    this.amount = data.amount;

    /**
     * Stickers placed on the card
     * @type {TonWalletCardSticker[]}
     */
    this.stickers = data.stickers.map(({ position, nft }) => ({
      position: {
        xPercentage: position.x_percentage,
        yPercentage: position.y_percentage,
        widthPercentage: position.width_percentage,
        heightPercentage: position.height_percentage,
        rotationAngle: position.rotation_angle,
        cornerRadiusPercentage: position.corner_radius_percentage,
      },
      nft: {
        address: nft.address,
        ...(nft.collection_address !== undefined && {
          collectionAddress: nft.collection_address,
        }),
        index: nft.index,
        name: nft.name,
        description: nft.description,
        ...(nft.attributes && {
          attributes: nft.attributes.map((attribute) => ({
            traitType: attribute.trait_type,
            value: attribute.value,
          })),
        }),
        ...(nft.gift && { gift: new UniqueGift(client, nft.gift) }),
      },
    }));

    if ("background_nft_address" in data) {
      /** Address of the NFT of one of the stickers, whose colors must be used for the card background; omitted if the default background must be used */
      this.backgroundNftAddress = data.background_nft_address;
    }
  }
}

module.exports = { TonWalletCard };
