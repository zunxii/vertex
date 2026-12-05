import "server-only";

import { getSanityReadClient } from "./client";
import {
  CATEGORIES_QUERY,
  COURSES_QUERY,
  COURSE_QUERY,
  INSTRUCTOR_QUERY,
  LESSON_QUERY,
} from "./queries";

export function getCourses() {
  return getSanityReadClient().fetch(COURSES_QUERY);
}

export async function getCourseBySlug(slug: string) {
  const course = await getSanityReadClient().fetch(COURSE_QUERY, { slug });
  if (!course) return null;

  return {
    ...course,
    modules: course.modules.map((courseModule, moduleIndex) => ({
      ...courseModule,
      position: moduleIndex + 1,
      lessons: courseModule.lessons.flatMap((lesson, lessonIndex) =>
        lesson?.slug ? [{ ...lesson, slug: lesson.slug, position: lessonIndex + 1 }] : [],
      ),
    })),
  };
}

export async function getLessonBySlug(slug: string) {
  const lesson = await getSanityReadClient().fetch(LESSON_QUERY, { slug });
  if (!lesson) return null;

  return {
    ...lesson,
    courses: lesson.courses.map(({ modules, ...course }) => ({
      ...course,
      placements: modules.flatMap((courseModule, moduleIndex) =>
        courseModule.lessonIds.flatMap((id, lessonIndex) =>
          id === lesson._id
            ? [{
                moduleKey: courseModule._key,
                moduleTitle: courseModule.title,
                modulePosition: moduleIndex + 1,
                lessonPosition: lessonIndex + 1,
              }]
            : [],
        ),
      ),
    })),
  };
}

export async function getLessonInCourse(courseSlug: string, lessonSlug: string) {
  const lesson = await getLessonBySlug(lessonSlug);
  if (!lesson) return null;

  const course = lesson.courses.find((entry) => entry.slug === courseSlug);
  return course ? { ...lesson, course } : null;
}

export function getInstructorBySlug(slug: string) {
  return getSanityReadClient().fetch(INSTRUCTOR_QUERY, { slug });
}

export function getCategories() {
  return getSanityReadClient().fetch(CATEGORIES_QUERY);
}
