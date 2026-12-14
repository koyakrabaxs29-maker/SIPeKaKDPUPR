/**
 * Database Connection Config - SIPeKaK Bidang SDA DPUPR Karimun
 * Developer ID: Oultra29
 */

const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

// Menggunakan connectionString dari .env agar otomatis membaca DATABASE_URL
const pool = new Pool({
    connectionString: process.env.DATABASE_URL || "postgresql://postgres:808618@localhost:5432/silapadu_db?schema=public"
});

pool.on('connect', () => {
    // Koneksi berhasil terjalin
});

pool.on('error', (err) => {
    console.error('[Oultra29] PostgreSQL Pool Error:', err.message);
});

module.exports = {
    pool,
    query: (text, params) => pool.query(text, params)
};