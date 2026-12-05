import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableText, toPlainText, type PortableTextComponents } from "next-sanity";
import { cache, Suspense } from "react";
import { getCourseBySlug, getLessonInCourse } from "../../../../../sanity/lib/data";
import { urlFor } from "../../../../../sanity/lib/image";
import { Icon } from "../../../../design-system/icons";
import homeStyles from "../../../../home.module.css";
import { SiteHeader } from "../../../../site-header";
import { Bookmark } from "../../../bookmark";
import { formatDuration, lessonHref, moduleDuration } from "../../../course-format";
import { LessonTabs, LessonVideo, OutlineDisclosure } from "./lesson-controls";
import styles from "./lesson.module.css";

type LessonPageProps = PageProps<"/courses/[slug]/lessons/[lessonSlug]">;
type Course = NonNullable<Awaited<ReturnType<typeof getCourseBySlug>>>;
type CurriculumLesson = Course["modules"][number]["lessons"][number];
type Lesson = NonNullable<Awaited<ReturnType<typeof getLessonInCourse>>>;
const readLesson = cache(getLessonInCourse);
const number = new Intl.NumberFormat("en-US");

function webUrl(value: unknown) {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url;
  } catch {
    return undefined;
  }
}

function youtubeEmbed(value: string | null, start: string | string[] | undefined) {
  const source = webUrl(value);
  if (source?.protocol !== "https:") return undefined;

  const [kind, pathId] = source.pathname.slice(1).split("/");
  let videoId: string | null | undefined;
  if (source.hostname === "youtu.be") {
    videoId = kind;
  } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(source.hostname)) {
    videoId = kind === "watch" ? source.searchParams.get("v") : ["embed", "shorts", "live"].includes(kind) ? pathId : undefined;
  }

  if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) return undefined;
  const embed = new URL(`https://www.youtube.com/embed/${videoId}`);
  embed.searchParams.set("autoplay", "1");
  embed.searchParams.set("playsinline", "1");
  const seconds = typeof start === "string" && /^\d+$/.test(start) ? Number(start) : 0;
  if (Number.isSafeInteger(seconds) && seconds > 0) embed.searchParams.set("start", String(seconds));
  return embed.href;
}

const portableTextComponents: PortableTextComponents = {
  block: {
    h1: ({ children }) => <h3>{children}</h3>,
    h2: ({ children }) => <h3>{children}</h3>,
  },
  marks: {
    link: ({ children, value }) => {
      const href = webUrl(value?.href)?.href;
      return href ? <a href={href}>{children}</a> : <>{children}</>;
    },
  },
};

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { slug, lessonSlug } = await params;
  const lesson = await readLesson(slug, lessonSlug);
  return { title: lesson ? `${lesson.title} | Vertex` : "Lesson unavailable | Vertex" };
}

