import { type ChatPermissionFlags } from "./ChatPermissions";
import { type UserPermissionFlags } from "./UserPermissions";

/**
 * A map of API flags and their corresponding values.
 */
const ApiPermissionsFlags = {
  changeInfo: "can_change_info",
  postMessages: "can_post_messages",
  editMessages: "can_edit_messages",
  deleteMessages: "can_delete_messages",
  inviteUsers: "can_invite_users",
  restrictMembers: "can_restrict_members",
  pinMessages: "can_pin_messages",
  promoteMembers: "can_promote_members",
  sendMessages: "can_send_messages",
  sendMediaMessages: "can_send_media_messages",
  sendAudios: "can_send_audios",
  sendDocuments: "can_send_documents",
  sendPhotos: "can_send_photos",
  sendVideos: "can_send_videos",
  sendVideoNotes: "can_send_video_notes",
  sendVoiceNotes: "can_send_voice_notes",
  reactToMessages: "can_react_to_messages",
  sendPolls: "can_send_polls",
  sendOtherMessages: "can_send_other_messages",
  addWebPagePreviews: "can_add_web_page_previews",
  manageVideoChats: "can_manage_video_chats",
  manageChat: "can_manage_chat",
  postStories: "can_post_stories",
  editStories: "can_edit_stories",
  deleteStories: "can_delete_stories",
  manageTopics: "can_manage_topics",
  manageTags: "can_manage_tags",
  editTag: "can_edit_tag",
  manageDirectMessages: "can_manage_direct_messages",
  welcomeMessages: "can_send_welcome_messages",
  isAnonymous: "is_anonymous",
} as const;

/**
 * Converts the permission object to the API format.
 * @param permission - The permission object to convert.
 * @returns The API-compatible permission object.
 */
function toApiFormat(
  permission:
    ChatPermissionFlags | UserPermissionFlags | Record<string, boolean>,
): Record<
  (typeof ApiPermissionsFlags)[keyof typeof ApiPermissionsFlags],
  boolean
> {
  const flags: Record<string, boolean> = {};

  for (const [key, value] of Object.entries(permission)) {
    const apiFlags =
      ApiPermissionsFlags[key as keyof typeof ApiPermissionsFlags];
    if (apiFlags) {
      flags[apiFlags] = value;
    }
  }

  return flags;
}

/**
 * Reads permissions from the API format.
 * @param data - The API object with the permission fields.
 * @param flags - The permissions to read, all known ones by default.
 * @returns The permission object with the permissions present in the data.
 */
function fromApiFormat(
  data: object,
  flags: readonly string[] = Object.keys(ApiPermissionsFlags),
): Record<string, boolean> {
  const fields = data as Record<string, unknown>;
  const permission: Record<string, boolean> = {};

  for (const flag of flags) {
    const field = ApiPermissionsFlags[flag as keyof typeof ApiPermissionsFlags];
    if (field && field in fields) {
      permission[flag] = Boolean(fields[field]);
    }
  }

  return permission;
}

export { ApiPermissionsFlags, toApiFormat, fromApiFormat };
