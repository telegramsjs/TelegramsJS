// @ts-check
const { Base } = require("../Base");
const { UsersShared } = require("../misc/user/UsersShared");
const { ChatShared } = require("../misc/ChatShared");
const { ChatMember } = require("../chat/ChatMember");
const { Checklist } = require("../checklist/Checklist");
const { Story } = require("../story/Story");
const {
  VideoChatParticipantsInvited,
} = require("../chat/VideoChatParticipantsInvited");
const { Game } = require("../game/Game");
const { Animation } = require("../media/Animation");
const { Audio } = require("../media/Audio");
const { Contact } = require("../media/Contact");
const { Dice } = require("../media/Dice");
const { Document } = require("../media/Document");
const { Photo } = require("../media/Photo");
const { Poll } = require("../media/poll/Poll");
const { Sticker } = require("../media/Sticker");
const { Video } = require("../media/video/Video");
const { VideoNote } = require("../media/video/VideoNote");
const { Voice } = require("../media/Voice");
const { Widget } = require("../media/Widget");
const { PaidMediaInfo } = require("../media/paid/PaidMediaInfo");
const { LivePhoto } = require("../media/LivePhoto");
const { Invoice } = require("../invoice/Invoice");
const { SuccessfulPayment } = require("../invoice/SuccessfulPayment");
const { Location } = require("../misc/Location");
const { Venue } = require("../misc/Venue");
const { LinkPreviewOptions } = require("../misc/LinkPreviewOptions");
const { RefundedPayment } = require("../invoice/RefundedPayment");
const { MessageOrigin } = require("../message/MessageOrigin");
const { MessageEntities } = require("../message/MessageEntities");
const { RichMessage } = require("../message/RichMessage");
const { ExternalReplyInfo } = require("../misc/ExternalReplyInfo");
const { ChatBackground } = require("../chat/ChatBackground");
const { Giveaway } = require("../giveaway/Giveaway");
const { GiveawayWinners } = require("../giveaway/GiveawayWinners");
const { GiveawayCompleted } = require("../giveaway/GiveawayCompleted");
const { VideoChatScheduled } = require("../chat/VideoChatScheduled");
const { Forum } = require("../forum/Forum");
const { ForumTopic } = require("../forum/ForumTopic");
const { TextQuote } = require("../misc/TextQuote");
const { PassportData } = require("../passport/PassportData");
const { MessageCollector } = require("../../util/collector/MessageCollector");
const { ReactionCollector } = require("../../util/collector/ReactionCollector");
const {
  InlineKeyboardCollector,
} = require("../../util/collector/InlineKeyboardCollector");
const {
  CollectorEvents,
  ReactionCollectorEvents,
} = require("../../util/Constants");
const { ReactionType } = require("../misc/ReactionType");
const { GiftInfo } = require("../gift/GiftInfo");
const { UniqueGiftInfo } = require("../gift/UniqueGiftInfo");
const { TelegramError } = require("../../errors/TelegramError");
const { ErrorCodes } = require("../../errors/ErrorCodes");
const { Collection } = require("@telegram.ts/collection");

/**
 * @typedef {import("../../types").MethodParameters} MethodParameters
 */

class Message extends Base {
  /**
   * @param {import("../../client/TelegramClient").TelegramClient | import("../../client/BaseClient").BaseClient} client - The client that instantiated this
   * @param {import("@telegram.ts/types").Message} data - Data about the message
   */
  constructor(client, data) {
    super(client);

    /** Unique message identifier inside this chat; 0 for ephemeral messages. In specific instances (e.g., a message containing a video sent to a big chat), the server might automatically schedule a message instead of sending it immediately. In such cases, this field will be 0 and the relevant message will be unusable until it is actually sent. */
    this.id = String(data.message_id);

    this._patch(data);

    /**
     * Date the message was sent in Unix time. It is always a positive number, representing a valid date
     * @type {number}
     */
    this.createdUnixTime = data.date;

    if ("edit_date" in data) {
      /**
       * Date the message was last edited in Unix time
       * @type {number | undefined}
       */
      this.editedUnixTime = data.edit_date;
    }
  }

