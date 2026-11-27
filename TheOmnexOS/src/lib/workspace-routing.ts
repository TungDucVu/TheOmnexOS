export const WORKSPACE_SECTIONS = [
  "workspace",
  "incoming_threads",
  "brain_vault",
  "calendar",
  "to_do",
] as const;

export type WorkspaceRouteSection = (typeof WORKSPACE_SECTIONS)[number];
export type OmnexAppView = "threads" | "vault" | "calendar" | "todo";

export function isWorkspaceSection(
  value: string
): value is WorkspaceRouteSection {
  return (WORKSPACE_SECTIONS as readonly string[]).includes(value);
}

export function slugifyWorkspaceName(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "workspace";
}

export function workspacePath(
  workspaceName: string,
  section: WorkspaceRouteSection = "workspace",
  prefix = ""
): string {
  const cleanPrefix = prefix ? `/${prefix.replace(/^\/+|\/+$/g, "")}` : "";
  return `${cleanPrefix}/${slugifyWorkspaceName(workspaceName)}/${section}`;
}

export function sectionToView(section: WorkspaceRouteSection): OmnexAppView {
  switch (section) {
    case "brain_vault":
      return "vault";
    case "calendar":
      return "calendar";
    case "to_do":
      return "todo";
    case "workspace":
    case "incoming_threads":
    default:
      return "threads";
  }
}

export function viewToSection(view: OmnexAppView): WorkspaceRouteSection {
  switch (view) {
    case "vault":
      return "brain_vault";
    case "calendar":
      return "calendar";
    case "todo":
      return "to_do";
    case "threads":
    default:
      return "incoming_threads";
  }
}
