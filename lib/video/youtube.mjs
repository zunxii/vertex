/** @param {string | null | undefined} value */
export function youtubeVideoId(value) {
  if (!value) return undefined;
  let url;
  try {
    url = new URL(value);
  } catch {
    return undefined;
  }
  if (url.protocol !== "https:") return undefined;

  const [kind, pathId] = url.pathname.slice(1).split("/");
  let id;
  if (url.hostname === "youtu.be") {
    id = kind;
  } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
    if (kind === "watch") id = url.searchParams.get("v");
    else if (["embed", "shorts", "live"].includes(kind)) id = pathId;
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : undefined;
}
