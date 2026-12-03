import { Suspense } from "react";
import Link from "next/link";
import { login } from "../auth-actions";
import { Logo } from "../logo";
import styles from "../auth.module.css";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <Logo className={styles.logo} />
          <h1 className={styles.title}>Log in</h1>
        </div>
        <p className={styles.sub}>Welcome back to Muntino.</p>

        <Suspense fallback={null}>
          <LoginError searchParams={searchParams} />
        </Suspense>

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

// Reading searchParams is request-time data, so it streams in behind Suspense.
async function LoginError({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (error === "invalid") return <div className={styles.error}>Wrong email or password.</div>;
  if (error === "slow")
    return <div className={styles.error}>Too many attempts. Please wait a few minutes and try again.</div>;
  return null;
}
