import { db, auditLogs } from "@/lib/db";

interface AuditOptions {
  actorId?: string;
  action: string;
  entityType: string;
  entityId: string;
  beforeState?: Record<string, unknown>;
  afterState?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Write an audit log entry. Call from every sensitive Server Action.
 * This is fire-and-forget — failures are logged but do not block the main operation.
 */
export async function logAudit(opts: AuditOptions): Promise<void> {
  try {
    await db.insert(auditLogs).values({
      actorId:     opts.actorId,
      action:      opts.action,
      entityType:  opts.entityType,
      entityId:    opts.entityId,
      beforeState: opts.beforeState ?? null,
      afterState:  opts.afterState ?? null,
      ipAddress:   opts.ipAddress,
      userAgent:   opts.userAgent,
    });
  } catch (err) {
    // Audit failures should not block the main operation
    console.error("[audit] Failed to write audit log:", err);
  }
}
