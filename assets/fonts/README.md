# Fonts for generated images

`Roboto-Black.ttf` (900) and `Roboto-Regular.ttf` (400), from Google Fonts
(fonts.gstatic.com), SIL Open Font License 1.1. Used by `app/opengraph-image.tsx`
and `app/apple-icon.tsx` (ImageResponse needs ttf/otf/woff; the site itself
loads Roboto through `next/font`). The favicon's "af" was outlined from
Roboto-Black, so `app/icon.svg` doesn't depend on any font.