export default function LessonPage({ params, searchParams }: LessonPageProps) {
  return (
    <div className={`${homeStyles.canvas} ${styles.page}`}>
      <div className={homeStyles.decoration} aria-hidden="true">
        <div className={homeStyles.topWave} />
        <div className={homeStyles.topOverlap} />
        <div className={`${homeStyles.bottomLeft} ${styles.bottomWave}`} />
        <div className={`${homeStyles.bottomRight} ${styles.bottomWave}`} />
      </div>
      <SiteHeader className={styles.header} />
      <Suspense fallback={<p className={styles.status} role="status">Loading lesson…</p>}>
        <LessonDetails params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function LessonDetails({ params, searchParams }: LessonPageProps) {
  const { slug, lessonSlug } = await params;
  const [course, lesson, { start }] = await Promise.all([getCourseBySlug(slug), readLesson(slug, lessonSlug), searchParams]);

  if (!course || !lesson?.title) notFound();

  const placement = lesson.course.placements[0];
  if (!placement) notFound();

  const curriculum = course.modules.flatMap((courseModule) => courseModule.lessons);
  const current = curriculum.findIndex((item) => item._id === lesson._id);
  if (current === -1) notFound();
  const previous = curriculum[current - 1];
  const next = curriculum[current + 1];
  const courseHref = `/courses/${encodeURIComponent(slug)}`;
  const overview = lesson.notes.find((block) => (!block.style || block.style === "normal") && !block.listItem);
  const summary = overview ? toPlainText([overview]).trim() : undefined;
  const poster = lesson.poster?.asset?._ref
    ? urlFor(lesson.poster).width(1440).height(810).auto("format").url()
    : undefined;
  const video = youtubeEmbed(lesson.videoUrl, start);

  return (
    <div className={styles.layout}>
      <CourseOutline course={course} courseHref={courseHref} slug={slug} placement={placement} />

      <main className={styles.main} id="lesson">
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/courses">All Courses</Link><Icon name="right" />
          <Link href={courseHref}>{course.title}</Link><Icon name="right" />
          <Link href={`${courseHref}#module-${placement.modulePosition}`}>{placement.moduleTitle}</Link><Icon name="right" />
          <span aria-current="page">{lesson.title}</span>
        </nav>

        <header className={styles.lessonHeader}>
          <div className={styles.badges}>
            <span className="vertex-badge">Lesson {placement.modulePosition}.{placement.lessonPosition}</span>
            {lesson.freePreview && <span className="vertex-badge vertex-badge--neutral">Free preview</span>}
          </div>
          <div className={styles.titleRow}>
            <h1>{lesson.title}</h1>
            <Bookmark key={lesson._id} className={styles.bookmark} iconOnly />
          </div>
          {summary && <p className={styles.summary}>{summary}</p>}
          {lesson.course.instructor?.name && <p className={styles.instructor}>Taught by {lesson.course.instructor.name}</p>}
          <ul className={styles.meta} aria-label="Lesson details">
            {lesson.durationSeconds != null && <li><Icon name="clock" /> {formatDuration(lesson.durationSeconds)}</li>}
            {course.level && <li className={styles.level}><Icon name="bars" /> {course.level}</li>}
            <li><Icon name="users" /> {number.format(lesson.studentCount)} {lesson.studentCount === 1 ? "student" : "students"}</li>
          </ul>
        </header>

        <LessonVideo key={`${lesson._id}:${video}`} title={lesson.title} poster={poster} src={video} />
        <LessonTabs
          key={lesson._id}
          content={<LessonContent lesson={lesson} summary={summary} />}
          notes={
            <section className={styles.notes} aria-label="Lesson notes">
              <h2>Notes</h2>
              {lesson.notes.length > 0
                ? <PortableText value={lesson.notes} components={portableTextComponents} />
                : <p>No notes are available for this lesson yet.</p>}
            </section>
          }
        />
      </main>

      {(previous || next) && (
        <nav className={`vertex-surface ${styles.footer}`} aria-label="Previous and next lessons">
          {previous && <LessonNavLink lesson={previous} slug={slug} direction="previous" />}
          {next && <LessonNavLink lesson={next} slug={slug} direction="next" />}
        </nav>
      )}
    </div>
  );
}

function CourseOutline({ course, courseHref, slug, placement }: {
  course: Course;
  courseHref: string;
  slug: string;
  placement: Lesson["course"]["placements"][number];
}) {
  return (
    <aside className={`vertex-surface ${styles.sidebar}`} aria-label="Course outline">
      <Link href={courseHref} className={styles.back}><Icon name="arrowLeft" /> Back to course</Link>
      <OutlineDisclosure>
        <div className={styles.course}>
          <div className={styles.courseCover}>
            {course.coverImage?.asset?._ref
              ? <Image src={urlFor(course.coverImage).width(120).height(120).auto("format").url()} alt="" fill sizes="60px" />
              : <Icon name="layers" />}
          </div>
          <div>
            <Link href={courseHref} className={styles.courseTitle}>{course.title}</Link>
            <p>0% complete</p>
            <progress className="vertex-progress" max={100} value={0} aria-label="Course progress" />
          </div>
        </div>

        <nav className={styles.outline} aria-label="Modules and lessons">
          <p>Module {placement.modulePosition} of {course.modules.length}</p>
          {course.modules.map((module) => {
            const active = module._key === placement.moduleKey;
            const duration = moduleDuration(module);
            return (
              <details key={module._key} className={styles.module} open={active}>
                <summary className={styles.moduleSummary}>
                  <span className={styles.moduleNumber}>{module.position}</span>
                  <span><strong>{module.title}</strong>{duration > 0 && <small>{formatDuration(duration)}</small>}</span>
                  <Icon name="down" />
                </summary>
                {module.lessons.length > 0 ? (
                  <ul className={styles.lessonList}>
                    {module.lessons.map((item) => {
                      const isCurrent = active && item.position === placement.lessonPosition;
                      return (
                        <li key={item.position}>
                          <Link href={lessonHref(slug, item.slug)} aria-current={isCurrent ? "page" : undefined}>
                            <span>
                              {item.title}
                              {isCurrent
                                ? <small>Current lesson</small>
                                : item.durationSeconds != null && <small>{formatDuration(item.durationSeconds)}</small>}
                            </span>
                            {isCurrent && <Icon name="play" solid />}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : <p className={styles.emptyModule}>No lessons yet.</p>}
              </details>
            );
          })}
        </nav>
      </OutlineDisclosure>
    </aside>
  );
}

function LessonContent({ lesson, summary }: { lesson: Lesson; summary?: string }) {
  const resources = lesson.resources.flatMap((resource) => {
    const url = webUrl(resource.url);
    return url ? [{ ...resource, href: url.href }] : [];
  });

  return (
    <>
      {summary && (
        <section className={styles.overview}>
          <h2>Overview</h2>
          <p>{summary}</p>
        </section>
      )}
      {lesson.keyPoints.length > 0 && (
        <section className={styles.keyPoints}>
          <h2>In this lesson you will:</h2>
          <ul>
            {lesson.keyPoints.map((point) => <li key={point}><Icon name="check" /> {point}</li>)}
          </ul>
        </section>
      )}
      {lesson.proTip && (
        <aside className={styles.tip} aria-label="Pro Tip">
          <Icon name="lightbulb" />
          <div><h2>Pro Tip</h2><p>{lesson.proTip}</p></div>
        </aside>
      )}
      {resources.length > 0 && (
        <section className={styles.resources}>
          <h2>Resources</h2>
          <ul>
            {resources.map(({ _key, type, title, description, href }) => (
              <li key={_key}>
                <a className={`vertex-surface ${styles.resource}`} href={href}>
                  <span className={styles.resourceIcon}><Icon name={type === "repository" ? "code" : "document"} /></span>
                  <span><strong>{title}</strong>{description && <small>{description}</small>}</span>
                  <Icon name="external" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!summary && lesson.keyPoints.length === 0 && !lesson.proTip && resources.length === 0 && (
        <p>Lesson details are coming soon.</p>
      )}
    </>
  );
}

function LessonNavLink({ lesson, slug, direction }: { lesson: CurriculumLesson; slug: string; direction: "previous" | "next" }) {
  const previous = direction === "previous";
  return (
    <Link href={lessonHref(slug, lesson.slug)} className={previous ? styles.previous : styles.next}>
      <span className={`vertex-button ${previous ? "vertex-button--secondary" : "vertex-button--primary"}`}>
        {previous && <Icon name="arrowLeft" />}
        {previous ? "Previous Lesson" : "Next Lesson"}
        {!previous && <Icon name="arrow" />}
      </span>
      <span className={styles.adjacentTitle}>
        {lesson.title}
        {lesson.durationSeconds != null && <small>{formatDuration(lesson.durationSeconds)}</small>}
      </span>
    </Link>
  );
}
