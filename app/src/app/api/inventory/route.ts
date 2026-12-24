import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { NextResponse } from "next/server";
import { isSharedState, type VersionedSharedState } from "@/lib/shared-state";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const maxPayloadBytes = 1_000_000;
let schemaReady: Promise<void> | null = null;

function database(): NeonQueryFunction<false, false> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Database is not configured.");
  return neon(connectionString);
}

async function ensureSchema(sql: NeonQueryFunction<false, false>) {
  if (!schemaReady) {
    schemaReady = sql`
      CREATE TABLE IF NOT EXISTS daporbakes_inventory_state (
        singleton_id TEXT PRIMARY KEY CHECK (singleton_id = 'main'),
        revision INTEGER NOT NULL CHECK (revision > 0),
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `.then(() => undefined).catch((error: unknown) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

async function readCurrent(sql: NeonQueryFunction<false, false>): Promise<VersionedSharedState> {
  const rows = await sql`
    SELECT revision, data, updated_at
    FROM daporbakes_inventory_state
    WHERE singleton_id = 'main'
    LIMIT 1
  `;
  if (!rows.length) return { revision: 0, data: null, updatedAt: null };
  const row = rows[0] as { revision: number | string; data: unknown; updated_at: Date | string };
  return {
    revision: Number(row.revision),
    data: row.data as VersionedSharedState["data"],
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  };
}

function response(data: VersionedSharedState, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET() {
  try {
    const sql = database();
    await ensureSchema(sql);
    return response(await readCurrent(sql));
  } catch {
    return NextResponse.json({ error: "Penyimpanan bersama sedang tidak tersedia." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

export async function PUT(request: Request) {
  try {
    const bodyText = await request.text();
    if (Buffer.byteLength(bodyText, "utf8") > maxPayloadBytes) {
      return NextResponse.json({ error: "Data terlalu besar untuk disimpan." }, { status: 413 });
    }

    let body: unknown;
    try { body = JSON.parse(bodyText); } catch {
      return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
    }
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
    }
    const input = body as { expectedRevision?: unknown; data?: unknown };
    if (!Number.isInteger(input.expectedRevision) || Number(input.expectedRevision) < 0 || !isSharedState(input.data)) {
      return NextResponse.json({ error: "Data stok tidak valid." }, { status: 400 });
    }

    const sql = database();
    await ensureSchema(sql);
    const expectedRevision = Number(input.expectedRevision);
    const serialized = JSON.stringify(input.data);

    if (expectedRevision === 0) {
      const inserted = await sql`
        INSERT INTO daporbakes_inventory_state (singleton_id, revision, data)
        VALUES ('main', 1, ${serialized}::jsonb)
        ON CONFLICT (singleton_id) DO NOTHING
        RETURNING revision, data, updated_at
      `;
      if (inserted.length) {
        const row = inserted[0] as { revision: number | string; data: VersionedSharedState["data"]; updated_at: Date | string };
        return response({ revision: Number(row.revision), data: row.data, updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at) }, 201);
      }
      return response(await readCurrent(sql), 409);
    }

    const updated = await sql`
      UPDATE daporbakes_inventory_state
      SET data = ${serialized}::jsonb, revision = revision + 1, updated_at = NOW()
      WHERE singleton_id = 'main' AND revision = ${expectedRevision}
      RETURNING revision, data, updated_at
    `;
    if (!updated.length) return response(await readCurrent(sql), 409);
    const row = updated[0] as { revision: number | string; data: VersionedSharedState["data"]; updated_at: Date | string };
    return response({ revision: Number(row.revision), data: row.data, updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at) });
  } catch {
    return NextResponse.json({ error: "Penyimpanan bersama gagal menyimpan data." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