  /**
   * @param {import("@telegram.ts/types").Message} data - Data about the message
   * @override
   */
  _patch(data) {
    if ("message_thread_id" in data) {
      /**
       * Unique identifier of a message thread or forum topic to which the message belongs; for supergroups and private chats only
       * @type {string | undefined}
       */
      this.threadId = String(data.message_thread_id);
    }

    if ("from" in data) {
      /**
       * Sender of the message; may be empty for messages sent to channels. For backward compatibility, if the message was sent on behalf of a chat, the field contains a fake sender user in non-channel chats
       * @type {import("../misc/user/User").User | undefined}
       */
      this.author = this.client.users._add(data.from);
    }

    if ("is_topic_message" in data) {
      /**
       * True, if the message is sent to a topic in a forum supergroup or a private chat with the bot
       * @type {boolean | undefined}
       */
      this.inTopic = data.is_topic_message;
    }

    if ("direct_messages_topic" in data) {
      /**
       * @typedef {Object} DirectMessagesTopic
       * @property {number} id - Unique identifier of the topic.
       * @property {import("../misc/user/User").User} user - Information about the user that created the topic. Currently, it is always present.
       */

      /**
       * Information about the direct messages chat topic that contains the message.
       * @type {DirectMessagesTopic | undefined}
       */
      this.directMessagesTopic = {
        id: data.direct_messages_topic.topic_id,
        user: this.client.users._add(data.direct_messages_topic.user),
      };
    }

    if ("chat" in data) {
      /**
       * Sender of the message when sent on behalf of a chat. For example, the supergroup itself for messages sent by its anonymous administrators or a linked channel for messages automatically forwarded to the channel's discussion group. For backward compatibility, if the message was sent on behalf of a chat, the field *from* contains a fake sender user in non-channel chats.
       * @type {import("../chat/Chat").Chat | undefined}
       */
      this.chat = this.client.chats._add({
        ...data.chat,
        ...(data.chat.type !== "private" && {
          threadId: this.threadId,
          inTopic: this.inTopic,
        }),
      });

      if (this.inTopic && this.threadId) {
        /**
         * If the message is sent to a forum topic
         * @type {Forum | undefined}
         */
        this.forum = new Forum(this.client, this.threadId, this.chat.id);
      }

      if (!this.chat.isPrivate() && data.from) {
        /**
         * Member that were added to the message group or supergroup and information about them
         * @type {ChatMember | undefined}
         */
        this.member = new ChatMember(this.client, this.chat.id, {
          user: data.from,
          status: "member",
          ...(data.sender_tag && { tag: data.sender_tag }),
        });
      }
    }

    if ("receiver_user" in data) {
      /** For ephemeral messages, the user who received the message */
      this.receiverUser = this.client.users._add(data.receiver_user);
    }

    if ("ephemeral_message_id" in data) {
      /** For ephemeral messages, identifier of the ephemeral message inside this chat. The identifier may be reused for another ephemeral message after the message is deleted or expires. */
      this.ephemeralMessageId = data.ephemeral_message_id;
    }

    if ("text" in data) {
      /**
       * For text messages, the actual UTF-8 text of the message
       * @type {string | undefined}
       */
      this.content = data.text;
    }

    if ("caption" in data) {
      /**
       * Caption for the animation, audio, document, live photo, paid media, photo, video, voice, or widget
       * @type {string | undefined}
       */
      this.caption = data.caption;
    }

    if ("caption_entities" in data && "caption" in data) {
      /**
       * For messages with a caption, special entities like usernames, URLs, bot commands, etc. that appear in the caption
       * @type {MessageEntities | undefined}
       */
      this.captionEntities = new MessageEntities(
        this.client,
        data.caption,
        data.caption_entities,
      );
    }

    if ("entities" in data && "text" in data) {
      /**
       * For text messages, special entities like usernames, URLs, bot commands, etc. that appear in the text
       * @type {MessageEntities | undefined}
       */
      this.entities = new MessageEntities(
        this.client,
        data.text,
        data.entities,
      );
    }

    if ("rich_message" in data) {
      /**
       * Message is a rich formatted message
       * @type {any | undefined}
       */
      this.richMessage = new RichMessage(this.client, data.rich_message);
    }

    if ("sender_boost_count" in data) {
      /**
       * If the sender of the message boosted the chat, the number of boosts added by the user
       * @type {number | undefined}
       */
      this.senderBoostCount = data.sender_boost_count;
    }

    if ("sender_business_bot" in data) {
      /**
       * The bot that actually sent the message on behalf of the business account. Available only for outgoing messages sent on behalf of the connected business account.
       * @type {import("../misc/user/User").User | undefined}
       */
      this.senderBusinessBot = this.client.users._add(data.sender_business_bot);
    }

    if ("sender_tag" in data) {
      /**
       * For messages in channels and replies to channel messages in supergroups, the tag of the message sender
       * @type {string | undefined}
       */
      this.senderTag = data.sender_tag;
    }

    if ("forward_origin" in data) {
      /**
       * Information about the original message for forwarded messages
       * @type {MessageOrigin | undefined}
       */
      this.forwardOrigin = new MessageOrigin(this.client, data.forward_origin);
    }

    if ("is_automatic_forward" in data) {
      /**
       * True, if the message is a channel post that was automatically forwarded to the connected discussion group
       * @type {boolean | undefined}
       */
      this.automaticForward = data.is_automatic_forward;
    }

    if ("reply_to_message" in data) {
      /**
       * For replies in the same chat and message thread, the original message. Note that the Message object in this field will not contain further reply_to_message fields even if it itself is a reply. If the message is a reply to an ephemeral message, then this field may be omitted.
       * @type {Message | undefined}
       */
      this.originalMessage = new Message(this.client, data.reply_to_message);
    }

    if ("reply_to_checklist_task_id" in data) {
      /**
       * Identifier of the specific checklist task that is being replied to
       * @type {number | undefined}
       */
      this.checklistTaskId = data.reply_to_checklist_task_id;
    }

    if ("reply_to_poll_option_id" in data) {
      /**
       * Persistent identifier of the specific poll option that is being replied to
       * @type {string | undefined}
       */
      this.pollOptionId = data.reply_to_poll_option_id;
    }

    if ("is_paid_post" in data) {
      /**
       * True, if the message is a paid post. Note that such posts must not be deleted for 24 hours to receive the payment and can't be edited.
       * @type {true | undefined}
       */
      this.isPaidPost = data.is_paid_post;
    }

    if ("external_reply" in data) {
      /**
       * Information about the message that is being replied to, which may come from another chat or forum topic
       * @type {ExternalReplyInfo | undefined}
       */
      this.externalReply = new ExternalReplyInfo(
        this.client,
        data.external_reply,
      );
    }

    if ("quote" in data) {
      /**
       * For replies that quote part of the original message, the quoted part of the message
       * @type {TextQuote | undefined}
       */
      this.quote = new TextQuote(this.client, data.quote);
    }

    if ("story" in data) {
      /**
       * Message is a forwarded story
       * @type {Story | undefined}
       */
      this.story = new Story(this.client, data.story);
    }

    if ("reply_to_story" in data) {
      /**
       * For replies to a story, the original story
       * @type {Story | undefined}
       */
      this.originalStory = new Story(this.client, data.reply_to_story);
    }

    if ("media_group_id" in data) {
      /**
       * The unique identifier inside this chat of a media message group this message belongs to
       * @type {string | undefined}
       */
      this.mediaGroupId = data.media_group_id;
    }

    if ("has_media_spoiler" in data) {
      /**
       * True, if the message media is covered by a spoiler animation
       * @type {true | undefined}
       */
      this.mediaSpoiler = data.has_media_spoiler;
    }

    if ("reply_markup" in data) {
      /**
       * Inline keyboard attached to the message. login_url buttons are represented as ordinary url buttons.
       * @type {import("@telegram.ts/types").InlineKeyboardMarkup | undefined}
       */
      this.replyMarkup = data.reply_markup;
    }

    if ("via_bot" in data) {
      /**
       * Bot through which the message was sent
       * @type {import("../misc/user/User").User | undefined}
       */
      this.viaBot = this.client.users._add(data.via_bot);
    }

    if ("guest_bot_caller_user" in data) {
      /**
       * For a message sent by a guest bot, this is the user whose original message triggered the bot's response.
       * @type {import("../misc/user/User").User | undefined}
       */
      this.guestBotCallerUser = this.client.users._add(
        data.guest_bot_caller_user,
      );
    }

    if ("guest_bot_caller_chat" in data) {
      /**
       * For a message sent by a guest bot, this is the chat whose original message triggered the bot's response.
       * @type {import("../chat/Chat").Chat | undefined}
       */
      this.guestBotCallerChat = this.client.chats._add(
        data.guest_bot_caller_chat,
      );
    }

    if ("has_protected_content" in data) {
      /**
       * True, if the message can't be forwarded
       * @type {true | undefined}
       */
      this.protectedContent = data.has_protected_content;
    }

    if ("show_caption_above_media" in data) {
      /**
       * True, if the caption must be shown above the message media or the widget
       * @type {true | undefined}
       */
      this.showAboveMedia = data.show_caption_above_media;
    }

    if ("is_from_offline" in data) {
      /**
       * True, if the message was sent by an implicit action, for example, as an away or a greeting business message, or as a scheduled message
       * @type {true | undefined}
       */
      this.authorOffline = data.is_from_offline;
    }

    if ("author_signature" in data) {
      /**
       * Signature of the post author for messages in channels, or the custom title of an anonymous group administrator
       * @type {string | undefined}
       */
      this.authorSignature = data.author_signature;
    }

    if ("link_preview_options" in data) {
      /**
       * Options used for link preview generation for the message, if it is a text message and link preview options were changed
       * @type {LinkPreviewOptions | undefined}
       */
      this.linkPreviewOpts = new LinkPreviewOptions(data.link_preview_options);
    }

    if ("effect_id" in data) {
      /**
       * Unique identifier of the message effect added to the message
       * @type {string | undefined}
       */
      this.effectId = data.effect_id;
    }

    if ("paid_star_count" in data) {
      /**
       * The number of Telegram Stars that were paid by the sender of the message to send it.
       * @type {number | undefined}
       */
      this.paidStarCount = data.paid_star_count;
    }

    if ("sender_chat" in data) {
      /**
       * Chat that sent the message originally
       * @type {import("../chat/Chat").Chat | undefined}
       */
      this.senderChat = this.client.chats._add({
        ...data.sender_chat,
        ...(data.sender_chat.type !== "private" && {
          threadId: this.threadId,
          inTopic: this.inTopic,
        }),
      });
    }

    if ("guest_query_id" in data) {
      /**
       * The unique identifier for the guest query. Use this identifier with the method answerGuestQuery to send a response message. If non-empty, the message belongs to the chat where the guest bot was summoned, which may not coincide with other existing bot chats sharing the same identifier.
       * @type {string | undefined}
       */
      this.guestQueryId = data.guest_query_id;
    }

    if ("business_connection_id" in data) {
      /**
       * Unique identifier of the business connection from which the message was received. If non-empty, the message belongs to a chat of the corresponding business account that is independent from any potential bot chat which might share the same identifier
       * @type {string | undefined}
       */
      this.businessId = data.business_connection_id;
    }

    if ("new_chat_members" in data) {
      /**
       * New members that were added to the group or supergroup and information about them (the bot itself may be one of these members)
       * @type {Collection<string, import("../misc/user/User").User> | undefined}
       */
      this.newChatMembers = new Collection(
        data.new_chat_members.map((user) => [
          String(user.id),
          this.client.users._add(user),
        ]),
      );
    }

    if ("left_chat_member" in data) {
      /**
       * A member was removed from the group, information about them (this member may be the bot itself)
       * @type {import("../misc/user/User").User | undefined}
       */
      this.leftChatMember = this.client.users._add(data.left_chat_member);
    }

    if ("pinned_message" in data) {
      /**
       * Service message: the specified message was pinned
       * @type {Message | undefined}
       */
      this.pinnedMessage = new Message(this.client, data.pinned_message);
    }

    if ("new_chat_title" in data) {
      /**
       * A chat title was changed to this value
       * @type {string | undefined}
       */
      this.newChatTitle = data.new_chat_title;
    }

    if ("new_chat_photo" in data) {
      /**
       * A chat photo was change to this value
       * @type {Photo[] | undefined}
       */
      this.newChatPhoto = data.new_chat_photo.map(
        (photo) => new Photo(this.client, photo),
      );
    }

    if ("delete_chat_photo" in data) {
      /**
       * Service message: the chat photo was deleted
       * @type {true | undefined}
       */
      this.deleteChatPhoto = data.delete_chat_photo;
    }

    if ("group_chat_created" in data) {
      /**
       * Service message: the group has been created
       * @type {true | undefined}
       */
      this.groupChatCreated = data.group_chat_created;
    }

    if ("supergroup_chat_created" in data) {
      /**
       * Service message: the supergroup has been created. This field can't be received in a message coming through updates, because bot can't be a member of a supergroup when it is created. It can only be found in reply_to_message if someone replies to a very first message in a directly created supergroup
       * @type {true | undefined}
       */
      this.supergroupChatCreated = data.supergroup_chat_created;
    }

    if ("channel_chat_created" in data) {
      /**
       * Service message: the channel has been created. This field can't be received in a message coming through updates, because bot can't be a member of a channel when it is created. It can only be found in reply_to_message if someone replies to a very first message in a channel
       * @type {true | undefined}
       */
      this.channelChatCreated = data.channel_chat_created;
    }

    if ("managed_bot_created" in data) {
      /**
       * User created a bot that will be managed by the current bot.
       * @type {import("../misc/user/User").User|undefined}
       */
      this.managedBotCreated = this.client.users._add(
        data.managed_bot_created.bot,
      );
    }

    if ("poll_option_added" in data) {
      /**
       * @typedef {Object} PollOptionAdded
       * @property {Message} [message] - Message containing the poll to which the option was added. Note that the Message object in this field will not contain the reply_to_message field even if it itself is a reply.
       * @property {string} persistentId - Unique identifier of the added option.
       * @property {string} text - Optional text
       * @property {MessageEntities} [entities] - Special entities that appear in the option_text.
       */

      /**
       * Answer option was added to a poll
       * @type {PollOptionAdded|undefined}
       */
      this.pollOptionAdded = {
        ...(data.poll_option_added.poll_message && {
          message: new Message(
            this.client,
            data.poll_option_added.poll_message,
          ),
        }),
        persistentId: data.poll_option_added.option_persistent_id,
        text: data.poll_option_added.option_text,
        ...(data.poll_option_added.option_text_entities && {
          entities: new MessageEntities(
            this.client,
            data.poll_option_added.option_text,
            data.poll_option_added.option_text_entities,
          ),
        }),
      };
    }

    if ("poll_option_deleted" in data) {
      /**
       * @typedef {Object} PollOptionDeleted
       * @property {Message} [message] - Message containing the poll from which the option was deleted. Note that the Message object in this field will not contain the reply_to_message field even if it itself is a reply.
       * @property {string} persistentId - Unique identifier of the deleted option.
       * @property {string} text - Option text
       * @property {MessageEntities} [entities] - Special entities that appear in the option_text.
       */

      /**
       * Answer option was deleted from a poll
       * @type {PollOptionDeleted|undefined}
       */
      this.pollOptionDeleted = {
        ...(data.poll_option_deleted.poll_message && {
          message: new Message(
            this.client,
            data.poll_option_deleted.poll_message,
          ),
        }),
        persistentId: data.poll_option_deleted.option_persistent_id,
        text: data.poll_option_deleted.option_text,
        ...(data.poll_option_deleted.option_text_entities && {
          entities: new MessageEntities(
            this.client,
            data.poll_option_deleted.option_text,
            data.poll_option_deleted.option_text_entities,
          ),
        }),
      };
    }

    if ("message_auto_delete_timer_changed" in data) {
      /**
       * @typedef {Object} MessageAutoDeleteTimerChanged
       * @property {number} autoDelTime - New auto-delete time for messages in the chat; in seconds
       */

      const messageAutoDeleteTimerChanged = {
        autoDelTime:
          data.message_auto_delete_timer_changed.message_auto_delete_time,
      };

      /**
       * Service message: auto-delete timer settings changed in the chat
       * @type {MessageAutoDeleteTimerChanged | undefined}
       */
      this.autoDelTimerChanged = messageAutoDeleteTimerChanged;
    }

    if ("migrate_to_chat_id" in data) {
      /**
       * The group has been migrated to a supergroup with the specified identifier
       * @type {string | undefined}
       */
      this.migrateToChatId = String(data.migrate_to_chat_id);
    }

    if ("migrate_from_chat_id" in data) {
      /**
       * The supergroup has been migrated from a group with the specified identifier
       * @type {string | undefined}
       */
      this.migrateFromChatId = String(data.migrate_from_chat_id);
    }

    if ("invoice" in data) {
      /**
       * Message is an invoice for a payment, information about the invoice.
       * @type {Invoice | undefined}
       */
      this.invoice = new Invoice(this.client, data.invoice);
    }

    if ("successful_payment" in data) {
      /**
       * Message is a service message about a successful payment, information about the payment.
       * @type {SuccessfulPayment | undefined}
       */
      this.successfulPayment = new SuccessfulPayment(
        this.client,
        data.successful_payment,
      );
    }

    if ("refunded_payment" in data) {
      /**
       * Message is a service message about a refunded payment, information about the payment.
       * @type {RefundedPayment | undefined}
       */
      this.refundedPayment = new RefundedPayment(
        this.client,
        data.refunded_payment,
      );
    }

    if ("users_shared" in data) {
      /**
       * Service message: users were shared with the bot
       * @type {UsersShared | undefined}
       */
      this.usersShared = new UsersShared(this.client, data.users_shared);
    }

    if ("chat_shared" in data) {
      /**
       * Service message: a chat was shared with the bot
       * @type {ChatShared | undefined}
       */
      this.chatShared = new ChatShared(this.client, data.chat_shared);
    }

    if ("connected_website" in data) {
      /**
       * The domain name of the website on which the user has logged in.
       * @type {string | undefined}
       */
      this.connectedWebsite = data.connected_website;
    }

    if ("write_access_allowed" in data) {
      /**
       * @typedef {Object} WiteAccessAllowed
       * @property {boolean} [authorRequest] - True, if the access was granted after the user accepted an explicit request from a Web App sent by the method requestWriteAccess
       * @property {string} [appName] - Name of the Web App, if the access was granted when the Web App was launched from a link
       * @property {import("../misc/user/User").User} [inviter] - The owner of the bot, if the access was granted when the owner invited the user to the private chat with the bot. Bot owners can invite up to 10 users at once by pressing the link https://t.me/botinvite/<bot_username>
       * @property {boolean} [authorAttachmentMenu] - True, if the access was granted when the bot was added to the attachment or side menu
       */

      /** @type {WiteAccessAllowed} */
      const writeAccessAllowed = {};

      if ("from_request" in data.write_access_allowed) {
        writeAccessAllowed.authorRequest =
          data.write_access_allowed.from_request;
      }

      if ("web_app_name" in data.write_access_allowed) {
        writeAccessAllowed.appName = data.write_access_allowed.web_app_name;
      }

      if ("inviter" in data.write_access_allowed) {
        writeAccessAllowed.inviter = this.client.users._add(
          data.write_access_allowed.inviter,
        );
      }

      if ("from_attachment_menu" in data.write_access_allowed) {
        writeAccessAllowed.authorAttachmentMenu =
          data.write_access_allowed.from_attachment_menu;
      }

      /**
       * Service message: the user allowed the bot to write messages after adding it to the attachment or side menu, launching a Web App from a link, or accepting an explicit request from a Web App sent by the method requestWriteAccess, or the user was invited to the private chat with the bot by the owner of the bot
       * @type {WiteAccessAllowed | undefined}
       */
      this.writeAccessAllowed = writeAccessAllowed;
    }

    if ("passport_data" in data) {
      /**
       * Telegram Passport data
       * @type {PassportData | undefined}
       */
      this.passport = new PassportData(this.client, data.passport_data);
    }

    if ("proximity_alert_triggered" in data) {
      /**
       * @typedef {Object} ProximityAlertTriggered
       * @property {import("../misc/user/User").User} traveler - User that triggered the alert
       * @property {import("../misc/user/User").User} watcher - User that set the alert
       * @property {number} distance - The distance between the users
       */

      /** @type {ProximityAlertTriggered} */
      const proximityAlertTriggered = {
        traveler: this.client.users._add(
          data.proximity_alert_triggered.traveler,
        ),
        watcher: this.client.users._add(data.proximity_alert_triggered.watcher),
        distance: data.proximity_alert_triggered.distance,
      };

      /**
       * Service message. A user in the chat triggered another user's proximity alert while sharing Live Location
       * @type {ProximityAlertTriggered | undefined}
       */
      this.proximityAlertTriggered = proximityAlertTriggered;
    }

    if ("boost_added" in data) {
      /**
       * @typedef {Object} BoostAdded
       * @property {number} count - Number of boosts added by the user
       */

      const boostAdded = {
        count: data.boost_added.boost_count,
      };

      /**
       * Service message: user boosted the chat
       * @type {BoostAdded | undefined}
       */
      this.boostAdded = boostAdded;
    }

    if ("chat_background_set" in data) {
      /**
       * Service message: chat background set
       * @type {ChatBackground | undefined}
       */
      this.chatBackgroundSet = new ChatBackground(
        this.client,
        data.chat_background_set,
      );
    }

    if ("forum_topic_created" in data && this.threadId && this.chat) {
      /**
       * Service message: forum topic created
       * @type {ForumTopic | undefined}
       */
      this.forumCreated = new ForumTopic(
        this.client,
        this.threadId,
        this.chat?.id,
        data.forum_topic_created,
      );
    }

    if ("forum_topic_edited" in data && this.threadId && this.chat) {
      /**
       * Service message: forum topic edited
       * @type {ForumTopic | undefined}
       */
      this.forumEdited = new ForumTopic(
        this.client,
        this.threadId,
        this.chat?.id,
        data.forum_topic_edited,
      );
    }

    if ("forum_topic_closed" in data) {
      /**
       * Service message: forum topic closed
       * @type {true | undefined}
       */
      this.forumClosed = true;
    }

    if ("forum_topic_reopened" in data) {
      /**
       * Service message: forum topic reopened
       * @type {true | undefined}
       */
      this.forumTopicReopened = true;
    }

    if ("general_forum_topic_hidden" in data) {
      /**
       * Service message: the 'General' forum topic hidden
       * @type {true | undefined}
       */
      this.generalForumHidden = true;
    }

    if ("general_forum_topic_unhidden" in data) {
      /**
       * Service message: the 'General' forum topic unhidden
       * @type {true | undefined}
       */
      this.generalForumUnhidden = true;
    }

    if ("giveaway_created" in data) {
      /**
       * @typedef {Object} GiveawayCreated
       * @property {number} [starCount] - The number of Telegram Stars to be split between giveaway winners; for Telegram Star giveaways only
       */

      /**
       * Service message: a scheduled giveaway was created
       * @type {GiveawayCreated | undefined}
       */
      this.giveawayCreated = {
        ...("prize_star_count" in data.giveaway_created && {
          starCount: data.giveaway_created.prize_star_count,
        }),
      };
    }

    if ("giveaway" in data) {
      /**
       * The message is a scheduled giveaway message
       * @type {Giveaway | undefined}
       */
      this.giveaway = new Giveaway(this.client, data.giveaway);
    }

    if ("giveaway_winners" in data) {
      /**
       * A giveaway with public winners was completed
       * @type {GiveawayWinners | undefined}
       */
      this.giveawayWinners = new GiveawayWinners(
        this.client,
        data.giveaway_winners,
      );
    }

    if ("giveaway_completed" in data) {
      /**
       * Service message: a giveaway without public winners was completed
       * @type {GiveawayCompleted | undefined}
       */
      this.giveawayCompleted = new GiveawayCompleted(
        this.client,
        data.giveaway_completed,
      );
    }

    if ("gift" in data) {
      /**
       * Service message: a regular gift was sent or received
       * @type {GiftInfo | undefined}
       */
      this.gift = new GiftInfo(this.client, data.gift);
    }

    if ("gift_upgrade_sent" in data) {
      /**
       * Service message: upgrade of a gift was purchased after the gift was sent
       * @type {GiftInfo | undefined}
       */
      this.giftUpgradeSent = new GiftInfo(this.client, data.gift_upgrade_sent);
    }

    if ("unique_gift" in data) {
      /**
       * Service message: a unique gift was sent or received
       * @type {UniqueGiftInfo | undefined}
       */
      this.uniqueGift = new UniqueGiftInfo(this.client, data.unique_gift);
    }

    if ("paid_message_price_changed" in data) {
      /** Service message: the price for paid messages has changed in the chat; The new number of Telegram Stars that must be paid by non-administrator users of the supergroup chat for each sent message */
      this.paidPriceStartCount =
        data.paid_message_price_changed.paid_message_star_count;
    }

    if ("paid_messages_waived" in data) {
      /**
       * Service message: the sender of the message used a link of the other user, which allows sending messages to the user without paying Telegram Stars
       * @type {{} | undefined}
       */
      this.paidMessagesWaived = {};
    }

    if ("direct_message_price_changed" in data) {
      /**
       * @typedef {Object} DirectMessagePriceChanged
       * @property {boolean} messagesEnabled - True, if direct messages are enabled for the channel chat; false otherwise.
       * @property {number} [messageStarCount] - The new number of Telegram Stars that must be paid by users for each direct message sent to the channel. Defaults to 0.
       */

      /**
       * Service message: the price for paid messages in the corresponding direct messages chat of a channel has changed
       * @type {DirectMessagePriceChanged | undefined}
       */
      this.directMessagePriceChanged = {
        messagesEnabled:
          data.direct_message_price_changed.are_direct_messages_enabled,
        ...(data.direct_message_price_changed.direct_message_star_count && {
          messageStarCount:
            data.direct_message_price_changed.direct_message_star_count,
        }),
      };
    }

    if ("video_chat_scheduled" in data) {
      /**
       * Service message: video chat scheduled
       * @type {VideoChatScheduled | undefined}
       */
      this.videoChatScheduled = new VideoChatScheduled(
        data.video_chat_scheduled,
      );
    }

    if ("video_chat_started" in data) {
      /**
       * Service message: video chat started
       * @type {true | undefined}
       */
      this.videoChatStarted = true;
    }

    if ("video_chat_ended" in data) {
      /**
       * @typedef {Object} VideoChatEnded
       * @property {number} duration - Video chat duration in seconds
       */

      /**
       * Service message: video chat ended
       * @type {VideoChatEnded | undefined}
       */
      this.videoChatEnded = data.video_chat_ended;
    }

    if ("video_chat_participants_invited" in data) {
      /**
       * Service message: new participants invited to a video chat
       * @type {VideoChatParticipantsInvited | undefined}
       */
      this.videoChatParticiInvited = new VideoChatParticipantsInvited(
        this.client,
        data.video_chat_participants_invited,
      );
    }

    if ("web_app_data" in data) {
      /**
       * @typedef {Object} WebAppData
       * @property {string} data - The data. Be aware that a bad client can send arbitrary data in this field
       * @property {string} text - Text of the web_app keyboard button from which the Web App was opened. Be aware that a bad client can send arbitrary data in this field
       */
      const webAppData = {
        data: data.web_app_data.data,
        text: data.web_app_data.button_text,
      };

      /**
       * Service message: data sent by a Web App
       * @type {WebAppData | undefined}
       */
      this.webApp = webAppData;
    }

    if ("location" in data) {
      /**
       * Message is a shared location, information about the location
       * @type {Location | undefined}
       */
      this.location = new Location(this.client, data.location);
    }

    if ("paid_media" in data) {
      /**
       * Message contains paid media; information about the paid media
       * @type {PaidMediaInfo | undefined}
       */
      this.paidMedia = new PaidMediaInfo(this.client, data.paid_media);
    }

    if ("checklist" in data) {
      /**
       * Message is a checklist
       * @type {Checklist | undefined}
       */
      this.checklist = new Checklist(this.client, data.checklist);
    }

    if ("checklist_tasks_done" in data) {
      /**
       * Service message: some tasks in a checklist were marked as done or not done
       * @type {ChecklistTasksDone | undefined}
       */
      this.checklistTasksDone = new ChecklistTasksDone(
        this.client,
        data.checklist_tasks_done,
      );
    }

    if ("checklist_tasks_added" in data) {
      /**
       * Service message: tasks were added to a checklist
       * @type {ChecklistTasksAdded | undefined}
       */
      this.checklistTasksAdded = new ChecklistTasksAdded(
        this.client,
        data.checklist_tasks_added,
      );
    }

    if ("community_chat_added" in data) {
      /**
       * Service message: chat or bot added to a Community
       */
      this.communityChatAdded = {
        id: data.community_chat_added.community.id,
        title: data.community_chat_added.community.name,
      };
    }

    if ("community_chat_removed" in data) {
      /**
       * Service message: chat or bot removed from a Community
       */
      this.communityChatRemoved = {};
    }

    if ("community_chat_joined" in data) {
      /** Service message: chat was joined by a user from a Community */
      this.communityChatJoined = {
        id: data.community_chat_joined.community.id,
        title: data.community_chat_joined.community.name,
      };
    }

    if ("suggested_post_info" in data) {
      /**
       * Information about suggested post parameters if the message is a suggested post in a channel direct messages chat. If the message is an approved or declined suggested post, then it can't be edited.
       * @type {SuggestedPostInfo | undefined}
       */
      this.suggestedPostInfo = new SuggestedPostInfo(data.suggested_post_info);
    }

    if ("suggested_post_approved" in data) {
      /**
       * Service message: a suggested post was approved
       * @type {SuggestedPostApproved | undefined}
       */
      this.suggestedPostApproved = new SuggestedPostApproved(
        this.client,
        data.suggested_post_approved,
      );
    }

    if ("suggested_post_approval_failed" in data) {
      /**
       * Service message: approval of a suggested post has failed
       * @type {SuggestedPostApprovalFailed | undefined}
       */
      this.suggestedPostApprovalFailed = new SuggestedPostApprovalFailed(
        this.client,
        data.suggested_post_approval_failed,
      );
    }

    if ("suggested_post_declined" in data) {
      /**
       * Service message: a suggested post was declined
       * @type {SuggestedPostDeclined | undefined}
       */
      this.suggestedPostDeclined = new SuggestedPostDeclined(
        this.client,
        data.suggested_post_declined,
      );
    }

    if ("suggested_post_paid" in data) {
      /**
       * Service message: payment for a suggested post was received
       * @type {SuggestedPostPaid | undefined}
       */
      this.suggestedPostPaid = new SuggestedPostPaid(
        this.client,
        data.suggested_post_paid,
      );
    }

    if ("chat_owner_left" in data && data.chat_owner_left?.new_owner) {
      /**
       * Service message: chat owner has left
       */
      this.ownerLeft = this.client.users._add(data.chat_owner_left.new_owner);
    }

    if ("chat_owner_changed" in data) {
      /**
       * Service message: chat owner has changed
       */
      this.ownerChanged = this.client.users._add(
        data.chat_owner_changed.new_owner,
      );
    }

    if ("suggested_post_refunded" in data) {
      /**
       * Service message: payment for a suggested post was refunded
       * @type {SuggestedPostRefunded | undefined}
       */
      this.suggestedPostRefunded = new SuggestedPostRefunded(
        this.client,
        data.suggested_post_refunded,
      );
    }

    if ("ton_wallet_transfer" in data) {
      /**
       * @typedef {Object} TonWalletTransfer
       * @property {string} transactionId - Unique identifier of the transaction; may be empty if the transfer hasn't been sent yet
       * @property {string} peerAddress - Address of the transfer peer in the TON blockchain
       * @property {string} amount - The amount of transferred cryptocurrency, in the smallest units of the cryptocurrency, as a decimal number; negative for outgoing transfers
       * @property {string} [comment] - Comment added to the transfer; omitted if the comment is encrypted
       */

      /**
       * Service message: a transfer with a TON wallet
       * @type {TonWalletTransfer | undefined}
       */
      this.tonWalletTransfer = {
        transactionId: data.ton_wallet_transfer.transaction_id,
        peerAddress: data.ton_wallet_transfer.peer_address,
        amount: data.ton_wallet_transfer.amount,
        ...(data.ton_wallet_transfer.comment !== undefined && {
          comment: data.ton_wallet_transfer.comment,
        }),
      };
    }

    if ("animation" in data) {
      /**
       * Message is an animation, information about the animation. For backward compatibility, when this field is set, the document field will also be set
       * @type {Animation | undefined}
       */
      this.animation = new Animation(this.client, data.animation);
    }

    if ("audio" in data) {
      /**
       * Message is an audio file, information about the file
       * @type {Audio | undefined}
       */
      this.audio = new Audio(this.client, data.audio);
    }

    if ("document" in data) {
      /**
       * Message is a general file, information about the file
       * @type {Document | undefined}
       */
      this.document = new Document(this.client, data.document);
    }

    if ("live_photo" in data) {
      /**
       * Message is a live photo, information about the live photo. For backward compatibility, when this field is set, the photo field will also be set
       * @type {LivePhoto | undefined}
       */
      this.livePhoto = new LivePhoto(this.client, data.live_photo);
    }

    if ("paid_media" in data) {
      /**
       * Message contains paid media; information about the paid media
       * @type {PaidMediaInfo | undefined}
       */
      this.paidMedia = new PaidMediaInfo(this.client, data.paid_media);
    }

    if ("photo" in data) {
      /**
       * Message is a photo, available sizes of the photo
       * @type {Photo[] | undefined}
       */
      this.photo = data.photo.map((photo) => new Photo(this.client, photo));
    }

    if ("video" in data) {
      /**
       * Message is a video, information about the video
       * @type {Video | undefined}
       */
      this.video = new Video(this.client, data.video);
    }

    if ("video_note" in data) {
      /**
       * Message is a video note, information about the video message
       * @type {VideoNote | undefined}
       */
      this.videoNote = new VideoNote(this.client, data.video_note);
    }

    if ("voice" in data) {
      /**
       * Message is a voice message, information about the file
       * @type {Voice | undefined}
       */
      this.voice = new Voice(this.client, data.voice);
    }

    if ("widget" in data) {
      /**
       * Message is an HTML widget, information about the widget
       * @type {Widget | undefined}
       */
      this.widget = new Widget(this.client, data.widget);
    }

    if ("sticker" in data) {
      /**
       * Message is a sticker, information about the sticker
       * @type {Sticker | undefined}
       */
      this.sticker = new Sticker(this.client, data.sticker);
    }

    if ("contact" in data) {
      /**
       * Message is a shared contact, information about the contact
       * @type {Contact | undefined}
       */
      this.contact = new Contact(data.contact);
    }

    if ("poll" in data) {
      /**
       * Message is a native poll, information about the poll
       * @type {Poll | undefined}
       */
      this.poll = new Poll(this.client, data.poll);
    }

    if ("venue" in data) {
      /**
       * Message is a venue, information about the venue
       * @type {Venue | undefined}
       */
      this.venue = new Venue(this.client, data.venue);
    }

    if ("game" in data) {
      /**
       * Message is a game, information about the game.
       * @type {Game | undefined}
       */
      this.game = new Game(this.client, data.game);
    }

    if ("dice" in data) {
      /**
       * Message is a dice with random value
       * @type {Dice | undefined}
       */
      this.dice = new Dice(data.dice);
    }

    return data;
  }

