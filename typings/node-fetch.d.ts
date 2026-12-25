/** Bun replaces the import of "node-fetch" with its own fetch, which ignores `timeout` and `agent`. The path to the file loads the real package. */
declare module "node-fetch/lib/index.js" {
  import fetch = require("node-fetch");
  export = fetch;
}
