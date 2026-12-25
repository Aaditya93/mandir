export function Mark({ id, className }: { id?: string; className?: string }) {
  return (
    <svg id={id} className={className} viewBox="0 0 44 48" aria-hidden="true">
      <path d="M22 2 42 13v22L22 46 2 35V13Z M2 13l20 12 20-12M22 25v21M8 17v15l9 5V22M27 37V22l9-5v15Z M8 10l14 8 14-8M15 6l7 4 7-4" />
    </svg>
  )
}
