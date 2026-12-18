import { type Href, router } from "expo-router";
import type { Route } from "expo-router/react-navigation";
import { isIOS } from "@/shared/lib/platform";

export const DRAWER_PAGES = {
  tasks: "/server-tasks",
  routines: "/server-routines",
  workflows: "/server-workflows",
  dashboard: "/server-dashboard",
  marketplace: "/server-marketplace",
  usage: "/server-usage",
  library: "/server-library",
} as const;

const pagePaths = new Set<string>(Object.values(DRAWER_PAGES));

export function isDrawerPage(pathname: string, params?: Route<string>["params"]): boolean {
  if (pathname === DRAWER_PAGES.tasks && params && "agentId" in params && params.agentId) return false;
  return pagePaths.has(pathname);
}

function drawerPath(href: Href): string {
  if (typeof href === "string") return href;
  return href.pathname;
}

export function pushFromAgentList(href: Href): void {
  const params = typeof href === "string" ? undefined : href.params;
  if (isIOS && isDrawerPage(drawerPath(href), params) && router.canDismiss()) router.dismissAll();
  router.push(href);
}

export function drawerNavigation(pathname: string, params: Route<string>["params"], href: Href) {
  const target = drawerPath(href);
  if (target === "/connected") return pathname === target ? null : "dismissTo";
  const targetParams = typeof href === "string" ? undefined : href.params;
  if (!isDrawerPage(pathname, params) || !isDrawerPage(target, targetParams)) return "push";
  if (pathname === target && params && "serverId" in params && params.serverId === targetParams?.serverId) return null;
  return "replace";
}
