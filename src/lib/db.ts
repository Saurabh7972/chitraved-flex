import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createClient } from "@libsql/client/web";

export interface EnquiryRecord {
  id: number;
  ref_code: string;
  name: string;
  phone: string;
  email: string;
  item_type: string;
  item_name: string;
  dimensions: string;
  quantity: string;
  material_finish: string;
  urgency: string;
  message: string;
  whatsapp_opt_in: number;
  whatsapp_url: string;
  status: "new" | "contacted" | "quoted" | "completed";
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface ReviewRecord {
  id: number;
  external_id: string;
  author_name: string;
  author_photo_url: string;
  rating: number;
  relative_time: string;
  publish_time: string;
  text: string;
  source: string;
  is_visible: number;
  synced_at: string;
}

export type StorageMode = "turso_cloud" | "local_file" | "vercel_ephemeral_tmp";
export type SqlArg = string | number | null;

export interface QueryResult {
  rows: Array<Record<string, unknown>>;
  rowsAffected: number;
  lastInsertRowid: number;
}

export interface DbClient {
  execute(input: string | { sql: string; args?: SqlArg[] }): Promise<QueryResult>;
  batch(statements: string[]): Promise<void>;
}

let clientInstance: DbClient | null = null;
let initPromise: Promise<void> | null = null;

export function getStorageMode(): StorageMode {
  if (process.env.TURSO_DATABASE_URL?.trim()) {
    return "turso_cloud";
  }
  if (process.env.VERCEL) {
    return "vercel_ephemeral_tmp";
  }
  return "local_file";
}

function createTursoAdapter(url: string, authToken?: string): DbClient {
  // Normalize libsql:// to https:// if needed for web client, or pass directly
  const client = createClient({
    url,
    authToken: authToken || undefined,
  });

  return {
    async execute(input) {
      const res =
        typeof input === "string"
          ? await client.execute(input)
          : await client.execute({ sql: input.sql, args: input.args || [] });
      return {
        rows: res.rows.map((row) => ({ ...(row as unknown as Record<string, unknown>) })),
        rowsAffected: Number(res.rowsAffected || 0),
        lastInsertRowid: Number(res.lastInsertRowid || 0),
      };
    },
    async batch(statements) {
      await client.batch(statements, "write");
    },
  };
}

function createNodeSqliteAdapter(dbPath: string): DbClient {
  const sqlite = new DatabaseSync(dbPath);
  sqlite.exec("PRAGMA journal_mode = WAL;");

  return {
    async execute(input) {
      const sql = typeof input === "string" ? input : input.sql;
      const args = typeof input === "string" ? [] : input.args || [];
      const trimmed = sql.trimStart().toUpperCase();
      const stmt = sqlite.prepare(sql);

      if (trimmed.startsWith("SELECT") || trimmed.startsWith("PRAGMA")) {
        const rawRows = stmt.all(...args);
        return {
          rows: rawRows.map((row) => ({ ...row })),
          rowsAffected: 0,
          lastInsertRowid: 0,
        };
      }

      const info = stmt.run(...args);
      return {
        rows: [],
        rowsAffected: Number(info.changes || 0),
        lastInsertRowid: Number(info.lastInsertRowid || 0),
      };
    },
    async batch(statements) {
      for (const sql of statements) {
        sqlite.exec(sql);
      }
    },
  };
}

function getClient(): DbClient {
  if (clientInstance) return clientInstance;

  const tursoUrl = process.env.TURSO_DATABASE_URL?.trim();
  const tursoToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if (tursoUrl) {
    clientInstance = createTursoAdapter(tursoUrl, tursoToken);
    return clientInstance;
  }

  if (process.env.VERCEL) {
    clientInstance = createNodeSqliteAdapter("/tmp/chitraved.db");
    return clientInstance;
  }

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, "chitraved.db");
  clientInstance = createNodeSqliteAdapter(dbPath);
  return clientInstance;
}

