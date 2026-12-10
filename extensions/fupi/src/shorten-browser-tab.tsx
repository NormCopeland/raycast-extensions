import { activeTabUrl } from "./source";
import { shortenAndCopy } from "./quick";

export default async function Command() {
  await shortenAndCopy(
    await activeTabUrl(),
    "Open a web page in a browser with the Raycast browser extension installed.",
  );
}
