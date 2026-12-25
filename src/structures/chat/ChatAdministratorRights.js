// @ts-check
const { UserPermissions } = require("../../util/permission/UserPermissions");
const { fromApiFormat } = require("../../util/permission/ApiPermissions");

class ChatAdministratorRights {
  /**
   * @param {import("@telegram.ts/types").ChatAdministratorRights} data - Data about the rights of administrator in a chat
   */
  constructor(data) {
    /** True, if the user's presence in the chat is hidden */
    this.anonymous = data.is_anonymous;

    /** Represents the rights of an administrator in a chat */
    this.permissions = new UserPermissions(
      fromApiFormat(data, Object.keys(UserPermissions.Flags)),
    );
  }
}

module.exports = { ChatAdministratorRights };
