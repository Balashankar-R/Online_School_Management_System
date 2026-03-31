import bcrypt from "bcrypt";
import { getDb } from "./mongo.js";

async function nextNumericId(db, collectionName) {
  const last = await db
    .collection(collectionName)
    .find({}, { projection: { _id: 1 } })
    .sort({ _id: -1 })
    .limit(1)
    .toArray();
  return (last[0]?._id ?? 0) + 1;
}

export async function ensureDefaultUsers() {
  const db = await getDb();

  // Create minimal indexes needed for auth stability
  await db.collection("Users").createIndex({ email: 1 }, { unique: true });

  const defaults = [
    { email: "admin@school.com", password: "admin123", role: "Admin" },
    { email: "student@school.com", password: "student123", role: "Student" },
  ];

  for (const u of defaults) {
    const existing = await db.collection("Users").findOne({ email: u.email });
    if (existing?.password_hash) continue;

    const hash = await bcrypt.hash(u.password, 10);
    const _id = existing?._id ?? (await nextNumericId(db, "Users"));

    await db.collection("Users").updateOne(
      { email: u.email },
      {
        $setOnInsert: {
          _id,
          id: _id,
          email: u.email,
          created_at: new Date(),
        },
        $set: {
          password_hash: hash,
          role: u.role,
        },
      },
      { upsert: true }
    );
  }
}

