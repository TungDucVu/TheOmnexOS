import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export type IntegrationCategory =
  | "Communication"
  | "Knowledge"
  | "Project management";

export type IntegrationStatus = "Available" | "Early access" | "Coming soon";

export type IntegrationBrandId =
  | "brain-vault"
  | "google"
  | "microsoft"
  | "slack"
  | "notion"
  | "jira-asana";

export interface IntegrationItem {
  id: IntegrationBrandId;
  name: string;
  scope: string;
  description: string;
  category: IntegrationCategory;
  status: IntegrationStatus;
}

function IntegrationBrandIcon({ id }: { id: IntegrationBrandId }) {
  switch (id) {
    case "brain-vault":
      return (
        <FileText className="size-4 text-primary" strokeWidth={1.6} />
      );
    case "google":
      return (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-4"
        >
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.09A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.09Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.09C6.23 6.87 8.88 4.76 12 4.76Z"
          />
        </svg>
      );
    case "microsoft":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
          <rect x="2" y="2" width="9.2" height="9.2" fill="#F25022" />
          <rect x="12.8" y="2" width="9.2" height="9.2" fill="#7FBA00" />
          <rect x="2" y="12.8" width="9.2" height="9.2" fill="#00A4EF" />
          <rect x="12.8" y="12.8" width="9.2" height="9.2" fill="#FFB900" />
        </svg>
      );
    case "slack":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
          <path
            fill="#E01E5A"
            d="M5.5 14.8a2.1 2.1 0 1 1-2.1-2.1h2.1v2.1Zm1.1 0a2.1 2.1 0 1 1 4.2 0v5.3a2.1 2.1 0 1 1-4.2 0v-5.3Z"
          />
          <path
            fill="#36C5F0"
            d="M8.7 5.5a2.1 2.1 0 1 1 2.1-2.1v2.1H8.7Zm0 1.1a2.1 2.1 0 1 1 0 4.2H3.4a2.1 2.1 0 1 1 0-4.2h5.3Z"
          />
          <path
            fill="#2EB67D"
            d="M18.5 8.7a2.1 2.1 0 1 1 2.1 2.1h-2.1V8.7Zm-1.1 0a2.1 2.1 0 1 1-4.2 0V3.4a2.1 2.1 0 1 1 4.2 0v5.3Z"
          />
          <path
            fill="#ECB22E"
            d="M15.3 18.5a2.1 2.1 0 1 1-2.1 2.1v-2.1h2.1Zm0-1.1a2.1 2.1 0 1 1 0-4.2h5.3a2.1 2.1 0 1 1 0 4.2h-5.3Z"
          />
        </svg>
      );
    case "notion":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
          <path
            fill="#F2F2F5"
            d="M4.45 4.18c.82.65 1.13.6 2.67.5l12.4-.75c.3 0 .05-.3-.05-.35L17.4 2.1c-.62-.48-1.44-.77-2.67-.68L3.12 2.25c-.46.05-.56.25-.36.45l1.69 1.48Zm.77 2.86v13.1c0 .7.36.96 1.18.91l13.7-.78c.82-.05.92-.55.92-1.15V6.18c0-.6-.25-.91-.77-.86l-14.2.82c-.56.05-.83.35-.83.9Zm13.45.72c.1.45 0 .9-.46.95l-.67.15v9.67c-.56.3-1.08.46-1.49.46-.67 0-.87-.2-1.39-.82l-4.26-6.7v6.49l1.39.3s0 .9-.98.9l-3.44.2c-.1-.2 0-.7.36-.8l.92-.25V9.56l-1.28-.1c-.1-.45.15-1.1.87-1.15l3.7-.25 4.42 6.76V8.81l-1.18-.1c-.1-.55.3-.95.82-1l3.6-.2Z"
          />
        </svg>
      );
    case "jira-asana":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
          <path
            fill="#2684FF"
            d="M11.53 2.5a.9.9 0 0 0-1.27 0L2.5 10.26a.9.9 0 0 0 0 1.27l4.64 4.64a.9.9 0 0 0 1.27 0l3.12-3.12 3.12 3.12a.9.9 0 0 0 1.27 0l5.58-5.58a.9.9 0 0 0 0-1.27L11.53 2.5Zm0 6.84-3.12 3.12-2.2-2.2 5.32-5.32 5.32 5.32-2.2 2.2-3.12-3.12Z"
          />
          <circle cx="12" cy="18.6" r="2.2" fill="#F06A6A" />
        </svg>
      );
  }
}

export function IntegrationCard({ item }: { item: IntegrationItem }) {
  const isAvailable = item.status === "Available";

  return (
    <div className="flex min-w-0 flex-col justify-between gap-2.5 border-r border-b border-border bg-card/30 p-2.5 transition-colors duration-150 hover:bg-card/60 sm:gap-4 sm:p-4 lg:p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/70 sm:size-8">
            <IntegrationBrandIcon id={item.id} />
          </span>
          <div className="flex min-w-0 flex-col">
            <h3 className="truncate text-[11px] leading-tight font-medium text-foreground sm:text-sm">
              {item.name}
            </h3>
            <span className="truncate font-mono text-[9px] text-muted-foreground sm:text-[10px]">
              {item.scope}
            </span>
          </div>
        </div>

        <span
          className={cn(
            "w-fit shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] sm:text-[10px]",
            isAvailable
              ? "border-[#4cc38a]/35 bg-[#4cc38a]/10 text-[#4cc38a]"
              : "border-border bg-white/[0.02] text-muted-foreground"
          )}
        >
          {item.status}
        </span>
      </div>

      <p className="text-[10px] leading-snug text-muted-foreground sm:text-xs sm:leading-relaxed">
        {item.description}
      </p>
    </div>
  );
}
