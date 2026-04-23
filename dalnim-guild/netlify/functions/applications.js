// netlify/functions/applications.js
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

    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body);
      const { nickname, job, level, freq, avail_days, discord, intro } = body;

      if (!nickname || !job || !level || !freq || !intro) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: '필수 항목을 모두 입력해 주세요.' }) };
      }

      // 중복 닉네임 체크
      const [existing] = await conn.execute(
        `SELECT id FROM members WHERE nickname = ?`, [nickname]
      );
      if (existing.length > 0) {
        return { statusCode: 409, headers, body: JSON.stringify({ error: '이미 길드원인 닉네임입니다.' }) };
      }

      const [dupApp] = await conn.execute(
        `SELECT id FROM applications WHERE nickname = ? AND status = '대기중'`, [nickname]
      );
      if (dupApp.length > 0) {
        return { statusCode: 409, headers, body: JSON.stringify({ error: '이미 신청서가 접수되어 있습니다.' }) };
      }

      await conn.execute(
        `INSERT INTO applications (nickname, job, level, freq, avail_days, discord, intro)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [nickname, job, parseInt(level), freq, avail_days, discord || null, intro]
      );

      return { statusCode: 201, headers, body: JSON.stringify({ message: '신청서가 접수되었습니다.' }) };
    }

    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };

  } catch (err) {
    console.error(err);
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  } finally {
    if (conn) await conn.end();
  }
};
