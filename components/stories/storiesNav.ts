// Whether the story viewer was opened from inside the site (a highlight on
// the profile), so closing it can go back there instead of loading the
// profile again. A module variable survives client-side navigation only,
// which is exactly the case where going back is right.
let openedInApp = false;

export function markOpenedInApp() {
  openedInApp = true;
}

export function wasOpenedInApp() {
  return openedInApp;
}
