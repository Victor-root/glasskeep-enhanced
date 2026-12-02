import { useEffect, useState } from "react";

// Hash-based routing (#/login, #/notes, #/admin...).
export default function useHashRoute() {
  const [route, setRoute] = useState(window.location.hash || "#/login");
  useEffect(() => {
    const sync = () => setRoute(window.location.hash || "#/login");
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  // `step`: a page opened from another one (create an account, from the
  // sign-in page) gets a history entry the Android back button steps back
  // from. It takes the place of a step the page it leaves was on (the
  // sign-in form opened from the profile picker), so back leads to that
  // page's first screen.
  const navigate = (to, { step = false } = {}) => {
    if (step) {
      if (window.history.state) window.history.replaceState({ step: true }, "", to);
      else window.history.pushState({ step: true }, "", to);
    } else if (window.location.hash !== to) {
      window.location.hash = to;
    }
    setRoute(to);
  };
  // Leaves a page opened as a step the way the back button would.
  const leaveStep = (to) => {
    if (window.history.state?.step) window.history.back();
    else navigate(to);
  };
  return { route, navigate, leaveStep };
}
