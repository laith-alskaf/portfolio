// Cloudinary delivers the original upload unless the URL asks for a size and format.
// cld(url, width) adds automatic format/quality and caps the width; other URLs pass through unchanged.

const MARK = "/image/upload/";

export function cld(url, width, extra = "") {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes(MARK)) return url;
  const [head, tail] = url.split(MARK);
  // Already transformed (first path segment is not the version "v123..."): leave it alone.
  if (!/^v\d+\//.test(tail)) return url;
  const t = ["f_auto", "q_auto", "c_limit", `w_${width}`, extra].filter(Boolean).join(",");
  return `${head}${MARK}${t}/${tail}`;
}

// A srcset with a few widths, for images that are shown at different sizes.
export function cldSrcSet(url, widths) {
  if (cld(url, widths[0]) === url) return undefined;
  return widths.map((w) => `${cld(url, w)} ${w}w`).join(", ");
}
