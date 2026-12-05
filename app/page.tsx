import { Show, UserButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Icon, VertexMark } from "./design-system/icons";
import { LearningSearch } from "./learning-search";
import styles from "./home.module.css";

const courses = [
  {
    title: "Next.js for",
    subtitle: "Production",
    description: "Build scalable, high-performance web applications with Next.js.",
    level: "Intermediate",
    duration: "18h 24m",
    mark: { src: "/vertex/nextjs.webp", width: 72, height: 70 },
  },
  {
    title: "Docker",
    subtitle: "Essentials",
    description: "Containerize applications and streamline your development workflow.",
    level: "Beginner",
    duration: "10h 12m",
    mark: { src: "/vertex/docker.webp", width: 81, height: 60 },
  },
  {
    title: "TypeScript",
    subtitle: "Deep Dive",
    description: "Go beyond the basics and write safer, more expressive code.",
    level: "Intermediate",
    duration: "14h 36m",
    mark: { src: "/vertex/typescript.webp", width: 72, height: 70 },
  },
];

export default function Home() {
  return (
    <div className={styles.canvas}>
      <div className={styles.frame}>
        <div className={styles.decoration} aria-hidden="true">
          <div className={styles.topWave} />
          <div className={styles.topOverlap} />
          <div className={styles.bottomLeft} />
          <div className={styles.bottomRight} />
        </div>

        <header className={styles.header}>
          <Link href="/" className={styles.brand}><VertexMark />Vertex</Link>
          <nav className={styles.nav} aria-label="Main">
            <a className={styles.active} href="#courses">Courses</a>
            <span>My Learning</span>
          </nav>
          <div className={styles.account}>
            <span role="img" aria-label="Notifications"><Icon name="bell" /></span>
            <Suspense>
              <Show when="signed-out">
                <div className={styles.authActions}>
                  <Link href="/sign-in" className={styles.signIn}>Sign in</Link>
                  <Link href="/sign-up" className={styles.signUp}>Sign up</Link>
                </div>
              </Show>
              <Show when="signed-in">
                <UserButton appearance={{ elements: { avatarBox: styles.accountAvatar } }} />
              </Show>
            </Suspense>
          </div>
        </header>

        <main className={styles.main}>
          <section className={styles.hero} aria-labelledby="hero-title">
            <p className={styles.eyebrow}>Intelligent Learning</p>
            <h1 id="hero-title">Search your learning<br className={styles.desktopBreak} />{" "}in plain English.</h1>
            <p className={styles.intro}>
              Vertex understands what you want to learn and finds the exact lessons across all your courses.
            </p>
            <LearningSearch />
            <a href="#courses" className={`vertex-button vertex-button--primary ${styles.explore}`}>
              Explore Courses <Icon name="arrow" />
            </a>
          </section>

          <section className={styles.catalog} id="courses" aria-labelledby="courses-title">
            <div className={styles.catalogHeader}>
              <h2 id="courses-title">All Courses</h2>
              <a href="#course-list">View all courses <Icon name="arrow" /></a>
            </div>
            <ul className={styles.cards} id="course-list">
              {courses.map(({ title, subtitle, description, level, duration, mark }) => (
                <li key={title}>
                  <article className={`vertex-surface ${styles.card}`}>
                    <div className={styles.courseMark}><Image {...mark} alt="" /></div>
                    <h3>{title}<br />{" "}{subtitle}</h3>
                    <p>{description}</p>
                    <footer className={styles.courseMeta}>
                      <span><Icon name="bars" />{level}</span>
                      <span><Icon name="clock" />{duration}</span>
                    </footer>
                  </article>
                </li>
              ))}
            </ul>
          </section>
          <p className={styles.weekly}><Icon name="star" />New courses and lessons added every week.</p>
        </main>
      </div>
    </div>
  );
}
