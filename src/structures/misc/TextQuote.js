// @ts-check
const { MessageEntities } = require("../message/MessageEntities");

class TextQuote {
  /**
   * @param {import("../../client/TelegramClient").TelegramClient | import("../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").TextQuote} data - Data about the contains information about the quoted part of a message that is replied to by the given message
   */
  constructor(client, data) {
    /** Text of the quoted part of a message that is replied to by the given message; may be empty if the quote was chosen from a rich message */
    this.text = data.text;

    if ("entities" in data) {
      /** Special entities that appear in the quote. Currently, only bold, italic, underline, strikethrough, spoiler, custom_emoji, and date_time entities are kept in quotes. */
      this.entities = new MessageEntities(client, data.text, data.entities);
    }

    if ("rich_texts" in data) {
      /**
       * Rich text of the quote if it was chosen from a rich message. May contain only plain text, RichTextBold, RichTextItalic, RichTextUnderline, RichTextStrikethrough, RichTextSpoiler, RichTextSubscript, RichTextSuperscript, RichTextDateTime, RichTextCustomEmoji, RichTextMathematicalExpression, and arrays of them.
       * @type {import("@telegram.ts/types").RichText[] | undefined}
       */
      this.richTexts = data.rich_texts;
    }

    /** Approximate quote position in the original message in UTF-16 code units as specified by the sender. For quotes from rich messages, it is the position in the text formed by joining plain texts of all quotable texts of the message, separated by line feeds. */
    this.position = data.position;

    if ("is_manual" in data) {
      /** True, if the quote was chosen manually by the message sender. Otherwise, the quote was added automatically by the server. */
      this.manual = data.is_manual;
    }
  }
}

module.exports = { TextQuote };
