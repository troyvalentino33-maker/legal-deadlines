import Link from "next/link";
import styles from "./page.module.css";

// Top-level sections of the app. Shown under the page title on each screen.
export function Nav({ active }: { active: "deadlines" | "appointments" }) {
  return (
    <nav className={styles.nav}>
      <Link
        href="/"
        className={`${styles.navLink} ${active === "deadlines" ? styles.navActive : ""}`}
      >
        Deadlines
      </Link>
      <Link
        href="/appointments"
        className={`${styles.navLink} ${active === "appointments" ? styles.navActive : ""}`}
      >
        Appointments
      </Link>
    </nav>
  );
}
