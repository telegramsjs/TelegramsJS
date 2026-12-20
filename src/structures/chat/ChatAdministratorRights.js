// @ts-check
const { UserPermissions } = require("../../util/permission/UserPermissions");
const { ApiPermissionsFlags } = require("../../util/permission/ApiPermissions");

class ChatAdministratorRights {
  /**
   * @param {import("@telegram.ts/types").ChatAdministratorRights} data - Data about the rights of administrator in a chat
   */
  constructor(data) {
    /** True, if the user's presence in the chat is hidden */
    this.anonymous = data.is_anonymous;

    /** @type {Record<string, boolean>} */
    const permissions = {};
    /** @type {Record<string, unknown>} */
    const fields = { ...data };
    /** @type {Record<string, string>} */
    const apiFlags = ApiPermissionsFlags;

    for (const flag of Object.keys(UserPermissions.Flags)) {
      const field = apiFlags[flag];
      if (field && field in fields) {
        permissions[flag] = Boolean(fields[field]);
      }
    }

    /** Represents the rights of an administrator in a chat */
    this.permissions = new UserPermissions(permissions);
  }
}

module.exports = { ChatAdministratorRights };
