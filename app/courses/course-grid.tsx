import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { getCourses } from "../../sanity/lib/data";
import { urlFor } from "../../sanity/lib/image";
import type { COURSES_QUERY_RESULT } from "../../sanity/types";
import { Icon } from "../design-system/icons";
import homeStyles from "../home.module.css";
import styles from "./course-catalog.module.css";
import { formatDuration } from "./course-format";

type Course = COURSES_QUERY_RESULT[number] & { slug: string };

const previewSlugs = [
  "nextjs-app-router-in-depth",
  "devops-with-docker-and-kubernetes",
  "typescript-for-application-developers",
];

export async function CourseGrid({ preview = false }: { preview?: boolean }) {
  let courses: Course[];
  try {
    const published = await getCourses();
    courses = published.flatMap((course) => course.slug ? [{ ...course, slug: course.slug }] : []);
  } catch (error) {
    unstable_rethrow(error);
    return <p className={homeStyles.courseStatus} role="status">Courses are temporarily unavailable. Please try again shortly.</p>;
  }

  if (courses.length === 0) {
    return <p className={homeStyles.courseStatus} role="status">No courses are available yet.</p>;
  }

  const visibleCourses = preview
    ? [
        ...previewSlugs.flatMap((slug) => courses.filter((course) => course.slug === slug)),
        ...courses.filter((course) => !previewSlugs.includes(course.slug)),
      ].slice(0, previewSlugs.length)
    : courses;

  return (
    <>
      {!preview && <p className={styles.count}>{courses.length} {courses.length === 1 ? "course" : "courses"}</p>}
      <ul className={`${homeStyles.cards} ${preview ? "" : styles.catalogGrid}`} aria-label={preview ? "Course previews" : "Course catalog"}>
        {visibleCourses.map((course) => (
          <li key={course._id}><CourseCard course={course} preview={preview} /></li>
        ))}
      </ul>
    </>
  );
}

function CourseCard({ course, preview }: { course: Course; preview: boolean }) {
  const { title, slug, summary, coverImage, level, durationSeconds, category, instructor } = course;
  const image = coverImage?.asset?._ref
    ? urlFor(coverImage).width(preview ? 144 : 900).height(preview ? 144 : 450).auto("format").url()
    : undefined;
  const titleId = `course-card-${course._id}`;
  const Heading = preview ? "h3" : "h2";

  return (
    <Link
      href={`/courses/${encodeURIComponent(slug)}`}
      aria-labelledby={titleId}
      className={`vertex-surface ${homeStyles.card} ${preview ? "" : styles.catalogCard}`}
    >
      <div className={preview ? homeStyles.courseMark : styles.cover}>
        {image ? (
          <Image
            src={image}
            alt={coverImage?.alt ?? ""}
            fill
            sizes={preview ? "(max-width: 560px) 48px, 58px" : "(max-width: 560px) 88vw, (max-width: 800px) 43vw, (max-width: 1440px) 29vw, 420px"}
          />
        ) : <Icon name="layers" />}
      </div>
      {!preview && category?.title && <span className={styles.category}>{category.title}</span>}
      <Heading id={titleId} className={homeStyles.cardTitle}>{title ?? "Untitled course"}</Heading>
      {summary && <p className={homeStyles.cardSummary}>{summary}</p>}
      {!preview && instructor?.name && <span className={styles.instructor}>Taught by {instructor.name}</span>}
      {(level || durationSeconds > 0) && (
        <div className={homeStyles.courseMeta}>
          {level && <span className={homeStyles.courseLevel}><Icon name="bars" />{level}</span>}
          {durationSeconds > 0 && <span><Icon name="clock" />{formatDuration(durationSeconds)}</span>}
        </div>
      )}
    </Link>
  );
}
