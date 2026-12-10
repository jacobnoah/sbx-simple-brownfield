import styles from "./page.module.css";

export function ApiDown({ address, reason }: { address: string | undefined; reason: string }) {
  return (
    <div className={styles.downWrap}>
      <section role="alert" aria-labelledby="down-heading" className={styles.down}>
        <div className={styles.downIcon}>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 2l20 20" />
            <path d="M8.5 16.5a5 5 0 0 1 7 0" />
            <path d="M5 12.9a10 10 0 0 1 5.2-2.8" />
            <path d="M14.5 10.3A10 10 0 0 1 19 12.9" />
            <path d="M12 20h.01" />
          </svg>
        </div>
        <h2 id="down-heading" className={styles.downHeading}>
          The board could not load
        </h2>
        <p className={styles.downText}>
          The web app could not reach the Taskboard API at{" "}
          <code className={styles.code}>{address ?? "(API_URL is not set)"}</code>. No tasks are
          shown, and new tasks cannot be added until it responds.
        </p>
        <div className={styles.downSteps}>
          <p className={styles.downStepsHeading}>Start the API, then try again</p>
          <code className={styles.mono}>dotnet run --project src/Taskboard.Api</code>
          <p className={styles.downHint}>The address comes from the API_URL environment variable.</p>
        </div>
        <div className={styles.downActions}>
          {/* A plain GET form, so the browser reloads the page and the server fetches again. */}
          <form action="/" method="get">
            <button type="submit" className={styles.button}>
              Try again
            </button>
          </form>
          <span className={styles.downReason}>Error: {reason}</span>
        </div>
      </section>
    </div>
  );
}
