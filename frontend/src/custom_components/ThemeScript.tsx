"use client";

const code = `try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

// Runs before the page is shown, so light mode does not flash dark first.
// It only has to run in the HTML from the server. In the browser the type is plain
// text, because React warns about scripts there. This is from the Next.js guide.
export default function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}