  /**
   * Checking if the message has been edited
   * @returns {this is this & { editedUnixTime: number; editedTimestamp: number; editedAt: Date }}
   */
  isEdited() {
    return Boolean(
      this.editedUnixTime && this.editedTimestamp && this.editedAt,
    );
  }

  /**
   * Checking if the message video has been pending.
   * @remarks The check will only be valid on December 1, 2024.
   * @returns {boolean}
   */
  isPendingVideoMessage() {
    return this.id === "0";
  }

  /**
   * Return the timestamp message was sent, in milliseconds
   */
  get createdTimestamp() {
    return this.createdUnixTime * 1000;
  }

  /**
   * Date the message was sent. It is always a positive number, representing a valid date
   * @type {Date}
   */
  get createdAt() {
    return new Date(this.createdTimestamp);
  }

  /**
   * Return the timestamp message was last edited, in milliseconds
   */
  get editedTimestamp() {
    return this.editedUnixTime ? this.editedUnixTime * 1000 : null;
  }

  /**
   * Date the message was last edited
   * @type {null | Date}
   */
  get editedAt() {
    return this.editedTimestamp ? new Date(this.editedTimestamp) : null;
  }

  /**
   * @param {import("../../util/collector/Collector").ICollectorOptions<string, Message>} [options={}] - message collector options
   * @returns {import("../../util/collector/MessageCollector").MessageCollector}
   */
  createMessageCollector(options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return new MessageCollector(this.client, this.chat, options);
  }

