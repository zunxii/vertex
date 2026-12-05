import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { getCourseBySlug } from "../../../sanity/lib/data";
import { urlFor } from "../../../sanity/lib/image";
import { Icon, type IconName } from "../../design-system/icons";
import homeStyles from "../../home.module.css";
import { SiteHeader } from "../../site-header";
import { Bookmark } from "../bookmark";
import { formatDuration, lessonHref, moduleDuration } from "../course-format";
import { RemainingModules } from "./course-controls";
import styles from "./course.module.css";

type Course = NonNullable<Awaited<ReturnType<typeof getCourseBySlug>>>;
type CourseModule = Course["modules"][number];

const readCourse = cache(getCourseBySlug);
const visibleModules = 6;
const number = new Intl.NumberFormat("en-US");
const outcomeIcons = new Map<string, IconName>([
  ["layers", "layers"],
  ["workflow", "workflow"],
  ["gauge", "gauge"],
  ["rocket", "rocket"],
  ["sparkles", "sparkles"],
  ["shield", "shield"],
  ["puzzle", "puzzle"],
  ["code", "code"],
]);

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await readCourse(slug);

  return course
    ? { title: `${course.title} | Vertex`, description: course.summary ?? undefined }
    : { title: "Course unavailable | Vertex" };
}

