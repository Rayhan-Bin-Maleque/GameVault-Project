export function formatPrice(price: string | number) {
  return `$${Number(price).toFixed(2)}`;
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export function formatTime(date: string) {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Order IDs are long, so pages show the first 8 characters.
export function shortId(id: string) {
  return `#${id.slice(0, 8).toUpperCase()}`;
}

// "WAITING_FOR_CUSTOMER" becomes "Waiting for customer"
export function formatWord(word: string) {
  const text = word.replaceAll("_", " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// A picture behind white text. It is dark on the left, so the text is easy to read.
export function bannerImage(url: string): string {
  return `linear-gradient(to right, rgb(0 0 0 / 0.85), rgb(0 0 0 / 0.7) 50%, rgb(0 0 0 / 0.05)), url(${JSON.stringify(url)})`;
}
