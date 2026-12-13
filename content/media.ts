// Cuts fetched byte size (auto format/quality, capped width) without a visible
// quality hit on these small looping card/background videos.
export function optimizeVideo(url: string): string {
  return url.replace("/video/upload/", "/video/upload/f_auto,q_auto,w_720/");
}

// The glow behind a reel on desktop, like Instagram's: a still of the video,
// drawn blurred (blur(140px)), so a tiny 9:16 frame is plenty.
export function videoGlow(url: string): string {
  return videoStill(url, "so_1,w_72,ar_9:16,c_fill,q_auto");
}

// A JPG frame of a Cloudinary video with the given transformations, in
// place of whatever transformations the URL already had (everything between
// /upload/ and the /v123/ version segment).
function videoStill(url: string, transformations: string): string {
  return url
    .replace(/\/video\/upload\/(?:(?!v\d+\/)[^/]+\/)*/, `/video/upload/${transformations}/`)
    .replace(/\.mp4$/, ".jpg");
}

// A still frame of a Cloudinary video, for grid thumbnails.
export function videoThumbnail(url: string, width = 480): string {
  return videoStill(url, `so_1,w_${width},c_fill,ar_3:4`);
}

// "Original audio · <name>" label from a Cloudinary video URL:
// ".../gta-01_gikuw8.mp4" → "gta 01", ".../PUC-Minas_gp9brr.mp4" → "PUC Minas".
export function videoTitle(url: string): string {
  const file = url.split("/").pop() ?? "";
  // Cloudinary appends a random 6-character suffix to uploaded names.
  const cloudinary = url.includes("res.cloudinary.com/");
  return file
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(cloudinary ? /_[a-z0-9]{6}$/i : /$^/, "")
    .replace(/[-_]+/g, " ")
    .trim();
}
