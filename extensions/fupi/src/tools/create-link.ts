import { createLink } from "../api";

type Input = {
  /**
   * The full http or https address to shorten.
   *
   * @example https://www.raycast.com/store
   */
  url: string;
  /**
   * A custom ending for the short link, the part after the slash. Lowercase letters, numbers and dashes. Only set this when the user asks for a specific ending; it is a paid feature.
   */
  key?: string;
  /**
   * The short domain to use. Only set this when the user names one; use the list-domains tool to see which domains they can use.
   */
  domain?: string;
  /**
   * A private note about the link.
   */
  note?: string;
};

/**
 * Makes a new short link with Fupi and returns it. short_url is the link to give the user.
 */
export default async function tool(input: Input) {
  return createLink(input);
}
