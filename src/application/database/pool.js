import pkg from 'pg';
import 'dotenv/config';

const { Pool } = pkg;
const pool = new Pool({
    user: process.env.DB_USERNAME,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    max: 10, // Jumlah maksimal koneksi pool
    idleTimeoutMillis: 30000, // Waktu idle sebelum koneksi ditutup
    connectionTimeoutMillis: 2000, // Timeout koneksi
});

export { pool };
