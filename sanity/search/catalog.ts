import "server-only";

import { z } from "zod";
import { youtubeVideoId } from "../../lib/video/youtube.mjs";
import { lessonHref } from "../../app/courses/course-format";
import type { SearchResponse, SearchResult } from "../../app/search/contract";
import { getSanityReadClient } from "../lib/client";
import { urlFor } from "../lib/image";
import { findVideoMoments, type VideoMoment } from "./moments";

const image = z.object({ asset: z.object({ _ref: z.string() }), alt: z.string().nullish() }).passthrough();
const lesson = z.object({
  _id: z.string(),
  title: z.string().nullable(),
  slug: z.string().nullable(),
  videoUrl: z.string().nullable(),
  poster: image.nullable(),
  points: z.array(z.string()),
  summary: z.string(),
  noteMatch: z.boolean(),
});
export const searchCourses = z.array(z.object({
  _id: z.string(),
  title: z.string().nullable(),
  slug: z.string().nullable(),
  summary: z.string().nullable(),
  cover: image.nullable(),
  modules: z.array(z.object({
    title: z.string().nullable(),
    summary: z.string().nullable(),
    lessons: z.array(lesson.nullable()),
  })),
}));
export type SearchCourses = z.infer<typeof searchCourses>;

const ignored = new Set("a an and are about by can could do does for from how i in is it me of on or please show teach the to use using want what when where which why will with would you".split(" "));

