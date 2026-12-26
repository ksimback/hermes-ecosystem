export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function formatStars(n) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n || 0);
}

// "2026-11-12" → "nov 12, 2026"
export function formatDate(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return `${MONTH_NAMES[m - 1].slice(0, 3).toLowerCase()} ${d}, ${y}`;
}

// "2026-11-16" → "November 2026"
export function monthYear(isoDate) {
  const [y, m] = isoDate.split("-").map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}
