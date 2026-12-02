export function ArchArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 160" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M55 140V75a45 45 0 0 1 90 0v65" />
      <path d="M78 140V95a22 22 0 0 1 44 0v45" />
      <path d="M30 140h140" strokeLinecap="round" />
    </svg>
  );
}

export function DomeArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M120 20v14" /><circle cx="120" cy="38" r="4" />
      <path d="M85 80a35 35 0 0 1 70 0v100H85z" />
      <path d="M40 180v-60a22 22 0 0 1 44 0v60" />
      <path d="M156 180v-60a22 22 0 0 1 44 0v60" />
      <path d="M102 180v-60a18 18 0 0 1 36 0v60" />
      <path d="M20 180h200" strokeLinecap="round" />
    </svg>
  );
}
