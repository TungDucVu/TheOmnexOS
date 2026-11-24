export interface OwnedWorkspace {
  id: string;
  userId: string;
}

export interface WorkspaceScopedRecord {
  id: string;
  workspaceId: string;
}

/**
 * Defense-in-depth tenant isolation guard in application code,
 * complementing PostgreSQL Row Level Security (RLS).
 */
export function assertWorkspaceOwnership(
  workspace: OwnedWorkspace | null | undefined,
  authenticatedUserId: string
): boolean {
  if (!workspace || !authenticatedUserId) {
    return false;
  }
  return workspace.userId === authenticatedUserId;
}

/**
 * Ensures records passed into AI context or returned to UI strictly match the verified workspaceId.
 */
export function filterByWorkspace<T extends WorkspaceScopedRecord>(
  records: readonly T[],
  workspaceId: string
): T[] {
  if (!workspaceId) return [];
  return records.filter((item) => item.workspaceId === workspaceId);
}
