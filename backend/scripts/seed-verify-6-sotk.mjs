import fs from "fs";
import path from "path";
import { createRequire } from "module";

// Developer ID: Oultra29 — Seed dan verifikasi idempoten 6 akun uji SOTK (password: Sipekak@2026)
const require = createRequire(import.meta.url);
const envPath = path.resolve("D:/Aplikasi/SIPeKaK-DPUPR/backend/.env");

if (fs.existsSync(envPath)) {
  for (const rawLine of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

const { Pool } = require("pg");
let bcrypt = null;
try {
  bcrypt = require("bcryptjs");
} catch {
  try {
    bcrypt = require("bcrypt");
  } catch {
    bcrypt = null;
  }
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || process.env.PGDATABASE,
  user: process.env.DB_USER || process.env.PGUSER,
  password: process.env.DB_PASSWORD || process.env.PGPASSWORD
});

const PLAIN_PASSWORD = process.env.SEED_SOTK_PASSWORD || "Sipekak@2026";
const FALLBACK_HASH = "$2b$10$g/FNZGntt5t8CDSFOI6Ck.t/dcCKYUWSlzYcoBx0ZeT/QPW13CXwO";

const SOTK_ACCOUNTS = [
  { sotk_id: 1, kode: "SEKRETARIAT", nama: "Sekretariat", nip: "198501012010011001", nama_lengkap: "Uji Sekretariat DPUPR", jabatan_struktural: "Pengelola Sekretariat DPUPR", jabatan_kegiatan: "PPTK Kegiatan Sekretariat", no_handphone: "081200000001" },
  { sotk_id: 2, kode: "BINA_MARGA", nama: "Bidang Bina Marga", nip: "198602022011011002", nama_lengkap: "Uji Bina Marga DPUPR", jabatan_struktural: "Pengelola Bidang Bina Marga", jabatan_kegiatan: "PPTK Kegiatan Bina Marga", no_handphone: "081200000002" },
  { sotk_id: 3, kode: "BINA_KONSTRUKSI", nama: "Bidang Bina Konstruksi", nip: "198703032012011003", nama_lengkap: "Uji Bina Konstruksi DPUPR", jabatan_struktural: "Pengelola Bidang Bina Konstruksi", jabatan_kegiatan: "PPTK Kegiatan Bina Konstruksi", no_handphone: "081200000003" },
  { sotk_id: 4, kode: "CIPTA_KARYA", nama: "Bidang Cipta Karya", nip: "198804042013011004", nama_lengkap: "Uji Cipta Karya DPUPR", jabatan_struktural: "Pengelola Bidang Cipta Karya", jabatan_kegiatan: "PPTK Kegiatan Cipta Karya", no_handphone: "081200000004" },
  { sotk_id: 5, kode: "SUMBER_DAYA_AIR", nama: "Bidang Sumber Daya Air", nip: "198905052014011005", nama_lengkap: "Uji Sumber Daya Air DPUPR", jabatan_struktural: "Pengelola Bidang Sumber Daya Air", jabatan_kegiatan: "PPTK Kegiatan Sumber Daya Air", no_handphone: "081200000005" },
  { sotk_id: 6, kode: "TATA_RUANG", nama: "Bidang Tata Ruang", nip: "199006062015011006", nama_lengkap: "Uji Tata Ruang DPUPR", jabatan_struktural: "Pengelola Bidang Tata Ruang", jabatan_kegiatan: "PPTK Kegiatan Tata Ruang", no_handphone: "081200000006" }
];

async function resolvePasswordHash() {
  if (bcrypt && typeof bcrypt.hash === "function") return bcrypt.hash(PLAIN_PASSWORD, 10);
  return FALLBACK_HASH;
}

async function verifyHash(plain, hash) {
  if (!hash) return false;
  if (bcrypt && typeof bcrypt.compare === "function") return bcrypt.compare(plain, hash);
  return hash === FALLBACK_HASH && plain === "Sipekak@2026";
}

async function ensureSotkMaster() {
  const hasSotkTable = await pool.query(`
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'sotk' LIMIT 1
  `);
  if (hasSotkTable.rowCount === 0) return;

  for (const acc of SOTK_ACCOUNTS) {
    await pool.query(
      `
      INSERT INTO sotk (id, kode, nama, urutan, created_at, updated_at)
      VALUES ($1::integer, $2, $3, $1::integer, NOW(), NOW())
      ON CONFLICT (id) DO UPDATE
      SET kode = EXCLUDED.kode, nama = EXCLUDED.nama, urutan = EXCLUDED.urutan, updated_at = NOW()
      `,
      [acc.sotk_id, acc.kode, acc.nama]
    );
  }
}

async function upsertSotkAccounts(passwordHash) {
  for (const acc of SOTK_ACCOUNTS) {
    const existing = await pool.query(`SELECT id, password FROM "user" WHERE nip = $1 LIMIT 1`, [acc.nip]);
    const isPasswordValid = existing.rowCount > 0 ? await verifyHash(PLAIN_PASSWORD, existing.rows[0].password) : false;
    const nextPasswordHash = isPasswordValid ? existing.rows[0].password : passwordHash;

    if (existing.rowCount > 0) {
      await pool.query(
        `
        UPDATE "user"
        SET nama_lengkap = $2, jabatan_struktural = $3, jabatan_kegiatan = $4,
            no_handphone = $5, password = $6, sotk_id = $7::integer, "updatedAt" = NOW()
        WHERE nip = $1
        `,
        [acc.nip, acc.nama_lengkap, acc.jabatan_struktural, acc.jabatan_kegiatan, acc.no_handphone, nextPasswordHash, acc.sotk_id]
      );
    } else {
      await pool.query(
        `
        INSERT INTO "user" (
          nip, nama_lengkap, jabatan_struktural, jabatan_kegiatan,
          no_handphone, photo, password, "createdAt", "updatedAt", sotk_id
        )
        VALUES ($1, $2, $3, $4, $5, NULL, $6, NOW(), NOW(), $7::integer)
        `,
        [acc.nip, acc.nama_lengkap, acc.jabatan_struktural, acc.jabatan_kegiatan, acc.no_handphone, nextPasswordHash, acc.sotk_id]
      );
    }
  }
}

async function verifyAllAccounts() {
  const nips = SOTK_ACCOUNTS.map((a) => a.nip);
  const res = await pool.query(
    `
    SELECT u.id, u.sotk_id, u.nip, u.nama_lengkap, u.password, COUNT(k.id)::integer AS jumlah_kegiatan
    FROM "user" u
    LEFT JOIN kegiatan k ON k.sotk_id = u.sotk_id
    WHERE u.nip = ANY($1::text[])
    GROUP BY u.id, u.sotk_id, u.nip, u.nama_lengkap, u.password
    ORDER BY u.sotk_id ASC
    `,
    [nips]
  );

  const summary = [];
  for (const row of res.rows) {
    summary.push({
      developer: "Oultra29",
      user_id: row.id,
      sotk_id: row.sotk_id,
      nip: row.nip,
      nama_lengkap: row.nama_lengkap,
      password_ok: await verifyHash(PLAIN_PASSWORD, row.password),
      jumlah_kegiatan: row.jumlah_kegiatan
    });
  }

  console.log("=== [Oultra29] Verifikasi Idempoten 6 Akun Uji SOTK ===");
  console.table(summary);
}

try {
  await ensureSotkMaster();
  const hash = await resolvePasswordHash();
  await upsertSotkAccounts(hash);
  await verifyAllAccounts();
} finally {
  await pool.end();
}
