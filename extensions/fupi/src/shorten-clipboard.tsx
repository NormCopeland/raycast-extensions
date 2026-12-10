import { Clipboard } from "@raycast/api";
import { findUrl } from "./api";
import { shortenAndCopy } from "./quick";

export default async function Command() {
  await shortenAndCopy(
    findUrl(await Clipboard.readText()),
    "Copy an http or https address first.",
  );
}
