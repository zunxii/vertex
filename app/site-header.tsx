import { Show, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { Suspense } from "react";
import { Icon, VertexMark } from "./design-system/icons";
import styles from "./home.module.css";

export function SiteHeader({
  className,
  coursesCurrent,
}: {
  className?: string;
  coursesCurrent?: boolean;
}) {
  return (
    <header className={`${styles.header} ${className ?? ""}`}>
      <Link href="/" className={styles.brand}><VertexMark />Vertex</Link>
      <nav className={styles.nav} aria-label="Main">
        <Link className={styles.active} href="/courses" aria-current={coursesCurrent ? "page" : undefined}>Courses</Link>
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
  );
}