export default function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  return (
    <div className={`${homeStyles.canvas} ${styles.page}`}>
      <div className={homeStyles.decoration} aria-hidden="true">
        <div className={`${homeStyles.topWave} ${styles.topWave}`} />
        <div className={`${homeStyles.topOverlap} ${styles.topOverlap}`} />
        <div className={`${homeStyles.bottomLeft} ${styles.bottomWave}`} />
        <div className={`${homeStyles.bottomRight} ${styles.bottomWave}`} />
      </div>
      <SiteHeader className={styles.header} />
      <main className={styles.main}>
        <Suspense fallback={<p className={styles.loading} role="status">Loading course…</p>}>
          <CourseDetails params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function CourseDetails({ params }: Pick<PageProps<"/courses/[slug]">, "params">) {
  const { slug } = await params;
  const course = await readCourse(slug);
  if (!course) notFound();

  const { title, coverImage, modules, learningOutcomes, instructor } = course;
  const duration = modules.reduce((total, courseModule) => total + moduleDuration(courseModule), 0);
  const moduleCount = `${modules.length} ${modules.length === 1 ? "module" : "modules"}`;
  const firstLesson = modules.find((courseModule) => courseModule.lessons.length > 0)?.lessons[0];
  const startHref = firstLesson ? lessonHref(slug, firstLesson.slug) : undefined;
  const coverUrl = coverImage?.asset?._ref
    ? urlFor(coverImage).width(840).height(924).auto("format").url()
    : undefined;

  return (
    <>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/courses">All Courses</Link>
        <Icon name="right" />
        <span aria-current="page">{title}</span>
      </nav>

      <section className={styles.hero} aria-labelledby="course-title">
        <div className={styles.cover}>
          {coverUrl
            ? <Image src={coverUrl} alt={coverImage?.alt ?? ""} fill sizes="(max-width: 640px) 90vw, 340px" />
            : <Icon name="layers" />}
        </div>
        <div className={styles.heroCopy}>
          {course.popular && <span className={styles.popular}><Icon name="flame" /> Popular</span>}
          <h1 id="course-title">{title}</h1>
          {course.summary && <p className={styles.summary}>{course.summary}</p>}
          {instructor?.name && <p className={styles.instructor}>Taught by <strong>{instructor.name}</strong></p>}
          <ul className={styles.meta} aria-label="Course details">
            {course.level && <li className={styles.level}><Icon name="bars" /> {course.level}</li>}
            {duration > 0 && <li><Icon name="clock" /> {formatDuration(duration)}</li>}
            <li><Icon name="layers" /> {moduleCount}</li>
            <li><Icon name="users" /> {number.format(course.studentCount)} {course.studentCount === 1 ? "student" : "students"}</li>
          </ul>
          <div className={styles.actions}>
            <StartLearning href={startHref} />
            <Bookmark key={course._id} className={styles.bookmark} />
          </div>
        </div>
      </section>

      {learningOutcomes.length > 0 && (
        <section className={styles.outcomes} aria-labelledby="outcomes-title">
          <h2 id="outcomes-title">What you’ll learn</h2>
          <ul className={styles.outcomeGrid}>
            {learningOutcomes.map((outcome) => (
              <li className={`vertex-surface ${styles.outcome}`} key={outcome._key}>
                <span className={styles.outcomeIcon}><Icon name={outcomeIcons.get(outcome.icon ?? "") ?? "target"} /></span>
                <div>
                  <h3>{outcome.title}</h3>
                  <p>{outcome.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={styles.curriculum} aria-labelledby="curriculum-title">
        <div className={styles.sectionHeader}>
          <h2 id="curriculum-title">Course Content</h2>
          <p>
            {moduleCount}
            {duration > 0 && <> <span aria-hidden="true">•</span> {formatDuration(duration)}</>}
          </p>
        </div>
        <div className={`vertex-surface ${styles.moduleList}`}>
          {modules.slice(0, visibleModules).map((courseModule) => (
            <ModuleRow key={courseModule._key} courseModule={courseModule} courseSlug={slug} />
          ))}
          {modules.length > visibleModules && (
            <RemainingModules key={course._id} count={modules.length}>
              {modules.slice(visibleModules).map((courseModule) => (
                <ModuleRow key={courseModule._key} courseModule={courseModule} courseSlug={slug} />
              ))}
            </RemainingModules>
          )}
          {modules.length === 0 && <p className={styles.empty}>Course modules are coming soon.</p>}
        </div>
      </section>

      <section className={`vertex-surface ${styles.progress}`} aria-labelledby="progress-title">
        <div>
          <h2 id="progress-title">Your Progress</h2>
          <p><strong>0%</strong> complete</p>
        </div>
        <progress className="vertex-progress" max={100} value={0} aria-labelledby="progress-title" />
        <StartLearning href={startHref} />
      </section>
    </>
  );
}

function StartLearning({ href }: { href?: string }) {
  const className = `vertex-button vertex-button--primary ${styles.primary}`;
  return href
    ? <Link className={className} href={href}>Start Learning <Icon name="arrow" /></Link>
    : <button className={className} type="button" disabled>Start Learning <Icon name="arrow" /></button>;
}

function ModuleRow({ courseModule, courseSlug }: { courseModule: CourseModule; courseSlug: string }) {
  const { position, title, summary, lessons } = courseModule;
  const duration = moduleDuration(courseModule);

  return (
    <details className={styles.module} id={`module-${position}`}>
      <summary className={styles.moduleSummary}>
        <span className={styles.moduleNumber} aria-hidden="true">{position}</span>
        <span className={styles.moduleCopy}>
          <span className={styles.moduleTitle}>{title}</span>
          {summary && <span className={styles.moduleDescription}>{summary}</span>}
        </span>
        {duration > 0 && <span className={styles.moduleDuration}>{formatDuration(duration)}</span>}
        <Icon name="down" />
      </summary>
      {lessons.length > 0 ? (
        <ol className={styles.lessons} aria-label={`Lessons in ${title}`}>
          {lessons.map((lesson) => (
            <li key={lesson.position}>
              <span className={styles.lessonNumber}>{position}.{lesson.position}</span>
              <Link className={styles.lessonTitle} href={lessonHref(courseSlug, lesson.slug)}>{lesson.title}</Link>
              {lesson.freePreview && <span className={styles.preview}>Free preview</span>}
              {lesson.durationSeconds != null && (
                <span className={styles.lessonDuration}>{formatDuration(lesson.durationSeconds)}</span>
              )}
            </li>
          ))}
        </ol>
      ) : <p className={styles.empty}>No lessons are available in this module yet.</p>}
    </details>
  );
}
