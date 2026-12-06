import { z } from "zod";

export const searchInput = z.object({ query: z.string().trim().min(1).max(200) });
type SearchResultBase = {
  id: string;
  title: string;
  courseTitle: string;
  courseSlug: string;
  moduleTitle: string;
  lessonNumber: string;
  href: string;
  description: string;
  keyPoints: string[];
  cover?: string;
};

export type SearchResult = SearchResultBase & (
  | { kind: "lesson" }
  | {
      kind: "video";
      poster?: string;
      startSeconds: number;
      matchSource: "chapter" | "transcript";
      chapterLabel?: string;
    }
);
export type SearchResponse = {
  results: SearchResult[];
  courseCount: number;
  source: "context" | "keyword";
};
export type SearchEvent =
  | { type: "loading" }
  | { type: "results"; data: SearchResponse }
  | { type: "error" };
