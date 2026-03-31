import { getDb } from "../utils/mongo.js";

export function auditLogger(domain) {
  return async (req, _res, next) => {
    const auditable = ["grades", "attendance", "ledger"].includes(domain);
    if (!auditable) return next();

    const { method, originalUrl } = req;
    const userId = req.user?.id || null;
    const role = req.user?.role || null;
    const payload = JSON.stringify({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    try {
      const db = await getDb();
      await db.collection("AuditLogs").insertOne({
        domain,
        http_method: method,
        url: originalUrl,
        user_id: userId,
        role,
        payload: (() => {
          try {
            return JSON.parse(payload);
          } catch (_e) {
            return payload;
          }
        })(),
        created_at: new Date(),
      });
    } catch (e) {
      // Do not block request on audit failure
      // eslint-disable-next-line no-console
      console.error("Audit log failure", e.message);
    }
    next();
  };
}

