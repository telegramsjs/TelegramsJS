import { PermissionManager } from "./PermissionManager";

/**
 * Type representing the string literals for bot capabilities.
 */
type ClientCapabilityString =
  | "joinGroups"
  | "readAllMessages"
  | "guestQueries"
  | "inlineQueries"
  | "connectBusiness"
  | "mainWebApp"
  | "topicsEnabled"
  | "userTopicCreation"
  | "manageBots"
  | "joinRequestQueries"
  | "inlineQueryLocation"
  | "topicSidebar";

/**
 * Interface representing the bot capability flags.
 */
interface ClientCapabilityFlags {
  joinGroups?: boolean;
  readAllMessages?: boolean;
  guestQueries?: boolean;
  inlineQueries?: boolean;
  connectBusiness?: boolean;
  mainWebApp?: boolean;
  topicsEnabled?: boolean;
  userTopicCreation?: boolean;
  manageBots?: boolean;
  joinRequestQueries?: boolean;
  inlineQueryLocation?: boolean;
  topicSidebar?: boolean;
}

/**
 * Represents a set of bot capabilities and provides methods to manage them.
 */
class ClientCapabilities extends PermissionManager<
  ClientCapabilityString,
  ClientCapabilityFlags
> {
  /**
   * Constructs a new instance of ClientCapabilities with optional initial data.
   * @param data - An object containing the initial capabilities.
   */
  constructor(data: ClientCapabilityFlags = {}) {
    super(data);
  }

  /**
   * Checks if the provided capability is valid.
   * @param capability - The capability to validate.
   * @returns `true` if the capability is valid, otherwise `false`.
   */
  static isValid(capability: string): boolean {
    return Object.keys(ClientCapabilities.Flags).includes(capability);
  }

  /**
   * A mapping of bot capability strings to their numeric equivalents.
   */
  static Flags: Record<ClientCapabilityString, number> = {
    joinGroups: 1,
    readAllMessages: 2,
    guestQueries: 3,
    inlineQueries: 4,
    connectBusiness: 5,
    mainWebApp: 6,
    topicsEnabled: 7,
    userTopicCreation: 8,
    manageBots: 9,
    joinRequestQueries: 10,
    inlineQueryLocation: 11,
    topicSidebar: 12,
  };
}

/**
 * Type representing a value that can be resolved to bot capabilities.
 */
type ClientCapabilityResolvable =
  ClientCapabilityString | ClientCapabilityFlags | ClientCapabilities;

export {
  ClientCapabilities,
  type ClientCapabilityString,
  type ClientCapabilityFlags,
  type ClientCapabilityResolvable,
};
