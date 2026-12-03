import { Suspense } from "react";
import Link from "next/link";
import { signup } from "../auth-actions";
import { Logo } from "../logo";
import styles from "../auth.module.css";

const ERRORS: Record<string, string> = {
  invalid: "Enter a valid email and a password of at least 8 characters.",
  exists: "That email is already registered.",
  slow: "Too many sign-ups from this device. Please wait a little while and try again.",
};

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <Logo className={styles.logo} />
          <h1 className={styles.title}>Create your account</h1>
        </div>
        <p className={styles.sub}>Your deadlines stay private to you.</p>

        <Suspense fallback={null}>
          <SignupError searchParams={searchParams} />
        </Suspense>

        <form action={signup}>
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
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
          <button className={styles.button} type="submit">
            Create account
          </button>
        </form>

        <p className={styles.alt}>
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}

// Reading searchParams is request-time data, so it streams in behind Suspense.
async function SignupError({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (!error) return null;
  return <div className={styles.error}>{ERRORS[error] ?? "Something went wrong."}</div>;
}