  /**
   * @param {import("../../util/collector/Collector").ICollectorOptions<string, Message>} [options={}] - message collector options
   * @returns {Promise<[import("@telegram.ts/collection").Collection<string, Message>, string]>}
   */
  awaitMessage(options = {}) {
    const _options = { ...options, max: 1 };
    return new Promise((resolve) => {
      const collect = this.createMessageCollector(_options);
      collect.on(CollectorEvents.End, (collections, reason) => {
        resolve([collections, reason]);
      });
    });
  }

  /**
   * @param {import("../../util/collector/Collector").ICollectorOptions<string, Message> & { errors?: string[] }} [options={}] - message collector options
   * @returns {Promise<import("@telegram.ts/collection").Collection<string, Message>>}
   */
  awaitMessages(options = {}) {
    return new Promise((resolve, reject) => {
      const collect = this.createMessageCollector(options);
      collect.on(CollectorEvents.End, (collections, reason) => {
        if (options.errors?.includes(reason)) {
          reject(collections);
        } else {
          resolve(collections);
        }
      });
    });
  }

  /**
   * @param {import("../../util/collector/Collector").ICollectorOptions<string, import("../MessageReactionUpdated").MessageReactionUpdated>} [options={}] - reaction collector options
   * @returns {import("../../util/collector/ReactionCollector").ReactionCollector}
   */
  createReactionCollector(options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return new ReactionCollector(this.client, this.chat, options);
  }

