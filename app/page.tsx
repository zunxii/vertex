import Link from "next/link";
import { Suspense } from "react";
import { CourseGrid } from "./courses/course-grid";
import { Icon } from "./design-system/icons";
import { LearningSearch } from "./learning-search";
import { VertexFrame } from "./vertex-frame";
import styles from "./home.module.css";

export default function Home() {
  return (
    <VertexFrame>
      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <p className={styles.eyebrow}>Intelligent Learning</p>
          <h1 id="hero-title">Search your learning<br className={styles.desktopBreak} />{" "}in plain English.</h1>
          <p className={styles.intro}>
            Vertex understands what you want to learn and finds the exact lessons across all your courses.
          </p>
          <LearningSearch />
          <Link href="/courses" className={`vertex-button vertex-button--primary ${styles.explore}`}>
            Explore Courses <Icon name="arrow" />
          </Link>
        </section>

        <section className={styles.catalog} id="courses" aria-labelledby="courses-title">
          <div className={styles.catalogHeader}>
            <h2 id="courses-title">All Courses</h2>
            <Link href="/courses">View all courses <Icon name="arrow" /></Link>
          </div>
          <Suspense fallback={<p className={styles.courseStatus} role="status">Loading courses…</p>}>
            <CourseGrid preview />
          </Suspense>
        </section>
        <p className={styles.weekly}><Icon name="star" />New courses and lessons added every week.</p>
      </main>
    </VertexFrame>
  );
}
