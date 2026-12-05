import Link from "next/link";
import styles from "./lesson.module.css";

export default function LessonNotFound() {
  return (
    <main className={styles.status}>
      <h1>Lesson unavailable</h1>
      <p>We couldn’t find that lesson in this course.</p>
      <Link href="/courses" className="vertex-button vertex-button--secondary">Browse courses</Link>
    </main>
  );
}