  /**
   * @param {import("../../util/collector/Collector").ICollectorOptions<string, import("../MessageReactionUpdated").MessageReactionUpdated>} [options={}] - reaction collector options
   * @returns {Promise<[import("@telegram.ts/collection").Collection<string, import("../MessageReactionUpdated").MessageReactionUpdated>, string]>}
   */
  awaitReaction(options = {}) {
    const _options = { ...options, max: 1 };
    return new Promise((resolve) => {
      const collect = this.createReactionCollector(_options);
      collect.on(ReactionCollectorEvents.End, (collections, reason) => {
        resolve([collections, reason]);
      });
    });
  }

  /**
   * @param {import("../../util/collector/Collector").ICollectorOptions<string, import("../MessageReactionUpdated").MessageReactionUpdated> & { errors?: string[] }} [options={}] - reaction collector options
   * @returns {Promise<import("@telegram.ts/collection").Collection<string, import("../MessageReactionUpdated").MessageReactionUpdated>>}
   */
  awaitReactions(options = {}) {
    return new Promise((resolve, reject) => {
      const collect = this.createReactionCollector(options);
      collect.on(ReactionCollectorEvents.End, (collections, reason) => {
        if (options.errors?.includes(reason)) {
          reject(collections);
        } else {
          resolve(collections);
        }
      });
    });
  }

