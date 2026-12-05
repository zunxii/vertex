export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  if (minutes === 0 && seconds > 0) return `${seconds}s`;

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (!hours) return `${remainder}m`;
  return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
}

export function moduleDuration(courseModule: { lessons: { durationSeconds?: number | null }[] }) {
  return courseModule.lessons.reduce((total, lesson) => total + (lesson.durationSeconds ?? 0), 0);
}

export function lessonHref(courseSlug: string, lessonSlug: string) {
  return `/courses/${encodeURIComponent(courseSlug)}/lessons/${encodeURIComponent(lessonSlug)}`;
}
