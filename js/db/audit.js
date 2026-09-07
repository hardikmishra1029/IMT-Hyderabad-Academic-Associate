/**
 * audit.js - Immutable Audit Trail Logger for College ERP
 */

export const AuditService = {
  createLog({ action, entityType, entityId, previousValue = null, newValue = null, description = '' }, currentUser, storage) {
    const logEntry = {
      id: 'AUD-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase(),
      timestamp: new Date().toISOString(),
      userId: currentUser ? currentUser.id : 'SYSTEM',
      userName: currentUser ? `${currentUser.name} (${currentUser.role.toUpperCase()})` : 'System Automated Task',
      role: currentUser ? currentUser.role : 'system',
      action,
      entityType,
      entityId,
      previousValue,
      newValue,
      description
    };

    if (storage) {
      storage.appendAuditLog(logEntry);
    }
    return logEntry;
  }
};
