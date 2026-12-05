import "server-only";

import { z } from "zod";
import { lessonHref } from "../../app/courses/course-format";
import type { SearchResponse, SearchResult } from "../../app/search/contract";
import { getSanityReadClient } from "../lib/client";
import { urlFor } from "../lib/image";

const image = z.object({ asset: z.object({ _ref: z.string() }), alt: z.string().nullish() }).passthrough();
const lesson = z.object({
  _id: z.string(),
  title: z.string().nullable(),
  slug: z.string().nullable(),
  videoUrl: z.string().nullable(),
  poster: image.nullable(),
  durationSeconds: z.number().nullable(),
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
        _id, title, "slug": slug.current, videoUrl, poster, durationSeconds,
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

function hasPlayableVideo(value: string | null) {
  if (!value) return false;
  try {
    const url = new URL(value);
    const [kind, id] = url.pathname.slice(1).split("/");
    const videoId = url.hostname === "youtu.be" ? kind : kind === "watch"
      ? url.searchParams.get("v") : ["embed", "shorts", "live"].includes(kind) ? id : null;
    return url.protocol === "https:" &&
      ["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com", "youtu.be"].includes(url.hostname) &&
      /^[\w-]{11}$/u.test(videoId ?? "");
  } catch {
    return false;
  }
}

export function rankCourses(courses: SearchCourses, original: string[], terms: string[], source: SearchResponse["source"]): SearchResponse {
  const matches: { result: SearchResult; score: number }[] = [];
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
        if (score <= 0) continue;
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
        matches.push({ result: { ...result, kind: "lesson" }, score });
        if (lessonScore > 0 && hasPlayableVideo(lesson.videoUrl)) {
          matches.push({
            result: {
              ...result,
              id: `${result.id}:video`,
              kind: "video",
              poster: thumbnail(lesson.poster, 640, 360),
              duration: lesson.durationSeconds ?? undefined,
            },
            score: score + (titleScore > 0 ? 1 : -1),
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

  const raw = await getSanityReadClient().fetch(catalogQuery(terms), {}, { signal });
  const courses = searchCourses.parse(raw);
  return rankCourses(courses, original, terms, "keyword");
}
