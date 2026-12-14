# Changelog

# **4.17.0 - (2026-12-14)**

## **Features**

- **Chat:** new method `stream()` shows a text in a draft while it is being generated and then sends it; supports the stop button and texts longer than 4096 characters ([fd190c9](https://github.com/telegramsjs/Telegramsjs/commit/fd190c99c9acf4587620a23d3d054fdf1f52ab3b))
- **Message:** new method `awaitMessageComponent()` waits for a single button press ([bb1d78b](https://github.com/telegramsjs/Telegramsjs/commit/bb1d78b3d4d79106eee353bc19045bb9ab728d7a))
- **ErrorCodes:** new code `ComponentNotCollected` ([bb1d78b](https://github.com/telegramsjs/Telegramsjs/commit/bb1d78b3d4d79106eee353bc19045bb9ab728d7a))
- **DefaultPollingParameters:** add `stopped_message_generation` to the default `allowedUpdates` ([fd190c9](https://github.com/telegramsjs/Telegramsjs/commit/fd190c99c9acf4587620a23d3d054fdf1f52ab3b))
- **Rest:** new option `apiRoot` for a local Bot API server, files of a server started with `--local` are read from the disk ([c76088d](https://github.com/telegramsjs/Telegramsjs/commit/c76088d9b92395be29df35561559e9e62d809e0a))
- **Rest:** new options `timeout`, `retries`, `signal`, also as the third argument of `rest.request()`; `retries` repeats network errors, timeouts and 5xx responses ([c76088d](https://github.com/telegramsjs/Telegramsjs/commit/c76088d9b92395be29df35561559e9e62d809e0a))
- **Rest:** new methods `getFileUrl`, `isLocalFile` ([c76088d](https://github.com/telegramsjs/Telegramsjs/commit/c76088d9b92395be29df35561559e9e62d809e0a))
- **ClientOptions:** new field `updateCacheMaxSize` (defaults to 1000) ([36b9bf4](https://github.com/telegramsjs/Telegramsjs/commit/36b9bf4da175209b4fd43085c76c7f89f23506a5))
- **WorkerClient:** new method `handleUpdate` ([36b9bf4](https://github.com/telegramsjs/Telegramsjs/commit/36b9bf4da175209b4fd43085c76c7f89f23506a5))

## **Bug Fixes**

- **Security:** a text field such as `caption` sent together with media was read from the disk if it matched a file path; only media fields are now treated as paths ([c76088d](https://github.com/telegramsjs/Telegramsjs/commit/c76088d9b92395be29df35561559e9e62d809e0a))
- **Security:** `login` sent `webhook.tlsOptions` with the private key to Telegram in the `setWebhook` request ([36b9bf4](https://github.com/telegramsjs/Telegramsjs/commit/36b9bf4da175209b4fd43085c76c7f89f23506a5))
- **MediaData:** objects were lost in requests with media: `replyParameters` in `send*` methods, `media` in `editMessageMedia`, `photo` in `setMyProfilePhoto`, `sticker` in `addStickerToSet`; files inside them, inside `stickers` and story `content` are now uploaded ([c76088d](https://github.com/telegramsjs/Telegramsjs/commit/c76088d9b92395be29df35561559e9e62d809e0a))
- **Message:** replies to a checklist task sent `checklistTaskId` instead of `checklist_task_id` ([b1eca8f](https://github.com/telegramsjs/Telegramsjs/commit/b1eca8f2f28cc9da9e2cd3223fbd9a932e524305))
- **BaseClient:** `once` called the listener on every event ([36b9bf4](https://github.com/telegramsjs/Telegramsjs/commit/36b9bf4da175209b4fd43085c76c7f89f23506a5))
- **BaseClient:** `deleteWebhook` ignored `dropPendingUpdates` ([36b9bf4](https://github.com/telegramsjs/Telegramsjs/commit/36b9bf4da175209b4fd43085c76c7f89f23506a5))
- **TelegramClient:** `destroy` did not close the webhook server; a partial `restOptions` no longer drops the default ones ([36b9bf4](https://github.com/telegramsjs/Telegramsjs/commit/36b9bf4da175209b4fd43085c76c7f89f23506a5))
- **PollingClient / WebhookClient:** an error in a listener no longer drops the rest of the updates or leaves the webhook request unanswered ([36b9bf4](https://github.com/telegramsjs/Telegramsjs/commit/36b9bf4da175209b4fd43085c76c7f89f23506a5))
- **BaseClient:** `updates` grew without limit and kept only the last update of a batch, the key is now `update_id` ([36b9bf4](https://github.com/telegramsjs/Telegramsjs/commit/36b9bf4da175209b4fd43085c76c7f89f23506a5))
- **BaseManager:** cached entries are updated when the cache is full, the limit is no longer exceeded by one ([c2cbfc6](https://github.com/telegramsjs/Telegramsjs/commit/c2cbfc67d3bd40f2aced7b2a26d962288791a425))
- **WorkerClient:** handle `guest_message`, it is also added to the default `allowedUpdates` ([36b9bf4](https://github.com/telegramsjs/Telegramsjs/commit/36b9bf4da175209b4fd43085c76c7f89f23506a5))
- **InputFile:** `download` throws on an HTTP error instead of returning its body ([c76088d](https://github.com/telegramsjs/Telegramsjs/commit/c76088d9b92395be29df35561559e9e62d809e0a))

## **Typings**

- Update declarations for the new options, methods and collector target ([78f2531](https://github.com/telegramsjs/Telegramsjs/commit/78f2531e25c2390a95e50ffe9a293d406e80bfb4))
- Add `stream`, `streamMessage` and `awaitMessageComponent` ([3205674](https://github.com/telegramsjs/Telegramsjs/commit/320567435d2bae5de4b8a1ebb22c892d3f42e98e))

## **Documentation**

- **README:** add an example of `chat.stream()` ([1d19ab6](https://github.com/telegramsjs/Telegramsjs/commit/1d19ab6e046317e74bb09df59233033a1659c973))

## **Breaking Changes**

- **createMessageComponentCollector:** `Message`, `MessageOrigin` and `MessageReactionUpdated` collect only the buttons under that message, `Chat` only the buttons in that chat. Call it on the message with the keyboard, or use `new InlineKeyboardCollector(client, options)` to collect everything ([b1eca8f](https://github.com/telegramsjs/Telegramsjs/commit/b1eca8f2f28cc9da9e2cd3223fbd9a932e524305))

---

# **4.16.0 - (2026-12-10)**

## **Updates**

- Support api `10.4`, `10.5`
- Bump version `@telegram.ts/types@1.34.0`

## **Features**

- **Widgets:** new methods `sendWidget`, `sendSharedWidget`, `editMessageWidgetData`, `editSharedWidgetData`, `answerWidgetQuery`; new classes `Widget`, `WidgetQuery`, `SharedWidgetQuery`; new events `widgetQuery`, `sharedWidgetQuery`
- **Message:** new fields `widget`, `tonWalletTransfer`, `paidMessagesWaived`, `writeAccessAllowed.inviter` and method `editWidgetData()`
- **ChatFullInfo:** new fields `tonWalletCard` (class `TonWalletCard`) and `shareTheme`
- **BaseClient:** new methods `setMySettings`, `getUniqueGift`, `getChatShareThemeBackdrops`, `deleteBusinessAccountGift`; `verifyUser`/`verifyChat` accept `options` with `customDescriptionParseMode` and `customDescriptionEntities`
- **ClientUser:** new fields `activeUsernames`, `inlineQueryPlaceholder` and capabilities `inlineQueryLocation`, `topicSidebar` (`getMe` now returns `BotFullInfo`)
- **MessageEntities:** new getters `bankCardNumber`, `tonAddress`
- **TextQuote:** new field `richTexts`
- **ExternalReplyInfo:** new field `widget`
- **InputMessageContentBuilder:** new methods `widget()`, `sharedWidget()`
- **ErrorCodes:** new code `WidgetNotShared`
- **Chat:** new methods `sendWidget`, `sendSharedWidget`
- **User / SharedUser:** new method `fetchProfileAudios`
- **BusinessConnection:** new method `deleteGift`
- **ClientUser:** new method `setSettings`
- **User / SharedUser / Chat / BusinessConnection:** `verify` accepts `options` with `customDescriptionParseMode` and `customDescriptionEntities`

## **Bug Fixes**

- **Chat / ChatMember:** `unban` called `banChatMember` instead of `unbanChatMember`
- **ChatShared:** add missing `sendRich` (copied from `Chat` like `send`); `verify` typings now accept `options`

## **Typings**

- Unify declaration style: inline nested types, single-line JSDoc comments

## **Breaking Changes**

- **RichBlockExpandableBlockQuotation:** field `text` replaced with `blocks`
- **Methods:** `chatId` is now optional in `send*` methods (required unless the message is sent as an ephemeral reply to a callback query); `receiver_user_id` of `EphemeralMessageParameters` is now optional

---

# **4.15.0 - (2026-10-03)**

## **Updates**

- Support api `10.0`, `10.1`, `10.2`, `10.3` [cbfe29e](https://github.com/telegramsjs/TelegramsJS/commit/cbfe29e00bded859fab6519efe5b5c2ad06c2639), [000a3eb](https://github.com/telegramsjs/TelegramsJS/commit/000a3ebd1553e29aedf0fa337d7fec4beafcb77f), [2b22972](https://github.com/telegramsjs/TelegramsJS/commit/2b22972eff4c0d3bbca540753c5d0ac32ed31451), [5f107f6](https://github.com/telegramsjs/TelegramsJS/commit/5f107f6e518e52d59d026ca1e8e3868ca467c0da)

---

# **4.14.0 - (2026-06-06)**

## **Updates**

- Support api `9.4`, `9.5`, `9.6` ([00268d1](https://github.com/telegramsjs/Telegramsjs/commit/00268d1a895644a8be654e86127837b6de6d0e36), [cf48906](https://github.com/telegramsjs/Telegramsjs/commit/cf4890611978f04aa28f0f18a30d78cfb910bace), [0f710dd](https://github.com/telegramsjs/Telegramsjs/commit/0f710dd7262dafb3ccbb25ebd2c2e5e0ec4f84bb))
- **User:** removed the check due to the introduction of (Bot-to-Bot) ([371f2ee](https://github.com/telegramsjs/Telegramsjs/commit/371f2ee0ea5fbabae9de89cb57ddf67085802cfc))

## **Bug Fixes**

- **LanguageCode:** `user.language` is not compatible with ISO 639-1 ([c19f0ee](https://github.com/telegramsjs/Telegramsjs/commit/c19f0eeec737cc7a1d156177bd28efad395901c5))
- **ManagerCached:** `fullInfo` flag will be fetched instead of being taken from the cache of the regular `User` object ([aa97e17](https://github.com/telegramsjs/Telegramsjs/commit/aa97e171e52dc2c084f19b38c70bd802bf032334))
- **Ready:** ready event no longer returns nullable `ClientUser` ([9a63d3e](https://github.com/telegramsjs/Telegramsjs/commit/9a63d3e1694e0b8d7e4062790380a8bff4b30273))

## **Features**

- **PermissionManager**: deduplicate code with base `PermissionManager` class ([e838533](https://github.com/telegramsjs/Telegramsjs/commit/e838533bf983b587b5eb2ca51deee8c37a148aea), [01f459b](https://github.com/telegramsjs/Telegramsjs/commit/01f459b0533add328eae8a5ea7e9e1b543e310de))
- **ClientUser:** replace plain fields with a `ClientCapabilities` class ([0f710dd](https://github.com/telegramsjs/Telegramsjs/commit/0f710dd7262dafb3ccbb25ebd2c2e5e0ec4f84bb))
- **KeyboardBuilder:** `equals` deep property comparison ([07de1b9](https://github.com/telegramsjs/Telegramsjs/commit/07de1b9079c877c6c862020b9b4c5323a8b21d33))

## **Typings**

- **Remove private members from typings** ([c7e6ef7](https://github.com/telegramsjs/Telegramsjs/commit/c7e6ef742613f206b7ad364e8473ad9d3f49981b))
- **Collector:** normalize `lastCollectedAt` to `Date | null` ([f6c50ef](https://github.com/telegramsjs/Telegramsjs/commit/f6c50ef078431bda17cade31095c83fefdf408aa))
- **KeyboardButtonRequestUsers:** correct fields `user_is_premium` ([5c98de3](https://github.com/telegramsjs/Telegramsjs/commit/5c98de38373afebf7e299e724d4e7ff42270c86a))

---

# **4.13.1 - (2026-01-14)**

## **Bug Fixes**

- **BaseClient:** correct method `sendMessageDraft` ([df555ec](https://github.com/telegramsjs/Telegramsjs/commit/df555ec5f55dd55e009f3de9bcc10036a781f7ca))

---

# **4.13.0 - (2026-01-02)**

## **Updates**

- **Support for API 9.3** ([0a4525d](https://github.com/telegramsjs/Telegramsjs/commit/0a4525d5203f4b0880e70a4e1430f8fee1c0c4e9))

---

# **4.12.0 - (2025-12-29)**

## **Updates**

- Bump version `@telegram.ts/formatters@2.1.0` ([v2.1.0](https://github.com/telegramsjs/formatters))
  - Major release
  - Bump version `typescript@5.9.3`
  - Bump version `@telegram.ts/types@1.24.0` (`MessageEntity` add `languageCode` union type)

## **Bug Fixes**

- **MediaData:** parsing inside array fields `cover` and `thumbnail` ([3a3bb6a](https://github.com/telegramsjs/Telegramsjs/commit/3a3bb6ab470191f5afbde0c0d3212de896fec3c2))

## **Refactor**

- **Array:** use `Collection` instead of Array ([8c36298](https://github.com/telegramsjs/Telegramsjs/commit/8c36298080442b93cd89941a0e591f2d377f601f))
- **MessageEntities:** add `languageCode` union type ([457959c](https://github.com/telegramsjs/Telegramsjs/commit/457959c6ce531ca4318fb4cf0213897e8bcf2e61))
- **Symbol.iterator:** refactored to a unified style ([846b90d](https://github.com/telegramsjs/Telegramsjs/commit/846b90df8de01bbc2ad4b1ac2c4bc3b6f8d1f459))

## **Typings**

- **TransactionPartner:** fix find module `Chat` ([db7d3af](https://github.com/telegramsjs/Telegramsjs/commit/db7d3af6e01d9cc0857cc699b40b697a8a9d7ed7))
- **Markup:** fix unused `@param` warnings in signatures ([2905ef4](https://github.com/telegramsjs/Telegramsjs/commit/2905ef446d223f1ddd4c5039c9dc488a35333065))

---

# **4.11.0 - (2025-12-15)**

## **Updates**

- Bump version `typescript@5.9.3` ([08a29e9](https://github.com/telegramsjs/Telegramsjs/compare/66b98b88325a...2d2221cd7a7d))
- Bump version `@telegram.ts/collection@2.0.0` ([08a29e9](https://github.com/telegramsjs/Telegramsjs/compare/66b98b88325a...2d2221cd7a7d))
  - Bump version `typescript@5.9.3`
  - Major release (feature parity with [`@discordjs/collection`](https://github.com/discordjs/discord.js/tree/main/packages/collection))

## **Features**

- **TelegramClient:** resolve `login` timing issue with async ready handling ([39726ee](https://github.com/telegramsjs/Telegramsjs/commit/39726ee189b1575e0200763c0245179dd3ec5d62))
- **BaseManager:** allow fetch via resolved chat object ([fe95849](https://github.com/telegramsjs/Telegramsjs/commit/fe95849120b89c39d37050c1db4e747552a5bbb4))
- **BaseManager:** fetches multiple users or chats at once ([19180de](https://github.com/telegramsjs/Telegramsjs/commit/19180de54a9564417f9be5448b819bdcd69f5ce9))

## **Typings**

- **ChatManager:** correct name parameters ([a874d79](https://github.com/telegramsjs/Telegramsjs/commit/a874d7942194c44229856a8fc4111245f0113c93))
- **BaseManager:** add `UserResolvable` and `ChatResolvable` typings ([49a57ad](https://github.com/telegramsjs/Telegramsjs/commit/49a57ad6cdb550616ef60de39e49b03b5008c69b))

---

# **4.10.1 - (2025-08-24)**

## **Updates**

- Bump version `typescript@5.8.3` ([3c5a444](https://github.com/telegramsjs/Telegramsjs/commit/3c5a444efbe2dfb88f357d5ff5f9854a64553fcd))

## **Typings**

- **WebhookClient:** return type `close` methods ([53e4c19](https://github.com/telegramsjs/Telegramsjs/commit/53e4c19605cd86c84ac86698359579cc88ec0f15))

---

# **4.10.0 - (2025-08-24)**

## **Updates**

- **Support for API 9.1 and 9.2** ([5683cbf](https://github.com/telegramsjs/Telegramsjs/commit/5683cbf938a86dd3d90b7927a32e21549540bc09))
- **InputChecklistBuilder:** add builder for creating checklist inputs ([69f9e79](https://github.com/telegramsjs/Telegramsjs/commit/69f9e79044cc49dbb79132b9d9cb970a2e4bee11))
- **WebhookClient:** processing response from Telegram ([f204610](https://github.com/telegramsjs/Telegramsjs/commit/f204610b120cfcff24155c4d3f6787af1a1f7c46))
- **package.json:** add `safe-compare` types ([5bb6c07](https://github.com/telegramsjs/Telegramsjs/commit/5bb6c070f8b085a25307db2020c0f7dc08fde87a))

## **Refactor**

- **Gift:** rename `sendGift` method to `send` ([b74d139](https://github.com/telegramsjs/Telegramsjs/commit/b74d139d817a63b0a12d97a0f902be6da4a9dd9e))
- **kickChatMember:** delete deprecated methods ([8da75ef](https://github.com/telegramsjs/Telegramsjs/commit/8da75efd1cb8846866a7082213567b1d47a984e1))
- **WebhookClient:** simplify `webhookFilter` logic and add token check ([a075c81](https://github.com/telegramsjs/Telegramsjs/commit/a075c814b4e2df1251e09596d51d89d8dd6fe71d))

## **Bug Fixes**

- **WorkerClient:** corrent `ChatDelete` event name ([86a2433](https://github.com/telegramsjs/Telegramsjs/commit/86a2433d045cfd4b2cce7aa6449319f7e1e8f50b))
- **WorkerClient:** type in the name `worket` ([5ff4122](https://github.com/telegramsjs/Telegramsjs/commit/5ff4122d6c98ed5b5e3d2385916276aa79f3f7b1))
- **WebhookClient:** async `close` now waits for server shutdown ([e2605d8](https://github.com/telegramsjs/Telegramsjs/commit/e2605d8717a3d039b818d308d42a2f642dbaf581))

## **Typings**

- Fix build `#private` fields ([c1dcc8d](https://github.com/telegramsjs/Telegramsjs/commit/c1dcc8d92fd3269196a3ec516d3e868f9e10b0bb))

---

# **4.9.0 - (2025-05-10)**

## **Updates**

- **Support for API 9.0** ([1d6b075](https://github.com/telegramsjs/Telegramsjs/commit/1d6b075eed9ea2bd0ac2a001c2d7febfc6276cff))

---

# **4.8.2 - (2025-02-22)**

## **Bug Fixes**

- **BaseClient:** `createForumTopic` params not found ([cd6724e](https://github.com/telegramsjs/Telegramsjs/commit/cd6724ea70271c9d025002005a7b0b9cf1a92eab)) ([#46](https://github.com/telegramsjs/Telegramsjs/issues/46))

---

# **4.8.1 - (2025-02-12)**

## **Updates**

- **ChatFullInfo:** add the missing property `giftSendingEnabled` ([3894c50](https://github.com/telegramsjs/Telegramsjs/commit/3894c500ba7ce44fb32b94d998384bc90945a0e3))

---

# **4.8.0 - (2025-02-12)**

## **Bug Fixes**

- **tsconfig.test.json:** `esModuleInterop` enable ([0cb33c6](https://github.com/telegramsjs/Telegramsjs/commit/0cb33c65467b96c5a851e80435c68c309c6e1ff6))

## **Updates**

- **Support for API 8.3** ([df8dbcc](https://github.com/telegramsjs/Telegramsjs/commit/df8dbccf2ee6f64d97a1613d4d7f6c2e6b848024))

## **Features**

- **MediaData:** custom filename for media content ([f8a18ae](https://github.com/telegramsjs/Telegramsjs/commit/f8a18ae9b16b5bef0f20d990d28a05c6401a661f))

---

# **4.7.1 - (2025-01-16)**

## **Bug Fixes**

- **ReactionCollector:** array mutation ([01ebd49](https://github.com/telegramsjs/Telegramsjs/commit/01ebd49341fd6b92f24bd3ba2cf8e138b64c617d))

## **Updates**

- **MediaData:** auto-detects file extensions ([0049e20](https://github.com/telegramsjs/Telegramsjs/commit/0049e20488ad1f6e9f463206bd71b3d2cb307181))

---

# **4.7.0 - (2025-01-02)**

## **Updates**

- Support for API 8.2 ([e38f043](https://github.com/telegramsjs/Telegramsjs/commit/e38f04392110a1505a6abb0d47cf140f262b419e))

## **Typings**

- **SharedUser:** missing description for `setEmojiStatus` ([f2ea7ff](https://github.com/telegramsjs/Telegramsjs/commit/f2ea7ff412a3abe280b1e04cd0910d6ab7ee3b1f))

---

# **4.6.0 - (2024-12-4)**

## **Bug Fixes**

- **Collector:** type annotations for the second parameter ([03dd326](https://github.com/telegramsjs/Telegramsjs/commit/03dd326f36b4753e456f9e2201f8bf971bd9d5bc)).

## **Updates**

- **Support for API 8.1** ([8b2bb08](https://github.com/telegramsjs/Telegramsjs/commit/8b2bb080deebaf2da11cbdb88e7031c2c254d4eb)).
- `removeComments` parameter (to reduce package size) ([430f34d](https://github.com/telegramsjs/Telegramsjs/commit/430f34d226144258a72b4ce495a56222d189b602)).

---

# **4.5.0 - (2024-11-20)**

## **Bug Fixes**

- **InputFile:** fixed field names and argument validation ([f05bf32](https://github.com/telegramsjs/Telegramsjs/commit/f05bf32f1093c9c5fa18e169a21adea279918abb)).
- **WebhookClient:** resolved duplicate triggering of the `ready` event ([a820d97](https://github.com/telegramsjs/Telegramsjs/commit/a820d975a5cadf7a74c3df77677b1d372b382f8f)).
- **getStarTransactions:** typings returned value `StarTransactions` ([165eb5c](https://github.com/telegramsjs/Telegramsjs/commit/165eb5cc975c9f7202cfeb24ee9315bc24d69ae2)).
- **InlineKeyboardBuilder:** at least one optional field is required ([fc38ccb](https://github.com/telegramsjs/Telegramsjs/commit/fc38ccbcd34362f24cf66046b9c728f2e01ea97b)).
- **Version:** missing type annotations ([d48f78f](https://github.com/telegramsjs/Telegramsjs/commit/d48f78fd4a80cb056c0bad1ee0014447b37eae1c)).

## **Features**

- **VideoChatParticipantsInvited:** add `Symbol.iterator` for users ([84ed997](https://github.com/telegramsjs/Telegramsjs/commit/84ed997669b78818b99f54e0f9bf1335b3574c52)).
- **GiveawayWinners:** add `Symbol.iterator` for winners ([7a566e2](https://github.com/telegramsjs/Telegramsjs/commit/7a566e274ef1fe0a65c616201712553d8ff2ce94)).
- **StarTransactions:** add `Symbol.iterator` for transactions ([4dea43e](https://github.com/telegramsjs/Telegramsjs/commit/4dea43ed366e434cae987d5534eb162faa7795ff)).
- **Chat:** add `getUserBoosts` method ([d48d0ca](https://github.com/telegramsjs/Telegramsjs/commit/d48d0ca5824c515f268d25153bc67405c27ae7e4)).
- **User:** add `getChatBoosts` method ([2d70754](https://github.com/telegramsjs/Telegramsjs/commit/2d707542d780987e21420f693ac9b4eda1c51b22)).
- **ClientUser:** add `fetchStarTransactions` method ([d106fbc](https://github.com/telegramsjs/Telegramsjs/commit/d106fbc5261168606bee753e45e65257b16a4f8c)).
- **ChatShared:** add new methods ([de09b20](https://github.com/telegramsjs/Telegramsjs/commit/de09b2075a328082ce3dce5f12e712e6e6e87c50)).
- **SharedUser:** add `fetch`, `send`, `sendGift`, `saveInlineMessage`, `setStarSubscription`, `getChatBoosts` and `equals` method ([28117c1](https://github.com/telegramsjs/Telegramsjs/commit/28117c1f8364f21307ef612e8e74a7d7c3abc8fe))
- **fetch:** add `fullInfo` options ([8da3c51](https://github.com/telegramsjs/Telegramsjs/commit/8da3c51abb1cc1b84c74c8314a0a1833cf26d72f)).
- **ClientUser:** add fetch options ([23ac1ae](https://github.com/telegramsjs/Telegramsjs/commit/23ac1ae8a013c8cc3b17f15c9be9374ea5417349)).
- **InputFile:** add `fetch` method ([1a1456b](https://github.com/telegramsjs/Telegramsjs/commit/1a1456b4dc6dad0bc583ea2352c71aee16edb2a8)).

## **Refactor**

- **Array:** converted some fields to `Collections` for improved data handling of large arrays ([9fc6037](https://github.com/telegramsjs/Telegramsjs/commit/9fc6037dad2233978ba71ab132a0a6800a6b9c43)).
- **Collection:** introduced `ReadonlyCollection` to prevent mutation of essential data ([73a76f4](https://github.com/telegramsjs/Telegramsjs/commit/73a76f41271deae303e5cd53bc2bbb1105950bd2)).
- **TelegramClient:** `user` field now supports `null` values ([cb49cf3](https://github.com/telegramsjs/Telegramsjs/commit/cb49cf37f9b1919dba66d3562baf95acd1b9b4d4)).
- **disconnect:** now triggers even when using the `error` event ([86186ce](https://github.com/telegramsjs/Telegramsjs/commit/86186ce42288f7c317b186a483f7118518159692)).
- **errorHandler:** update error handling logic ([f47e03b](https://github.com/telegramsjs/Telegramsjs/commit/f47e03bb2f12d78c8bc0a0119aca4fb893fac5ea)).
- **Fetch data**: data retrieval logic ([3b978ee](https://github.com/telegramsjs/Telegramsjs/commit/3b978eed6a528d17743f584ef7688f30ad36cd1d)).
- **Prefix names:** all methods for struct classes prefixed with `get` have been changed to `fetch` ([5619dd1](https://github.com/telegramsjs/Telegramsjs/commit/5619dd1b87370ec6a21803e28b0ed2e1abe6ab8f)).

## **Updates**

- **Support for API 8.0** ([cec95aa](https://github.com/telegramsjs/Telegramsjs/commit/cec95aad043575dbebb653a2262558e0f8aa5283)).
- **InputFile:** fix handling for **download** parameters to use class instances ([f32fb75](https://github.com/telegramsjs/Telegramsjs/commit/f32fb755fd564f3b224a190d8a9602a1384bd2d7)).
- **InputFile:** add fallback to fetch if `filePath` is missing ([1ac66f2](https://github.com/telegramsjs/Telegramsjs/commit/1ac66f23bf65d47d8941d5d8d8d525f79f7355ab)).
- Bump version of `@telegram.ts/types` to `1.18.2` ([04d68de](https://github.com/telegramsjs/Telegramsjs/commit/04d68de607fcf3a5544bc3f705b9d83df039df18)).

---

# **4.4.0 - (2024-11-01)**

## **Bug Fixes**

- Request params for `fetch` ([6d2f5cd](https://github.com/telegramsjs/Telegramsjs/commit/6d2f5cdd56484791ad0dca212da4e8baf89d9cf9))
- Array media to send https ([2957827](https://github.com/telegramsjs/Telegramsjs/commit/29578271c3c687fde71691047895d2823e3125ca), [6589ee2](https://github.com/telegramsjs/Telegramsjs/commit/6589ee2cbedd4cd4ea0f2d0f62ec2bffbc086b4e))
- **Collector:** returns value for `asyncIterator` ([184070e](https://github.com/telegramsjs/Telegramsjs/commit/184070e23844dc4d1491498b50a6e08ca9170af4))
- **ChosenInlineResult:** `inlineMessageId` optional. Remove `answerQuery` ([35780d5](https://github.com/telegramsjs/Telegramsjs/commit/35780d5c39b788bb83b7b80951c4379f6dafac6e))
- **MediaData:** JSON fields parsing ([5e021fc](https://github.com/telegramsjs/Telegramsjs/commit/5e021fc31e8a19fd0e2be7a7f55699382bca8121))

## **Features**

- Add events `rawUpdates` ([e92e0f1](https://github.com/telegramsjs/Telegramsjs/commit/e92e0f1de1a50eb1827b8542aa68c3e58b28cc21))
- Add send media parameters for `send` method ([014c3a3](https://github.com/telegramsjs/Telegramsjs/commit/014c3a3432d4c790b4d6a2a5336463c328f2f8c3))
- **Poll:** add `close` ([9a676ad](https://github.com/telegramsjs/Telegramsjs/commit/9a676ad82ba6c71730c55eb77522b08a5af9e0e2))
- **TelegramClient:** add `Symbol.asyncDisponse` ([37a5a6a](https://github.com/telegramsjs/Telegramsjs/commit/37a5a6a2b70f4a92e5e3192ae34107556c64f618))
- **BusinessConnection:** add `send` ([bfa535d](https://github.com/telegramsjs/Telegramsjs/commit/bfa535db577e533709e1161e05dbddc72016985e))
- **BaseManager:** add filter for cache ([10a9178](https://github.com/telegramsjs/Telegramsjs/commit/10a91786bce728806a0def7ea605ee4e19934902))
- **InlineQuery:** add `answerQuery` ([35780d5](https://github.com/telegramsjs/Telegramsjs/commit/35780d5c39b788bb83b7b80951c4379f6dafac6e))
- **Collector:** events car now acept asynchronous functions ([96aaea6](https://github.com/telegramsjs/Telegramsjs/commit/96aaea668eb62dd80114c00f2f8cf8fdb1f39636))
- **ReactionCollector:** the `users` fields must now be an array ([96aaea6](https://github.com/telegramsjs/Telegramsjs/commit/96aaea668eb62dd80114c00f2f8cf8fdb1f39636))
- **KeyboardBuilder, InlineKeyboardBuilder:** Add `combine`, `toJSON` ([969333c](https://github.com/telegramsjs/Telegramsjs/commit/969333cdfa3a589be9e46c6a0673a44154cf31dd))
- **KeyboardBuilder:** add now check `equals` ([969333c](https://github.com/telegramsjs/Telegramsjs/commit/969333cdfa3a589be9e46c6a0673a44154cf31dd))
- **KeyboardBuilder:** some fields became optional ([e2d3ea5](https://github.com/telegramsjs/Telegramsjs/commit/e2d3ea553ba883d3e0919cbfe0670456cd324082))
- Add helpers classes `InputMessageContentBuilder`, `InlineQueryResultBuilder`, `InlineQueryResultCachedBuilder` ([b1520f3](https://github.com/telegramsjs/Telegramsjs/commit/b1520f3ec9360e90ef32099ebc3bec5ec7fc36ac))

## **Refactor**

- **Support api 7.11** ([7169314](https://github.com/telegramsjs/Telegramsjs/commit/716931437f15b5a630f6c8c162d4375e3b58bf8d))
- Convert individual parameters to object structure ([a772144](https://github.com/telegramsjs/Telegramsjs/commit/a7721447d7450bb20eba9266944731b62f35d26b))
- `Symbol.iterator` to some classes ([e7f0193](https://github.com/telegramsjs/Telegramsjs/commit/e7f01933f06897d7f98ff4f51e98424dfdf406d5))
- Add `languageCode` type ([9d8c19f](https://github.com/telegramsjs/Telegramsjs/commit/9d8c19f7351a2b0ac00d94c99565365cff9a23f7))
- `InlineKeyboard` renamed `InlineKeyboardBuilder` and `Keyboard` renamed `KeyboardBuilder` ([b1520f3](https://github.com/telegramsjs/Telegramsjs/commit/b1520f3ec9360e90ef32099ebc3bec5ec7fc36ac))

## **Typings**

- Fix parameters for `linkPreviewOptions` ([e756585](https://github.com/telegramsjs/Telegramsjs/commit/e756585e7a8ed4afb8b518ec7f0f3cbeb4442f34))
