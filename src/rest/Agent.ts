import { Agent as HttpAgent } from "node:http";
import { Agent as HttpsAgent } from "node:https";

const agentOptions = {
  keepAlive: !("Deno" in globalThis),
  keepAliveMsecs: 10000,
};
const httpAgent = new HttpAgent(agentOptions);
const httpsAgent = new HttpsAgent(agentOptions);

/**
 * Selects the shared keep-alive agent by the protocol of the URL, a local Bot API server works over HTTP.
 * @param parsedUrl - The URL of the request.
 * @returns The agent for the request.
 */
function defaultAgent(parsedUrl: { protocol?: string | null }) {
  return parsedUrl.protocol === "http:" ? httpAgent : httpsAgent;
}

export { defaultAgent };
