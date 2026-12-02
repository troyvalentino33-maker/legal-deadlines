import Link from "next/link";
import { login } from "../auth-actions";
import styles from "../auth.module.css";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Log in</h1>
        <p className={styles.sub}>Welcome back to your deadline tracker.</p>

        {error === "invalid" && <div className={styles.error}>Wrong email or password.</div>}

        <form action={login}>
          <label className={styles.field}>
            <span className={styles.label}>Email</span>
            <input className={styles.input} name="email" type="email" autoComplete="email" required />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Password</span>
            <input
              className={styles.input}
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button className={styles.button} type="submit">
            Log in
          </button>
        </form>

        <p className={styles.alt}>
          No account? <Link href="/signup">Create one</Link>
        </p>
      </div>
    </div>
  );
}
