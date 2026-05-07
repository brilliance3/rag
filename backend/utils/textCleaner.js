export function cleanRawText(text) {
  if (typeof text !== "string") return "";
  return text.replace(/\r\n/g, "\n").replace(/\u00a0/g, " ").trim();
}
