import { Clipboard, showHUD, showToast, Toast } from "@raycast/api";
import { showFailureToast } from "@raycast/utils";
import { createLink } from "./api";

/** Shortens one address and copies the short link, for the no-view commands. */
export async function shortenAndCopy(url: string | undefined, missing: string) {
  if (!url) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Nothing to shorten",
      message: missing,
    });
    return;
  }

  await showToast({ style: Toast.Style.Animated, title: "Shortening..." });
  try {
    const link = await createLink({ url });
    await Clipboard.copy(link.short_url);
    await showHUD(`Copied ${link.short_url}`);
  } catch (e) {
    await showFailureToast(e, { title: "Could not shorten the link" });
  }
}
