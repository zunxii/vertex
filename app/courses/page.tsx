import type { Metadata } from "next";
import { Suspense } from "react";
import { VertexFrame } from "../vertex-frame";
import homeStyles from "../home.module.css";
import { CourseGrid } from "./course-grid";
import styles from "./course-catalog.module.css";

export const metadata: Metadata = {
  title: "All Courses | Vertex",
  description: "Browse the Vertex course catalog.",
};

export default function CoursesPage() {
  return (
    <VertexFrame coursesCurrent>
      <main className={`${homeStyles.main} ${styles.catalog}`}>
        <h1>All Courses</h1>
        <Suspense fallback={<p className={homeStyles.courseStatus} role="status">Loading courses…</p>}>
          <CourseGrid />
        </Suspense>
      </main>
    </VertexFrame>
  );
}
