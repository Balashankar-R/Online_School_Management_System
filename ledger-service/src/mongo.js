import { MongoClient } from "mongodb";

let client;
let db;

export async function getDb() {
  if (db) return db;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI");
  client = new MongoClient(uri, { maxPoolSize: 20 });
  await client.connect();
  db = client.db() || client.db("school_sis");
  return db;
}