  /**
   * @param {import("../../util/collector/Collector").ICollectorOptions<string, import("../CallbackQuery").CallbackQuery>} [options={}] - inline keyboard collector options
   * @returns {InlineKeyboardCollector}
   */
  createMessageComponentCollector(options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return new InlineKeyboardCollector(this.client, options, {
      chatId: this.chat.id,
      messageId: this.id,
      ...(this.ephemeralMessageId !== undefined && {
        ephemeralMessageId: this.ephemeralMessageId,
      }),
    });
  }

  /**
   * Waits for a single press of a button under this message.
   * @param {Omit<import("../../util/collector/Collector").ICollectorOptions<string, import("../CallbackQuery").CallbackQuery>, "max" | "maxProcessed" | "dispose">} [options={}] - inline keyboard collector options
   * @returns {Promise<import("../CallbackQuery").CallbackQuery>} - Rejects with TelegramError if the time runs out.
   */
  async awaitMessageComponent(options = {}) {
    const collector = this.createMessageComponentCollector({
      ...options,
      max: 1,
    });

    return new Promise((resolve, reject) => {
      collector.once(CollectorEvents.End, (collected, reason) => {
        const [callbackQuery] = collected.values();
        if (callbackQuery) {
          resolve(callbackQuery);
        } else {
          reject(
            new TelegramError(ErrorCodes.ComponentNotCollected, { reason }),
          );
        }
      });
    });
  }

  /**
   * Reply to the current message
   * @param {string} text - Text of the message to be sent, 1-4096 characters after entities parsing
   * @param {Omit<MethodParameters["sendMessage"], "text" | "chatId" | "messageThreadId">} [options={}] - out parameters
   * @returns {Promise<Message & { content: string; }>} - On success, the sent Message is returned.
   */
  reply(text, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.sendMessage({
      text,
      chatId: this.chat.id,
      ...(this.threadId && this.inTopic && { messageThreadId: this.threadId }),
      replyParameters: {
        message_id: this.id,
        ...(this.checklistTaskId && {
          checklist_task_id: this.checklistTaskId,
        }),
      },
      ...(this.businessId && { businessConnectionId: this.businessId }),
      ...options,
    });
  }

  /**
   * Send to the current message
   * @param {import("../../client/interfaces/RichMessage").InputRichMessage} richMessage - The message to be sent
   * @param {Omit<MethodParameters["sendRichMessage"], "richMessage" | "chatId" >} [options={}] - out parameters
   * @returns {Promise<import("../message/Message").Message & { richMessage: import("../message/RichMessage").RichMessage; }>} - On success, the sent Message is returned.
   */
  sendRich(richMessage, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.sendRichMessage({
      richMessage,
      chatId: this.chat.id,
      ...(this.threadId && this.inTopic && { messageThreadId: this.threadId }),
      replyParameters: {
        message_id: this.id,
        ...(this.checklistTaskId && {
          checklist_task_id: this.checklistTaskId,
        }),
      },
      ...(this.businessId && { businessConnectionId: this.businessId }),
      ...options,
    });
  }

  /**
   * Use this method to stream a partial message to a user while the message is being generated; supported only for bots with forum topic mode enabled.
   * @param {string} text - Text of the message to be sent, 1-4096 characters after entities parsing
   * @param {number} draftId - Unique identifier of the message draft; must be non-zero. Changes of drafts with the same identifier are animated.
   * @param {Omit<MethodParameters["sendMessageDraft"], "text" | "chatId" | "draftId">} [options={}] - out parameters
   * @returns {Promise<true>} - Returns True on success.
   */
  sendDraft(text, draftId, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.sendMessageDraft({
      text,
      draftId,
      chatId: this.chat.id,
      ...(this.threadId && this.inTopic && { messageThreadId: this.threadId }),
      ...options,
    });
  }

  /**
   * Use this method to stream a partial rich message to a user while the message is being generated. Note that the streamed draft is ephemeral and acts as a temporary 30-second preview - once the output is finalized, you must call sendRichMessage with the complete message to persist it in the user's chat.
   * @param {import("../../client/interfaces/RichMessage").InputRichMessage} richMessage - The partial message to be streamed
   * @param {number} draftId - Unique identifier of the message draft; must be non-zero. Changes to drafts with the same identifier are animated.
   * @param {Omit<MethodParameters["sendRichMessageDraft"], "richMessage" | "chatId" | "draftId">} [options={}] - out parameters
   * @returns {Promise<true>} - Returns True on success.
   */
  sendRichDraft(richMessage, draftId, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.sendRichMessageDraft({
      ...options,
      richMessage,
      draftId,
      chatId: this.chat.id,
      ...(this.threadId && this.inTopic && { messageThreadId: this.threadId }),
    });
  }

  /**
   * Use this method to change the chosen reactions on a message. Service messages can't be reacted to. Automatically forwarded messages from a channel to its discussion group have the same available reactions as messages in the channel. In albums, bots must react to the first message.
   * @param {string | import("@telegram.ts/types").ReactionType | import("@telegram.ts/types").ReactionType[] | ReactionType | ReactionType[]} reaction - A JSON-serialized list of reaction types to set on the message. Currently, as non-premium users, bots can set up to one reaction per message. A custom emoji reaction can be used if it is either already present on the message or explicitly allowed by chat administrators. Paid reactions can't be used by bots
   * @param {boolean} [isBig] - Pass True to set the reaction with a big animation
   * @returns {Promise<true>} - Returns True on success.
   */
  react(reaction, isBig) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    /** @type {any[]} */
    let react = [];

    if (typeof reaction === "string") {
      react.push({ type: "emoji", emoji: reaction });
    } else if (reaction instanceof ReactionType) {
      const reactionData = reaction.isEmoji()
        ? { type: "emoji", emoji: reaction.emoji }
        : { type: "custom_emoji", customEmojiId: reaction.customEmojiId };
      react.push(reactionData);
    } else if (Array.isArray(reaction)) {
      reaction.forEach((rea) => {
        if (rea instanceof ReactionType) {
          const reactionData = rea.isEmoji()
            ? { type: "emoji", emoji: rea.emoji }
            : { type: "custom_emoji", customEmojiId: rea.customEmojiId };
          react.push(reactionData);
        } else {
          react.push(rea);
        }
      });
    } else if (typeof reaction === "object") {
      react.push(reaction);
    } else {
      react = reaction;
    }

