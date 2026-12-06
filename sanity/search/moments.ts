import "server-only";

import { z } from "zod";
import { getSanityReadClient } from "../lib/client";
import { VIDEO_MOMENTS_QUERY } from "../lib/queries";

const hit = z.object({
  startSeconds: z.number().nonnegative(),
  text: z.string().trim().min(1),
  coverage: z.number().int().positive(),
  originalCoverage: z.number().int().nonnegative(),
});
const indexedVideo = z.object({
  _id: z.string(),
  chapterHits: z.array(hit),
  transcriptHits: z.array(hit),
});
export type VideoMoment = z.infer<typeof hit> & { matchSource: "chapter" | "transcript" };

export async function findVideoMoments(
  originalTerms: string[],
  terms: string[],
  signal?: AbortSignal,
): Promise<Map<string, VideoMoment[]>> {
  if (!originalTerms.length) return new Map();

  const pattern = (term: string) => term.length < 3 ? term : term + "*";
  const raw = await getSanityReadClient().fetch(VIDEO_MOMENTS_QUERY, {
    patterns: terms.map(pattern),
    originalPatterns: originalTerms.map(pattern),
    requiredMatches: Math.min(2, originalTerms.length),
  }, { signal });

  const videos = z.array(indexedVideo).parse(raw);
  return new Map(videos.map(({ _id, chapterHits, transcriptHits }) => [
    _id,
    chapterHits.length > 0
      ? chapterHits.map((moment) => ({ ...moment, matchSource: "chapter" as const }))
      : transcriptHits.map((moment) => ({ ...moment, matchSource: "transcript" as const })),
  ]));
}
