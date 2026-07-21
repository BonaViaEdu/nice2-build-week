export const PUBLIC_NAVIGATION_EVENT = "nice2:public-navigation";

export function goToPublicRoute(route: string) {
  window.history.pushState({}, "", route);
  window.dispatchEvent(new Event(PUBLIC_NAVIGATION_EVENT));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
