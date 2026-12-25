'use client'

export default function ErrorPage() {
  return (
    <main className="page-error" role="alert">
      <p>Something went wrong while opening the walkthrough.</p>
      {/* A full reload, because the engine can only be started once per page. */}
      <button type="button" onClick={() => location.reload()}>
        Try again
      </button>
    </main>
  )
}
