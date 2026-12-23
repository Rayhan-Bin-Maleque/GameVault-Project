type EmptyBoxProps = {
  text: string;
  children?: React.ReactNode;
};

// Shown when a list has nothing in it. children is an optional button.
export default function EmptyBox({ text, children }: EmptyBoxProps) {
  return (
    <div className="card flex flex-col items-center gap-5 py-14 text-center">
      <svg
        aria-hidden="true"
        viewBox="-2 -2 28 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        className="h-20 text-accent"
      >
        <path d="M0 28V12a12 12 0 0 1 24 0v16l-4-4-4 4-4-4-4 4-4-4z" />
        <circle cx="8" cy="12" r="1.5" />
        <circle cx="16" cy="12" r="1.5" />
      </svg>
      <p className="text-lg text-muted">{text}</p>
      {children}
    </div>
  );
}
