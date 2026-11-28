import { esc } from "../charts/scale.js";

export function sourceNote(text, url) {
  const body = url
    ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`
    : esc(text);
  return `<p class="srcnote">Source: ${body}</p>`;
}
