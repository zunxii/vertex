import "server-only";

import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

let readClient: ReturnType<typeof createClient> | undefined;

export function getSanityReadClient() {
  if (readClient) return readClient;

  const token = process.env.SANITY_API_READ_TOKEN?.trim();

  if (!token) {
    throw new Error("Set SANITY_API_READ_TOKEN to a Sanity token with read access.");
  }

  readClient = createClient({
    projectId,
    dataset,
    apiVersion,
    perspective: "published",
    useCdn: false,
    token,
  });

  return readClient;
}
