import { randomInt } from "node:crypto";
import { setTimeout, clearTimeout } from "node:timers";
import { Events } from "../Constants";
import { HTTPResponseError } from "../../errors/HTTPResponseError";
import type { MethodParameters } from "../../types";
import type { Message } from "../../structures/message/Message";
import type { BaseClient } from "../../client/BaseClient";
import type { TelegramClient } from "../../client/TelegramClient";
import type { MessageGenerationStopped } from "../../structures/MessageGenerationStopped";

const MAX_TEXT_LENGTH = 4096;

type MessageStreamSource = AsyncIterable<string> | Iterable<string>;

interface IMessageStreamOptions extends Omit<
  MethodParameters["sendMessage"],
  "text" | "chatId" | "entities"
> {
  /** Minimum time in milliseconds between updates of the draft. Defaults to 500. */
  interval?: number;
  /** Pass False to hide the button that stops the generation. The button needs `stopped_message_generation` in `allowedUpdates`. Defaults to True. */
  canStop?: boolean;
}

interface IMessageStreamResult {
  /** The whole received text. */
  text: string;
  /** The sent messages, several if the text is longer than 4096 characters. */
  messages: (Message & { content: string })[];
  /** True, if the user stopped the generation. */
  stopped: boolean;
}

/**
 * Finds where to cut a long text: after a line break or a space if possible, never inside a surrogate pair.
 */
function findCut(text: string): number {
  for (const separator of ["\n", " "]) {
    const index = text.lastIndexOf(separator, MAX_TEXT_LENGTH - 1);
    if (index >= MAX_TEXT_LENGTH / 2) return index + 1;
  }
  const code = text.charCodeAt(MAX_TEXT_LENGTH - 1);
  return code >= 0xd800 && code <= 0xdbff
    ? MAX_TEXT_LENGTH - 1
    : MAX_TEXT_LENGTH;
}

/**
 * Shows the text in a draft while it is being generated, then sends it as a regular message.
 * @param client - The client that sends the message.
 * @param target - The chat, drafts are shown only in private chats.
 * @param source - The pieces of the text.
 * @param options - The options of the stream and of the sent message.
 */
async function streamMessage(
  client: TelegramClient | BaseClient,
  target: { chatId: string; isPrivate: boolean },
  source: MessageStreamSource,
  options: IMessageStreamOptions = {},
): Promise<IMessageStreamResult> {
  const {
    interval = 500,
    canStop = true,
    replyMarkup,
    replyParameters,
    ...messageOptions
  } = options;
  const { chatId } = target;
  const result: IMessageStreamResult = {
    text: "",
    messages: [],
    stopped: false,
  };

  let buffer = "";
  let shownText = "";
  let draftId = randomInt(1, 2 ** 31);
  let draftsEnabled = target.isPrivate;
  let paused = false;
  let nextDraftAt = 0;
  let timer: NodeJS.Timeout | null = null;
  let pendingDraft: Promise<void> | null = null;

  const sendDraft = async (): Promise<void> => {
    const text = buffer.slice(0, MAX_TEXT_LENGTH);
    nextDraftAt = Date.now() + interval;
    shownText = text;
    try {
      await client.sendMessageDraft({
        chatId,
        draftId,
        text,
        canStop,
        keepOnStop: true,
        ...(messageOptions.messageThreadId !== undefined && {
          messageThreadId: messageOptions.messageThreadId,
        }),
      });
    } catch (err) {
      if (!(err instanceof HTTPResponseError)) return;
      const retryAfter = err.parameters?.retry_after;
      if (retryAfter) nextDraftAt = Date.now() + retryAfter * 1000;
      else if (Number(err.code) < 500) draftsEnabled = false;
    }
  };

  const scheduleDraft = (): void => {
    if (!draftsEnabled || paused || timer || pendingDraft) return;
    if (!buffer.trim() || buffer.slice(0, MAX_TEXT_LENGTH) === shownText) {
      return;
    }
    timer = setTimeout(
      () => {
        timer = null;
        pendingDraft = sendDraft().then(() => {
          pendingDraft = null;
          scheduleDraft();
        });
      },
      Math.max(0, nextDraftAt - Date.now()),
    );
  };

  const settleDrafts = async (): Promise<void> => {
    paused = true;
    if (timer) clearTimeout(timer);
    timer = null;
    await pendingDraft;
    paused = false;
  };

  const sendPart = async (text: string, isLast: boolean): Promise<void> => {
    if (!text.trim()) return;
    const params: MethodParameters["sendMessage"] = {
      ...messageOptions,
      chatId,
      text,
      ...(replyParameters &&
        result.messages.length === 0 && { replyParameters }),
      ...(replyMarkup && isLast && { replyMarkup }),
    };
    try {
      result.messages.push(await client.sendMessage(params));
    } catch (err) {
      if (
        !params.parseMode ||
        !(err instanceof HTTPResponseError) ||
        !/can't parse entities/i.test(err.description)
      ) {
        throw err;
      }
      delete params.parseMode;
      result.messages.push(await client.sendMessage(params));
    }
  };

  let stop = () => {};
  const stopSignal = new Promise<null>((resolve) => {
    stop = () => {
      result.stopped = true;
      resolve(null);
    };
  });
  const onStopped = (update: MessageGenerationStopped) => {
    if (update.draftId === draftId && update.chat.id === chatId) stop();
  };

  client.incrementMaxListeners();
  client.on(Events.MessageGenerationStopped, onStopped);

  const iterator: AsyncIterator<string> | Iterator<string> =
    Symbol.asyncIterator in source
      ? (source as AsyncIterable<string>)[Symbol.asyncIterator]()
      : (source as Iterable<string>)[Symbol.iterator]();
  let finished = false;

  try {
    while (!result.stopped) {
      const next = Promise.resolve(iterator.next());
      next.catch(() => {});
      const piece = await Promise.race([next, stopSignal]);
      if (!piece) break;
      if (piece.done) {
        finished = true;
        break;
      }

      result.text += piece.value;
      buffer += piece.value;

      while (buffer.length > MAX_TEXT_LENGTH) {
        await settleDrafts();
        const cut = findCut(buffer);
        await sendPart(buffer.slice(0, cut), false);
        buffer = buffer.slice(cut);
        shownText = "";
        draftId = randomInt(1, 2 ** 31);
      }
      scheduleDraft();
    }

    await settleDrafts();
    await sendPart(buffer, true);
    return result;
  } finally {
    draftsEnabled = false;
    if (timer) clearTimeout(timer);
    client.off(Events.MessageGenerationStopped, onStopped);
    client.decrementMaxListeners();
    if (!finished) {
      Promise.resolve(iterator.return?.()).catch(() => {});
    }
  }
}

export {
  streamMessage,
  type MessageStreamSource,
  type IMessageStreamOptions,
  type IMessageStreamResult,
};
