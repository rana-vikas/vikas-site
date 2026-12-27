import { mainNav } from "@/config/navigation";
import { NavChrome } from "@/components/navigation/NavChrome";

// No session lookup here: reading the auth cookie would force every page to
// render per request instead of being built ahead of time.
export function Nav() {
  return <NavChrome mainNav={mainNav} />;
}
