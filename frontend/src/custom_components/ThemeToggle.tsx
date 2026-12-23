"use client";

// The theme is saved on <html data-theme="...">, and globals.css has the colors for both.
// The circle is on the left with a sun for day, and on the right with a half moon for night.
export default function ThemeToggle() {
  function handleToggle() {
    const html = document.documentElement;
    const theme = html.dataset.theme === "light" ? "dark" : "light";
    html.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }

  return (
    <button
      type="button"
      aria-label="Switch between day and night mode"
      className="shrink-0 cursor-pointer py-1"
      onClick={handleToggle}
    >
      <span className="block h-8 w-15 rounded-full border border-line bg-surface p-0.75">
        <span className="flex size-6 translate-x-7 items-center justify-center rounded-full bg-primary text-on-primary transition duration-500 light:translate-x-0 light:bg-[#fbbf24] light:text-[#451a03]">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <g className="hidden light:block">
              <circle cx="12" cy="12" r="4" fill="currentColor" />
              <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
            </g>
            <path
              className="light:hidden"
              fill="currentColor"
              stroke="none"
              d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"
            />
          </svg>
        </span>
      </span>
    </button>
  );
}
