// netlify/functions/members.js
const mysql = require('mysql2/promise');

const dbConfig = {
  host:     process.env.DB_HOST,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl:      { rejectUnauthorized: false }
};

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  let conn;
  try {
    conn = await mysql.createConnection(dbConfig);

    if (event.httpMethod === 'GET') {
      const [rows] = await conn.execute(
        `SELECT id, nickname, job, level, role, joined_at, discord, note
         FROM members WHERE is_active = TRUE ORDER BY role ASC, level DESC`
      );
      return { statusCode: 200, headers, body: JSON.stringify(rows) };
    }

    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };

  } catch (err) {
    console.error(err);
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  } finally {
    if (conn) await conn.end();
  }
};
