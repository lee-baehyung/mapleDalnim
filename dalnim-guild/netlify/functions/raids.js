// netlify/functions/raids.js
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
    const path = event.path; // e.g. /.netlify/functions/raids or /raids/vote

    // GET /raids → 원정대 목록 + 투표 집계
    if (event.httpMethod === 'GET') {
      const [raids] = await conn.execute(
        `SELECT r.id, r.title, r.raid_date, r.deadline, r.status,
                SUM(v.vote = '참여가능')  AS yes_count,
                SUM(v.vote = '미정')      AS maybe_count,
                SUM(v.vote = '참여불가')  AS no_count
         FROM raids r
         LEFT JOIN raid_votes v ON v.raid_id = r.id
         GROUP BY r.id ORDER BY r.raid_date ASC`
      );

      // 닉네임 별 투표 현황 (쿼리스트링으로 nickname 전달 시)
      const nickname = event.queryStringParameters?.nickname;
      let myVotes = {};
      if (nickname) {
        const [votes] = await conn.execute(
          `SELECT raid_id, vote FROM raid_votes WHERE nickname = ?`, [nickname]
        );
        votes.forEach(v => { myVotes[v.raid_id] = v.vote; });
      }

      return { statusCode: 200, headers, body: JSON.stringify({ raids, myVotes }) };
    }

    // POST /raids → 투표 등록/변경
    if (event.httpMethod === 'POST') {
      const { raid_id, nickname, vote } = JSON.parse(event.body);

      if (!raid_id || !nickname || !vote) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: '필수 항목 누락' }) };
      }

      await conn.execute(
        `INSERT INTO raid_votes (raid_id, nickname, vote)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE vote = VALUES(vote)`,
        [raid_id, nickname, vote]
      );

      return { statusCode: 200, headers, body: JSON.stringify({ message: '투표 완료' }) };
    }

    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };

  } catch (err) {
    console.error(err);
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  } finally {
    if (conn) await conn.end();
  }
};
