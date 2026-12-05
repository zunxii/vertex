import Link from "next/link";
import styles from "./course.module.css";

export default function CourseNotFound() {
  return (
    <section className={styles.missing}>
      <h1>Course unavailable</h1>
      <p>We couldn’t find that course.</p>
      <Link href="/courses" className="vertex-button vertex-button--secondary">Browse courses</Link>
    </section>
  );
}