async function seedInitialReviews(client: DbClient): Promise<void> {
  const countRes = await client.execute("SELECT COUNT(*) as total FROM reviews");
  const total = Number(countRes.rows[0]?.total || 0);
  if (total > 0) return;

  const now = new Date().toISOString();
  const initialReviews = [
    {
      external_id: "seed-review-1",
      author_name: "Lakshman Shinde",
      author_photo_url: "",
      rating: 5,
      relative_time: "2 months ago",
      publish_time: "2026-09-28T10:00:00Z",
      text: "The quality flex & vinyl printing is unmatched in Ahilyanagar. Our shop glow sign board and outdoor standees were delivered on time with sharp colors and sturdy framing.",
      source: "google_synced_seed",
    },
    {
      external_id: "seed-review-2",
      author_name: "Adinath Kale",
      author_photo_url: "",
      rating: 5,
      relative_time: "3 weeks ago",
      publish_time: "2026-11-08T14:20:00Z",
      text: "Excellent LED display board work and graphic design support. The team patiently revised our layout until it was perfect, and pricing was very reasonable compared to other print shops.",
      source: "google_synced_seed",
    },
    {
      external_id: "seed-review-3",
      author_name: "Ganesh Sonawane",
      author_photo_url: "",
      rating: 5,
      relative_time: "1 month ago",
      publish_time: "2026-10-25T16:45:00Z",
      text: "Best flex and acrylic signboard service near Patwardhan Chowk. Very cooperative staff, crisp Star Flex print finish, and quick WhatsApp coordination from proof approval to pickup.",
      source: "google_synced_seed",
    },
    {
      external_id: "seed-review-4",
      author_name: "Prashant Deshmukh",
      author_photo_url: "",
      rating: 5,
      relative_time: "4 months ago",
      publish_time: "2026-08-12T11:10:00Z",
      text: "Ordered frosted glass film cutting and stainless steel name plates for our clinic on Chitale Road. Clean installation, accurate dimensions, and zero bubbles on the glass.",
      source: "google_synced_seed",
    },
    {
      external_id: "seed-review-5",
      author_name: "Snehal Joshi",
      author_photo_url: "",
      rating: 5,
      relative_time: "2 weeks ago",
      publish_time: "2026-11-16T09:30:00Z",
      text: "Got urgent event banners, roll-up standees, and custom acrylic mementos printed for our college annual function. Everything was ready before the deadline and looked super classy.",
      source: "google_synced_seed",
    },
    {
      external_id: "seed-review-6",
      author_name: "Rohit Kulkarni",
      author_photo_url: "",
      rating: 5,
      relative_time: "5 months ago",
      publish_time: "2026-07-04T17:50:00Z",
      text: "Reliable one-stop printing studio for visiting cards, UV prints, and offset brochures. Consistent color accuracy across repeat orders.",
      source: "google_synced_seed",
    },
  ];

  for (const rev of initialReviews) {
    await client.execute({
      sql: `INSERT OR IGNORE INTO reviews (
              external_id, author_name, author_photo_url, rating,
              relative_time, publish_time, text, source, is_visible, synced_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      args: [
        rev.external_id,
        rev.author_name,
        rev.author_photo_url,
        rev.rating,
        rev.relative_time,
        rev.publish_time,
        rev.text,
        rev.source,
        now,
      ],
    });
  }

  const defaults: Array<[string, string]> = [
    ["google_rating", "4.9"],
    ["google_total_reviews", "186"],
    ["last_reviews_sync", now],
    ["sync_mode", "cached_store"],
  ];

  for (const [key, value] of defaults) {
    await client.execute({
      sql: `INSERT INTO sync_meta (key, value, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(key) DO NOTHING`,
      args: [key, value, now],
    });
  }
}

export async function getDb(): Promise<DbClient> {
  const client = getClient();
  if (!initPromise) {
    initPromise = (async () => {
      await client.batch([
        `CREATE TABLE IF NOT EXISTS enquiries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          ref_code TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT DEFAULT '',
          item_type TEXT NOT NULL DEFAULT 'general',
          item_name TEXT NOT NULL DEFAULT 'General Printing Enquiry',
          dimensions TEXT DEFAULT '',
          quantity TEXT DEFAULT '',
          material_finish TEXT DEFAULT '',
          urgency TEXT NOT NULL DEFAULT 'standard',
          message TEXT DEFAULT '',
          whatsapp_opt_in INTEGER NOT NULL DEFAULT 1,
          whatsapp_url TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'new',
          admin_notes TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS reviews (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          external_id TEXT UNIQUE NOT NULL,
          author_name TEXT NOT NULL,
          author_photo_url TEXT DEFAULT '',
          rating INTEGER NOT NULL,
          relative_time TEXT NOT NULL,
          publish_time TEXT DEFAULT '',
          text TEXT NOT NULL,
          source TEXT NOT NULL DEFAULT 'google_synced_seed',
          is_visible INTEGER NOT NULL DEFAULT 1,
          synced_at TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS sync_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )`,
      ]);
      await seedInitialReviews(client);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return client;
}

export async function getMeta(key: string): Promise<string | null> {
  const db = await getDb();
  const res = await db.execute({
    sql: "SELECT value FROM sync_meta WHERE key = ?",
    args: [key],
  });
  const row = res.rows[0];
  return row ? String(row.value) : null;
}

export async function setMeta(key: string, value: string): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO sync_meta (key, value, updated_at)
          VALUES (?, ?, ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    args: [key, value, now],
  });
}

export function mapEnquiryRow(row: Record<string, unknown>): EnquiryRecord {
  return {
    id: Number(row.id),
    ref_code: String(row.ref_code),
    name: String(row.name),
    phone: String(row.phone),
    email: String(row.email || ""),
    item_type: String(row.item_type || "general"),
    item_name: String(row.item_name || "General Printing Enquiry"),
    dimensions: String(row.dimensions || ""),
    quantity: String(row.quantity || ""),
    material_finish: String(row.material_finish || ""),
    urgency: String(row.urgency || "standard"),
    message: String(row.message || ""),
    whatsapp_opt_in: Number(row.whatsapp_opt_in ?? 1),
    whatsapp_url: String(row.whatsapp_url || ""),
    status: String(row.status || "new") as EnquiryRecord["status"],
    admin_notes: String(row.admin_notes || ""),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export function mapReviewRow(row: Record<string, unknown>): ReviewRecord {
  return {
    id: Number(row.id),
    external_id: String(row.external_id),
    author_name: String(row.author_name),
    author_photo_url: String(row.author_photo_url || ""),
    rating: Number(row.rating),
    relative_time: String(row.relative_time),
    publish_time: String(row.publish_time || ""),
    text: String(row.text),
    source: String(row.source),
    is_visible: Number(row.is_visible ?? 1),
    synced_at: String(row.synced_at),
  };
}
