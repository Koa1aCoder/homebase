export function formatTime(timeStr, timeFormat = "12h") {
  if (!timeStr) return "All day";
  if (timeFormat === "24h") return timeStr;
  const [h, m] = timeStr.split(":").map(Number);
  if (Number.isNaN(h)) return timeStr;
  const period = h >= 12 ? "PM" : "AM";
  const hr = h % 12 || 12;
  return `${hr}:${String(m || 0).padStart(2, "0")} ${period}`;
}