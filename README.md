<div align="center">
  <h1>Telegramsjs</h1><br>
  <img src="https://raw.githubusercontent.com/Sempai-07/Telegramsjs/main/docs/avatar.png"><br>

[![Bot API](https://img.shields.io/badge/Bot%20API-v.10.5-00aced.svg?style=flat-square&logo=telegram)](https://core.telegram.org/bots/api)
[![NPM Version](https://img.shields.io/npm/v/telegramsjs.svg?maxAge=3600)](https://www.npmjs.com/package/telegramsjs)
[![NPM Downloads](https://img.shields.io/npm/dt/telegramsjs.svg?maxAge=3600)](https://www.npmjs.com/package/telegramsjs)

</div>

## About

`telegramsjs` is a powerful [Node.js](https://nodejs.org) module that allows you to easily interact with the
[Telegram API](https://core.telegram.org/bots).

- Object-oriented
- Predictable abstractions
- Performant
- 100% coverage of the Telegram API

## Installation

```sh
npm install telegramsjs
yarn add telegramsjs
bun add telegramsjs
```

Deno ([JSR](https://jsr.io/@telegramts/telegramsjs)):

```bash
deno add jsr:@telegramts/telegramsjs
```

```ts
import { TelegramClient } from "jsr:@telegramts/telegramsjs";
```

## Support the Project 💖

> Support the developer with a cup of tea—after all, solo covers the package.  
> [☕ Buy me a coffee](https://send.monobank.ua/jar/AXsVZde3Lc)

### Optional packages

- **[@telegram.ts/collection](https://github.com/telegramsjs/collection)**: Collection utilities for `TelegramsJS`.
- **[@telegram.ts/types](https://github.com/telegramsjs/types)**: `TypeScript` types for Telegram API objects.
- **[@telegram.ts/formatters](https://github.com/telegramsjs/formatters)**: Formatters for text and messages in `TelegramsJS`.

## Example usage

Install telegramsjs:

```sh
npm install telegramsjs
yarn add telegramsjs
bun add telegramsjs
```

Afterwards we can create a quite simple example bot:

```js
// ECMAscript/TypeScript
import {
  TelegramClient,
  InlineKeyboardBuilder,
  MarkupStyles,
} from "telegramsjs";
// CommonJS
const {
  TelegramClient,
  InlineKeyboardBuilder,
  MarkupStyles,
} = require("telegramsjs");

const client = new TelegramClient("TELEGRAM_BOT_TOKEN");

client.on("ready", async ({ user }) => {
  await user.setCommands([
    {
      command: "/start",
      description: "Starting command",
    },
  ]);

  if (user.capabilities.allow("joinGroups")) {
    console.log("The bot has permission to be added to other groups. 🔓");
  }
  
  console.log(`Bot @${user.username} is the ready status!`);

});

client.on("message", async (msg) => {
  if (!msg.content) return;

  if (msg.content === "/menu" || msg.content === "/start") {
    const menu = new InlineKeyboardBuilder()
      .text("Pay", "menu_pay", {
        style: MarkupStyles.Green,
        icon: "5463122435425448565",
      })
      .text("Rules", "menu_rules", {
        style: MarkupStyles.Danger,
        icon: "5465154440287757794",
      })
      .row()
      .text("Home", "menu_home", {
        style: MarkupStyles.Primary,
        icon: "5253997076169115797",
      });

    await msg.chat.send("Panel for payment", {
      replyMarkup: menu,
    });
  }

  if (msg.content.startsWith("/tag")) {
    if (!msg.chat.isSupergroup()) {
      return msg.reply(`Changing your nickname is only available in groups.`);
    }

    const [, newTag] = msg.content.split(" ");

    try {
      await msg.member.setTag(newTag);
      return msg.chat.send(
        `${msg.author.firstName} Your custom tag has been changed to: ${newTag}`,
      );
    } catch (err) {
      console.log(err);

      return msg.chat.send("Error when changing custom tag.");
    }
  }
});

client.login();
```

### Message events

Each kind of message has its own event, so a `message` listener gets only messages of private chats and groups:

| Event                                      | Fires on                                                     |
| ------------------------------------------ | ------------------------------------------------------------ |
| `message`, `messageUpdate`                 | new and edited messages in private chats and groups          |
| `channelPost`, `channelPostUpdate`         | new and edited posts in channels                             |
| `businessMessage`, `businessMessageUpdate` | new and edited messages of a connected business account      |
| `guestMessage`                             | messages that mention the bot in a chat it isn't a member of |

```js
client.on("channelPost", (post) => console.log(post.chat.title, post.content));
```

With polling, `business_message` and `edited_business_message` aren't requested by default. Add them to `allowedUpdates`:

```js
const { DefaultPollingParameters } = require("telegramsjs");

client.login({
  polling: {
    allowedUpdates: [
      ...DefaultPollingParameters.allowedUpdates,
      "business_message",
      "edited_business_message",
    ],
  },
});
```

Message collectors work in every kind of chat.

### Webhook and `secretToken`

`secretToken` proves that a webhook request came from Telegram: Telegram sends it in a header of every request, and the library answers `403` to requests without it. Otherwise anyone who knows the address could send fake updates to the bot, for example on behalf of its admin.

`login()` generates a random token on every start, so you don't have to set anything:

```js
client.login({
  webhook: {
    url: "https://example.com/telegram",
    port: 3000, // the local port behind a reverse proxy
  },
});
```

Set your own token if several processes of the bot receive updates: with random tokens only the last started one would accept them.

With your own server, for example Express, there is no `login()`. Pass the same token to `setWebhook` and `createWebhookCallback`, without it the callback accepts requests from anyone and prints a warning:

```js
const http = require("node:http");

const path = "/telegram";
const secretToken = process.env.WEBHOOK_SECRET;

const callback = await client.webhook.createWebhookCallback(undefined, {
  path,
  secretToken,
});
http.createServer(callback).listen(3000);

await client.setWebhook({ url: `https://example.com${path}`, secretToken });
```

A token is 1-256 characters long: `A-Z`, `a-z`, `0-9`, `_` and `-`. Create one with this command and keep it out of the code, like the bot token:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

### Handling errors

An error thrown in an event listener of the client or of a collector, including an async one, is passed to the `error` event. Without an `error` listener it ends the process:

```js
client.on("error", (err) => {
  console.error(err);
});
```

Network errors of polling and of the webhook server don't end the process: they go to the `error` event, or are printed as a warning without an `error` listener, and polling retries with a growing pause. If the bot can't start, for example the token is invalid or the port is busy, `login()` rejects:

```js
client.login().catch((err) => {
  console.error("Failed to start the bot", err);
  process.exit(1);
});
```

### Shutting down

`client.destroy()` stops receiving updates, waits for the async event listeners that are still running, saves the offset so Telegram doesn't send the handled updates again, and then closes the connections. Pass `timeout` to stop waiting after some time:

```js
process.once("SIGTERM", async () => {
  await client.destroy({ timeout: 10_000 });
  process.exit(0);
});
```

### Not losing updates on a crash

By default polling confirms an update as soon as its listeners have started, so if the process crashes in the middle of an async listener, the update is lost. With `atLeastOnce` an update is confirmed only after its async listeners have finished, and Telegram sends the interrupted ones again after a restart:

```js
client.login({ polling: { atLeastOnce: true } });
```

- An update can arrive twice, for example if the process crashed right before the confirmation. Make important actions, such as payments, safe to repeat.
- A listener that failed counts as finished if there is an `error` listener.
- Only promises returned by the listeners are awaited: `await` the work inside them.
- Telegram keeps at most 100 updates in flight: if a listener never finishes, polling stops after 100 updates and prints a warning. Always pass `time` to collectors that you wait for.

### Streaming generated text

`chat.stream()` shows a text while it is being generated, for example an answer of an AI model, and then sends it as a regular message:

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Yield only the new piece of the text, not the whole text again
async function* generate() {
  const text = "This text appears piece by piece, like an answer of an AI model.";
  for (const word of text.split(" ")) {
    await sleep(200);
    yield word + " ";
  }
}

client.on("message", async (msg) => {
  if (msg.content !== "/stream") return;

  try {
    const { text, messages, stopped } = await msg.chat.stream(generate(), {
      interval: 700, // update the draft at most once per 700 ms
      canStop: true, // show the button that stops the generation
    });

    console.log(text, messages.length, stopped);
  } catch (err) {
    console.error(err);
  }
});
```

The growing text is visible only in private chats and requires the forum topic mode of the bot. Otherwise, only the final message is sent.

### Sending files

A string is always sent to Telegram as is: a `file_id` of a file on the Telegram servers or an HTTP URL. The library never reads a string from the disk, so a text from a user can't make the bot upload a file of your server.

To upload a local file, pass it explicitly:

```js
const fs = require("node:fs");

// file_id or URL
await chat.sendPhoto("AgACAgIAAxkBAAIB...");
await chat.sendPhoto("https://example.com/cat.jpg");

// local file: the path is read only inside source.media
await chat.sendPhoto({ source: { media: "./cat.jpg" } });
await chat.sendDocument({ source: { media: "./report.pdf", filename: "June.pdf" } });

// stream, Buffer, Blob or ArrayBuffer
await chat.sendDocument(fs.createReadStream("./report.pdf"));
await chat.sendVoice(fs.readFileSync("./voice.ogg"));
```

The same works in media groups, `thumbnail`, `cover` and other media fields. If the file in `source.media` does not exist, the request fails with the `FILE_NOT_FOUND` error instead of sending the path as a `file_id`. Only the name of the file, not its full path, is sent to Telegram.

## Documentation

For more information and detailed documentation, please visit the [documentation](https://telegramsjs.dev/).

## Contributions

We welcome contributions to the development of `Telegramsjs`! If you have any ideas or suggestions, please visit the [Official Support Server](https://discord.gg/j8G7jhHMbs) or the [Official Telegram Group](https://t.me/sempaika_telegramsjs).

## Example

For a comprehensive example of using the library, please refer to the GitHub page.

## License

`Telegramsjs` is available under the MIT license. For more information, please refer to the [LICENSE](https://github.com/Sempai-07/Telegramsjs/blob/main/LICENSE) file.
