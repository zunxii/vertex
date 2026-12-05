import { z } from "zod";

export const searchInput = z.object({ query: z.string().trim().min(1).max(200) });
export type SearchResult = {
  id: string;
  kind: "video" | "lesson";
  title: string;
  courseTitle: string;
  courseSlug: string;
  moduleTitle: string;
  lessonNumber: string;
  href: string;
  description: string;
  keyPoints: string[];
  cover?: string;
  poster?: string;
  duration?: number;
};
export type SearchResponse = {
  results: SearchResult[];
  courseCount: number;
  source: "context" | "keyword";
};
export type SearchEvent =
  | { type: "loading" }
  | { type: "results"; data: SearchResponse }
  | { type: "error" };