export function queryWords(text: string) {
  return text.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

export function searchTerms(query: string) {
  const tokens = queryWords(query).filter((word) => !ignored.has(word));
  return [...new Set(tokens.map((word) =>
    word.length >= 6 ? word.replace(/(?:ations?|ating|ates?|ing|ed|es|s)$/u, "") : word,
  ))].slice(0, 12);
}

export function catalogQuery(terms: string[]) {
  // Interpolate JSON strings only. Every term is normalized internally before adding a wildcard.
  const match = terms.map((term) => `pt::text(notes) match ${JSON.stringify(term + "*")}`).join(" || ");
  return `*[_type == "course" && defined(slug.current)]{
    _id, title, "slug": slug.current, summary, "cover": coverImage,
    "modules": coalesce(modules[]{
      title, summary, "lessons": coalesce(lessons[]->{
        _id, title, "slug": slug.current, videoUrl, poster,
        "points": coalesce(keyPoints, []),
        "summary": coalesce(pt::text(notes[0...1]), ""),
        "noteMatch": coalesce((${match || "false"}), false)
      }, [])
    }, [])
  }`;
}

function hitCount(text: string | null, terms: string[]) {
  const tokens = queryWords(text ?? "");
  return terms.filter((term) => tokens.some((token) => token.startsWith(term))).length;
}

function thumbnail(value: z.infer<typeof image> | null, width: number, height: number) {
  return value ? urlFor(value).width(width).height(height).auto("format").url() : undefined;
}

function excerpt(text: string, terms: string[]) {
  if (text.length <= 210) return text;

  const match = Array.from(text.matchAll(/[\p{L}\p{N}]+/gu)).find(([word]) =>
    terms.some((term) => word.toLowerCase().startsWith(term)),
  );
  const start = text.lastIndexOf(" ", Math.max(0, (match?.index ?? 0) - 45)) + 1;
  const limit = Math.min(text.length, start + 210);
  const boundary = text.lastIndexOf(" ", limit);
  const end = limit < text.length && boundary > start ? boundary : limit;
  const snippet = text.slice(start, end).trim();
  return `${start ? "…" : ""}${snippet}${end < text.length ? "…" : ""}`;
}

export function rankCourses(
  courses: SearchCourses,
  original: string[],
  terms: string[],
  source: SearchResponse["source"],
  videoMoments: Map<string, VideoMoment[]> = new Map(),
): SearchResponse {
  const matches: { result: SearchResult; score: number }[] = [];
  const emittedMoments = new Set<string>();
  const phrase = original.join(" ");
  const focusOriginal = original.filter((word) => !ignored.has(word));
  if (!phrase || terms.length === 0) return { results: [], courseCount: 0, source };
  for (const course of courses) {
    if (!course.title || !course.slug) continue;
    const courseScore = hitCount(course.title, terms) * 4 + hitCount(course.summary, terms) * 2;
    const cover = thumbnail(course.cover, 64, 64);
    for (const [moduleIndex, module] of course.modules.entries()) {
      const moduleScore = hitCount(module.title, terms) * 9 + hitCount(module.summary, terms) * 3;
      for (const [lessonIndex, lesson] of module.lessons.entries()) {
        if (!lesson?.slug || !lesson.title) continue;
        const titleScore = hitCount(lesson.title, focusOriginal) * 30 + hitCount(lesson.title, terms) * 11;
        const precise = queryWords(lesson.title).join(" ").includes(phrase) ? 64 : 0;
        const lessonScore = titleScore + precise + hitCount(lesson.points.join(" "), terms) * 14 +
          hitCount(lesson.summary, terms) * 8 + (lesson.noteMatch ? 7 : 0);
        const score = lessonScore + moduleScore + courseScore;
        const videoId = youtubeVideoId(lesson.videoUrl);
        const moments = videoId ? videoMoments.get(`video-youtube-${videoId}`) : undefined;
        if (score <= 0 && !moments?.length) continue;

        const href = lessonHref(course.slug, lesson.slug);
        const result = {
          id: `${course._id}:${moduleIndex}:${lessonIndex}`,
          title: lesson.title,
          courseTitle: course.title,
          courseSlug: course.slug,
          moduleTitle: module.title ?? "",
          lessonNumber: `${moduleIndex + 1}.${lessonIndex + 1}`,
          href,
          description: lesson.summary || lesson.points[0] || "",
          keyPoints: lesson.points,
          cover,
        };
        if (score > 0) matches.push({ result: { ...result, kind: "lesson" }, score });

        for (const moment of moments ?? []) {
          const startSeconds = Math.floor(moment.startSeconds);
          const momentHref = `${href}?start=${startSeconds}#lesson-player`;
          if (emittedMoments.has(momentHref)) continue;
          emittedMoments.add(momentHref);
          const isChapter = moment.matchSource === "chapter";
          const momentPhrase = queryWords(moment.text).join(" ").includes(phrase) ? 42 : 0;
          matches.push({
            result: {
              ...result,
              id: `${result.id}:video:${startSeconds}`,
              kind: "video",
              href: momentHref,
              poster: thumbnail(lesson.poster, 640, 360),
              startSeconds,
              matchSource: moment.matchSource,
              chapterLabel: isChapter ? moment.text : undefined,
              description: isChapter ? result.description : excerpt(moment.text, terms),
            },
            score: moment.originalCoverage * 24 + moment.coverage * 7 + momentPhrase +
              (isChapter ? 20 : 7) + titleScore * 0.6 + (moduleScore + courseScore) * 0.25,
          });
        }
      }
    }
  }
  const results = matches.sort((a, b) => b.score - a.score || a.result.title.localeCompare(b.result.title)).map(({ result }) => result);
  return { results, courseCount: new Set(results.map(({ courseSlug }) => courseSlug)).size, source };
}

export async function keywordSearch(query: string, signal?: AbortSignal): Promise<SearchResponse> {
  const original = queryWords(query);
  const terms = searchTerms(query);
  if (original.length === 0 || terms.length === 0) {
    return { results: [], courseCount: 0, source: "keyword" };
  }

  const [raw, moments] = await Promise.all([
    getSanityReadClient().fetch(catalogQuery(terms), {}, { signal }),
    findVideoMoments(terms, terms, signal),
  ]);
  return rankCourses(searchCourses.parse(raw), original, terms, "keyword", moments);
}
