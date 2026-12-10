import { listDomains } from "../api";

/**
 * Lists the short domains the user can make links on: the plan's Fupi domain (kind system) and their own custom domains, each with its status. Only active domains can be used for new links.
 */
export default async function tool() {
  return listDomains();
}
