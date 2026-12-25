import { defaultAgent } from "../rest/Agent";

const DefaultPollingParameters = {
  offset: 0,
  limit: 100,
  timeout: 30,
  allowedUpdates: [
    "message",
    "guest_message",
    "edited_message",
    "channel_post",
    "edited_channel_post",
    "callback_query",
    "inline_query",
    "my_chat_member",
    "chat_member",
    "chat_join_request",
    "stopped_message_generation",
  ],
} as const;

const DefaultClientParameters = {
  chatCacheMaxSize: 10_000,
  userCacheMaxSize: 10_000,
  updateCacheMaxSize: 0,
  pollingTimeout: 300,
  restOptions: {
    agent: defaultAgent,
    enableRateLimit: true,
  },
} as const;

const Events = {
  Ready: "ready",
  Error: "error",
  Disconnect: "disconnect",
  RawUpdate: "rawUpdate",
  Message: "message",
  GuestMessage: "guestMessage",
  ChannelPost: "channelPost",
  BusinessMessage: "businessMessage",
  BusinessConnection: "businessConnection",
  EditedMessage: "messageUpdate",
  EditedChannelPost: "channelPostUpdate",
  EditedBusinessMessage: "businessMessageUpdate",
  DeletedBusinessMessages: "deletedBusinessMessages",
  MessageReaction: "messageReaction",
  MessageReactionCount: "messageReactionCount",
  InlineQuery: "inlineQuery",
  ChosenInlineResult: "chosenInlineResult",
  CallbackQuery: "callbackQuery",
  WidgetQuery: "widgetQuery",
  SharedWidgetQuery: "sharedWidgetQuery",
  ShippingQuery: "shippingQuery",
  PreCheckoutQuery: "preCheckoutQuery",
  Poll: "poll",
  PollAnswer: "pollAnswer",
  MyChatMember: "myChatMember",
  ChatMember: "chatMember",
  ChatCreate: "chatCreate",
  ChatMemberAdd: "chatMemberAdd",
  ChatDelete: "chatDelete",
  ChatMemberRemove: "chatMemberRemove",
  ChatJoinRequest: "chatJoinRequest",
  ChatBoost: "chatBoost",
  RemovedChatBoost: "removedChatBoost",
  PurchasedPaidMedia: "purchasedPaidMedia",
  ManagedBotUpdated: "managedBotUpdated",
  Subscription: "subscription",
  MessageGenerationStopped: "messageGenerationStopped",
} as const;

const RestEvents = {
  RateLimit: "rateLimit",
  ApiRequest: "apiRequest",
  ApiResponse: "apiResponse",
} as const;

const CollectorEvents = {
  Collect: "collect",
  Ignore: "ignore",
  Dispose: "dispose",
  End: "end",
} as const;

const ReactionCollectorEvents = {
  User: "user",
  Create: "create",
  ...CollectorEvents,
} as const;

const MarkupStyles = {
  Red: "danger",
  Green: "success",
  Blue: "primary",
  Danger: "danger",
  Success: "success",
  Primary: "primary",
} as const;

export {
  DefaultPollingParameters,
  DefaultClientParameters,
  Events,
  CollectorEvents,
  ReactionCollectorEvents,
  RestEvents,
  MarkupStyles,
};
