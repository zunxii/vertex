import type { Metadata } from "next";
import { Suspense } from "react";
import homeStyles from "../home.module.css";
import { VertexFrame } from "../vertex-frame";
import { SearchResults } from "./search-results";
import styles from "./search.module.css";

export const metadata: Metadata = {
  title: "Search | Vertex",
  description: "Search across Vertex courses and lessons in plain English.",
};

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <VertexFrame>
      <main className={`${homeStyles.main} ${styles.main}`}>
        <Suspense fallback={<SearchFallback />}>
          <SearchView searchParams={searchParams} />
        </Suspense>
      </main>
    </VertexFrame>
  );
}

async function SearchView({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = typeof rawQuery === "string" ? rawQuery.trim().slice(0, 200) : "";

  return <SearchResults key={query} initialQuery={query} />;
}

function SearchFallback() {
  return (
    <section className={styles.hero} aria-label="Loading search">
      <p className={styles.eyebrow}>Search Results</p>
      <h1>Search your learning</h1>
      <p className={styles.subtitle} role="status">
        Loading search…
      </p>
    </section>
  );
}
