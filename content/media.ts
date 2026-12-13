// Cuts fetched byte size (auto format/quality, capped width) without a visible
// quality hit on these small looping card/background videos.
export function optimizeVideo(url: string): string {
  return url.replace("/video/upload/", "/video/upload/f_auto,q_auto,w_720/");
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