    return this.client.setMessageReaction({
      reaction: react,
      chatId: this.chat.id,
      messageId: this.id,
      ...(isBig && { isBig }),
    });
  }

  /**
   * Use this method to edit text and game messages.
   * @param {string} text - New text of the message, 1-4096 characters after entities parsing
   * @param {Omit<MethodParameters["editMessageText"], "text" | "chatId" | "messageId">} [options={}] - out parameters
   * @returns {Promise<true | (Message & {content: string; editedUnixTime: number; editedTimestamp: number; editedAt: Date; }) | Message & { richMessage: RichMessage; editedUnixTime: number; editedTimestamp: number; editedAt: Date; }>} - On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   */
  edit(text, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.editMessageText({
      text,
      chatId: this.chat.id,
      messageId: this.id,
      ...(this.businessId && { businessConnectionId: this.businessId }),
      ...options,
    });
  }

  /**
   * Use this method to edit rich message and game messages.
   * @param {import("../../client/interfaces/RichMessage").InputRichMessage} richMessage - New rich content of the message; required if text isn't specified
   * @param {Omit<MethodParameters["editMessageText"], "richMessage" | "chatId" | "messageId">} [options={}] - out parameters
   * @returns {Promise<true | (import("./Message").Message & {content: string; editedUnixTime: number; editedTimestamp: number; editedAt: Date; }) | import("./Message").Message & { richMessage: import("./RichMessage").RichMessage; editedUnixTime: number; editedTimestamp: number; editedAt: Date; }>} - On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   */
  editRich(richMessage, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.editMessageText({
      richMessage,
      chatId: this.chat.id,
      messageId: this.id,
      ...(this.businessId && { businessConnectionId: this.businessId }),
      ...options,
    });
  }

  /**
   * Use this method to edit captions of messages.
   * @param {string} [caption] - New caption of the message, 0-1024 characters after entities parsing
   * @param {Omit<MethodParameters["editMessageCaption"], "caption" | "chatId" | "messageId">} [options={}] - out parameters
   * @returns {Promise<true | (Message & { caption: string | undefined; editedUnixTime: number; editedTimestamp: number; editedAt: Date; })>} - On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   */
  editCaption(caption, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.editMessageCaption({
      ...(caption && { caption }),
      chatId: this.chat.id,
      messageId: this.id,
      ...(this.businessId && { businessConnectionId: this.businessId }),
      ...options,
    });
  }

  /**
   * Use this method to edit animation, audio, document, live photo, photo, or video messages, or to replace a text or a rich message with a media. If a message is part of a message album, then it can be edited only to an audio for audio albums, only to a document for document albums and to a photo, a live photo, or a video otherwise. When an inline message is edited, a new file can't be uploaded; use a previously uploaded file via its file_id or specify a URL.
   * @param {MethodParameters["editMessageMedia"]["media"]} media - An object for a new media content of the message
   * @param {Omit<MethodParameters["editMessageMedia"], "media" | "chatId" | "messageId">} [options={}] - out parameters
   * @returns {Promise<true | Message & { editedUnixTime: number; editedTimestamp: number; editedAt: Date; }>} - On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   */
  editMedia(media, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.editMessageMedia({
      media,
      chatId: this.chat.id,
      messageId: this.id,
      ...(this.businessId && { businessConnectionId: this.businessId }),
      ...options,
    });
  }

  /**
   * Use this method to edit data of the widget in this message. Public data of a shared widget can be changed at most once per second.
   * @param {{ publicData?: string; chatData?: string }} data - New public data and/or new data of the widget, which is specific to the message; pass an empty string to remove the data. If omitted, then the data isn't changed.
   * @returns {Promise<true>} - On success, True is returned.
   */
  editWidgetData({ publicData, chatData }) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.editMessageWidgetData({
      chatId: this.chat.id,
      messageId: this.id,
      ...(publicData !== undefined && { publicData }),
      ...(chatData !== undefined && { chatData }),
    });
  }

  /**
   * Use this method to edit only the reply markup of messages.
   * @param {import("../../client/interfaces/Markup").InlineKeyboardMarkup} replyMarkup - An object for an inline keyboard
   * @param  {Omit<MethodParameters["editMessageReplyMarkup"], "media" | "chatId" | "messageId">} [options={}] - out parameters
   * @returns {Promise<true | Message & { editedUnixTime: number; editedTimestamp: number; editedAt: Date; }>} - On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned. Note that business messages that were not sent by the bot and do not contain an inline keyboard can only be edited within 48 hours from the time they were sent.
   */
  editReplyMarkup(replyMarkup, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.editMessageReplyMarkup({
      replyMarkup,
      chatId: this.chat.id,
      messageId: this.id,
      ...(this.businessId && { businessConnectionId: this.businessId }),
      ...options,
    });
  }

  /**
   * Use this method to forward messages of any kind. Service messages and messages with protected content can't be forwarded.
   * @param {number | string} chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param {Omit<MethodParameters["forwardMessage"], "chatId" | "fromChatId" | "messageId" | "messageThreadId">} [options={}] - out parameters
   * @returns {Promise<Message>} - On success, the sent Message is returned.
   */
  forward(chatId, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.forwardMessage({
      chatId,
      ...(this.threadId && this.inTopic && { messageThreadId: this.threadId }),
      fromChatId: this.chat.id,
      messageId: this.id,
      ...options,
    });
  }

  /**
   * Use this method to copy messages of any kind. Service messages, paid media messages, giveaway messages, giveaway winners messages, and invoice messages can't be copied. A quiz poll can be copied only if the value of the field correct_option_id is known to the bot. The method is analogous to the method forwardMessage, but the copied message doesn't have a link to the original message.
   * @param {number | string} chatId - Unique identifier for the target chat or username of the target channel (bot, supergroup or channel in the format @username)
   * @param {Omit<MethodParameters["copyMessage"], "chatId" | "fromChatId" | "messageId">} [options={}] - out parameters
   * @returns {Promise<number>} - Returns the message id of the sent message on success.
   */
  copy(chatId, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.copyMessage({
      chatId: chatId,
      fromChatId: this.chat.id,
      messageId: this.id,
      ...options,
    });
  }

  /**
   * @typedef {Object} PinMessage
   * @property {boolean} [disableNotification] - Pass True if it is not necessary to send a notification to all chat members about the new pinned message. Notifications are always disabled in channels and private chats
   * @property {boolean} [notification] - Deprecated, the same as `disableNotification`
   * @property {string} [businessConnectionId] - Unique identifier of the business connection on behalf of which the message will be pinned; defaults to the connection of this message
   */

  /**
   * Use this method to add a message to the list of pinned messages in a chat. In private chats and channel direct messages chats, all non-service messages can be pinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to pin messages in groups and channels respectively.
   * @param {PinMessage} [options] - options for pinned message
   * @returns {Promise<true>} - Returns True on success.
   */
  pin({ businessConnectionId = this.businessId, ...options } = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.chat.pinMessage(this.id, { ...options, businessConnectionId });
  }

  /**
   * Use this method to remove a message from the list of pinned messages in a chat. In private chats and channel direct messages chats, all messages can be unpinned. Conversely, the bot must be an administrator with the 'can_pin_messages' right or the 'can_edit_messages' right to unpin messages in groups and channels respectively.
   * @param {string} [businessConnectionId] - Unique identifier of the business connection on behalf of which the message will be unpinned; defaults to the connection of this message
   * @returns {Promise<true>} - Returns True on success.
   */
  unpin(businessConnectionId = this.businessId) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.chat.unpinMessage({ messageId: this.id, businessConnectionId });
  }

  /**
   * Use this method to delete a message, including service messages, with the following limitations:
  - A message can only be deleted if it was sent less than 48 hours ago.
  - Service messages about a supergroup, channel, or forum topic creation can't be deleted.
  - A dice message in a private chat can only be deleted if it was sent more than 24 hours ago.
  - Bots can delete outgoing messages in private chats, groups, and supergroups.
  - Bots can delete incoming messages in private chats.
  - Bots granted can_post_messages permissions can delete outgoing messages in channels.
  - If the bot is an administrator of a group, it can delete any message there.
  - If the bot has can_delete_messages administrator right in a supergroup or a channel, it can delete any message there.
  - If the bot has can_manage_direct_messages administrator right in a channel, it can delete any message in the corresponding direct messages chat.
   * A business message is deleted on behalf of the business account. It requires the can_delete_outgoing_messages business bot right for messages sent by the bot, or can_delete_all_messages for any message.
   * @returns {Promise<true>} - Returns True on success.
   */
  async delete() {
    if (this.businessId) {
      return this.client.deleteBusinessMessages(this.businessId, [this.id]);
    }

    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.deleteMessage(this.chat.id, this.id);
  }

  /**
   * Marks a business message as read on behalf of the business account. Requires the can_read_messages business bot right. The chat must have been active in the last 24 hours.
   * @returns {Promise<true>} - Returns True on success.
   */
  async read() {
    if (!this.businessId) {
      throw new TelegramError(ErrorCodes.NotBusinessMessage);
    }

    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.readBusinessMessage({
      businessConnectionId: this.businessId,
      chatId: this.chat.id,
      messageId: this.id,
    });
  }

  /**
   * Use this method to delete an ephemeral message. Note that it is not guaranteed that the user will receive the message deletion event, especially if they are offline.
   * @returns {Promise<true>} - Returns True on success.
   */
  deleteEphemeral() {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    if (!this.author) {
      throw new TelegramError(ErrorCodes.InvalidUserId);
    }

    if (!this.ephemeralMessageId) {
      throw new TelegramError(ErrorCodes.InvalidEphemeralMessageId);
    }

    return this.client.deleteEphemeralMessage({
      chatId: this.chat.id,
      receiverUserId: this.author.id,
      ephemeralMessageId: this.ephemeralMessageId,
    });
  }

  /**
   * Use this method to edit an ephemeral text message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param {string} content - New text of the message, 1-4096 characters after entity parsing
   * @param {Omit<MethodParameters["editEphemeralMessageText"], "text" | "chatId" | "receiverUserId" | "ephemeralMessageId">} [options={}] - out parameters
   * @returns {Promise<true>} - Returns True on success.
   */
  editEphemeralText(content, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    if (!this.author) {
      throw new TelegramError(ErrorCodes.InvalidUserId);
    }

    if (!this.ephemeralMessageId) {
      throw new TelegramError(ErrorCodes.InvalidEphemeralMessageId);
    }

    return this.client.editEphemeralMessageText({
      chatId: this.chat.id,
      receiverUserId: this.author.id,
      ephemeralMessageId: this.ephemeralMessageId,
      text: content,
      ...options,
    });
  }

  /**
   * Use this method to edit the media of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param {MethodParameters["editEphemeralMessageMedia"]["media"]} media - An object for the new media content of the message. A new file can't be uploaded; use a previously uploaded file via its file_id or specify a URL.
   * @param {Omit<MethodParameters["editEphemeralMessageMedia"], "media" | "chatId" | "receiverUserId" | "ephemeralMessageId">} [options={}] - out parameters
   * @returns {Promise<true>} - Returns True on success.
   */
  editEphemeralMedia(media, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    if (!this.author) {
      throw new TelegramError(ErrorCodes.InvalidUserId);
    }

    if (!this.ephemeralMessageId) {
      throw new TelegramError(ErrorCodes.InvalidEphemeralMessageId);
    }

    return this.client.editEphemeralMessageMedia({
      chatId: this.chat.id,
      receiverUserId: this.author.id,
      ephemeralMessageId: this.ephemeralMessageId,
      media,
      ...options,
    });
  }

  /**
   * Use this method to edit the caption of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param {string} [caption] - New caption of the message, 0-1024 characters after entities parsing.
   * @param {Omit<MethodParameters["editEphemeralMessageCaption"], "caption" | "chatId" | "receiverUserId" | "ephemeralMessageId">} [options={}] - out parameters
   * @returns {Promise<true>} - Returns True on success.
   */
  editEphemeralCaption(caption, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    if (!this.author) {
      throw new TelegramError(ErrorCodes.InvalidUserId);
    }

    if (!this.ephemeralMessageId) {
      throw new TelegramError(ErrorCodes.InvalidEphemeralMessageId);
    }

    return this.client.editEphemeralMessageCaption({
      chatId: this.chat.id,
      receiverUserId: this.author.id,
      ephemeralMessageId: this.ephemeralMessageId,
      ...(caption && { caption }),
      ...options,
    });
  }

  /**
   *  Use this method to edit only the reply markup of an ephemeral message. Note that it is not guaranteed that the user will receive the message edit event, especially if they are offline.
   * @param {import("../../client/interfaces/Markup").InlineKeyboardMarkup} replyMarkup - An object for an inline keyboard
   * @returns {Promise<true>} - Returns True on success.
   */
  editEphemeralReplyMarkup(replyMarkup) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    if (!this.author) {
      throw new TelegramError(ErrorCodes.InvalidUserId);
    }

    if (!this.ephemeralMessageId) {
      throw new TelegramError(ErrorCodes.InvalidEphemeralMessageId);
    }

    return this.client.editEphemeralMessageReplyMarkup({
      chatId: this.chat.id,
      receiverUserId: this.author.id,
      ephemeralMessageId: this.ephemeralMessageId,
      replyMarkup,
    });
  }

  /**
   * @typedef {Object} ReactMessageDeleteOptions
   * @property {number | string} [userId] - Identifier of the user whose reaction will be removed, if the reaction was added by a user.
   * @property {number | string} [actorChatId] - Identifier of the chat whose reaction will be removed, if the reaction was added by a chat.
   */

  /**
   * Use this method to remove a reaction from a message in a group or a supergroup chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @param {ReactMessageDeleteOptions} [options] - Options for deleting reaction
   * @returns {Promise<true>} - Returns True on success.
   */
  deleteReaction(options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.deleteMessageReaction({
      chatId: this.chat.id,
      messageId: this.id,
      ...options,
    });
  }

  /** Use this method to remove up to 10000 recent reactions in a group or a supergroup chat added by a given user or chat. The bot must have the 'can_delete_messages' administrator right in the chat.
   * @param {ReactMessageDeleteOptions} [options] - Options for deleting reactions
   * @returns {Promise<true>} - Returns True on success.
   */
  deleteAllReactions(options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.deleteAllMessageReactions({
      chatId: this.chat.id,
      ...options,
    });
  }

  /**
   *  Use this method to reply to a received guest message.
   * @param {import("../../client/interfaces/Inline").InlineQueryResult} result - An object describing the message to be sent.
   * @returns {Promise<string>} - On success, a Identifier of the sent inline message is returned.
   */
  answerGuestQuery(result) {
    if (!this.guestQueryId) {
      throw new TelegramError(ErrorCodes.GuestQueryIdNotAvailable);
    }

    return this.client.answerGuestQuery(this.guestQueryId, result);
  }

  /**
   * Use this method to edit a checklist on behalf of a connected business account.
   * @param {string} businessConnectionId - Unique identifier of the business connection on behalf of which the message will be sent.
   * @param {import("../../client/interfaces/Checklist").InputChecklist} checklist - An object for the new checklist.
   * @param {Omit<MethodParameters["editMessageChecklist"], "messageId" | "chatId" | "checklist" | "businessConnectionId">} [options] - out parameters.
   * @returns {Promise<Message & { checklist: Checklist }>} - On success, the edited Message is returned.
   */
  editChecklist(businessConnectionId, checklist, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.editMessageChecklist({
      checklist,
      messageId: this.id,
      chatId: this.chat.id,
      businessConnectionId,
      ...options,
    });
  }

  /**
   * Use this method to approve a suggested post in a direct messages chat. The bot must have the 'can_post_messages' administrator right in the corresponding channel chat.
   * @param {number} [sendDate] - Point in time (Unix timestamp) when the post is expected to be published; omit if the date has already been specified when the suggested post was created. If specified, then the date must be not more than 2678400 seconds (30 days) in the future.
   * @returns {Promise<true>} - Returns True on success.
   */
  approveSuggestedPost(sendDate) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.approveSuggestedPost({
      messageId: this.id,
      chatId: this.chat.id,
      ...(sendDate && { sendDate }),
    });
  }

  /**
   * Use this method to decline a suggested post in a direct messages chat. The bot must have the 'can_manage_direct_messages' administrator right in the corresponding channel chat.
   * @param {string} [comment] - Comment for the creator of the suggested post; 0-128 characters.
   * @returns {Promise<true>} - Returns True on success.
   */
  declineSuggestedPost(comment) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.declineSuggestedPost({
      messageId: this.id,
      chatId: this.chat.id,
      ...(comment && { comment }),
    });
  }

  /**
   * Use this method to edit live location messages. A location can be edited until its live_period expires or editing is explicitly disabled by a call to stopMessageLiveLocation.
   * @param {number} latitude - Latitude of new location
   * @param {number} longitude - Longitude of new location
   * @param {Omit<MethodParameters["editMessageLiveLocation"], "latitude" | "longitude" | "chatId" | "messageId">} [options={}] - out parameters
   * @returns {Promise<true | (Message & { editedUnixTime: number; editedTimestamp: number; editedAt: Date; location: Location })>} - On success, if the edited message is not an inline message, the edited Message is returned, otherwise True is returned.
   */
  editLiveLocation(latitude, longitude, options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.editMessageLiveLocation({
      chatId: this.chat.id,
      messageId: this.id,
      latitude,
      longitude,
      ...(this.businessId && { businessConnectionId: this.businessId }),
      ...options,
    });
  }

  /**
   * Use this method to stop updating a live location message before live_period expires.
   * @param {Omit<MethodParameters["stopMessageLiveLocation"], "chatId" | "messageId">} [options={}] - out parameters
   * @returns {Promise<true | (Message & { editedUnixTime: number; editedTimestamp: number; editedAt: Date; location: Location })>} - On success, if the message is not an inline message, the edited Message is returned, otherwise True is returned.
   */
  stopLiveLocation(options = {}) {
    if (!this.chat) {
      throw new TelegramError(ErrorCodes.ChatIdNotAvailable);
    }

    return this.client.stopMessageLiveLocation({
      chatId: this.chat.id,
      messageId: this.id,
      ...(this.businessId && { businessConnectionId: this.businessId }),
      ...options,
    });
  }

  /**
   * Return this message content and caption for media, otherwise just an empty string
   * @override
   */
  toString() {
    return this.content ?? this.caption ?? "";
  }
}

module.exports = { Message };

const { ChecklistTasksAdded } = require("../checklist/ChecklistTasksAdded");
const { ChecklistTasksDone } = require("../checklist/ChecklistTasksDone");
const {
  SuggestedPostApprovalFailed,
} = require("../invoice/SuggestedPostApprovalFailed");
const { SuggestedPostApproved } = require("../invoice/SuggestedPostApproved");
const { SuggestedPostDeclined } = require("../invoice/SuggestedPostDeclined");
const { SuggestedPostInfo } = require("../invoice/SuggestedPostInfo");
const { SuggestedPostPaid } = require("../invoice/SuggestedPostPaid");
const { SuggestedPostRefunded } = require("../invoice/SuggestedPostRefunded");
