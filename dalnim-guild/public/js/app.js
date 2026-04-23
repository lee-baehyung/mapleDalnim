/* ── 달님 길드 app.js ── */

// API 기본 경로 (Netlify Functions)
const API = '/.netlify/functions';

// ── 탭 전환 ─────────────────────────────────────────────
function goTab(name) {
  document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(name)?.classList.add('active');
  document.querySelector(`.nav-btn[data-tab="${name}"]`)?.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // 탭별 데이터 로드
  if (name === 'home')    loadNotices();
  if (name === 'members') loadMembers();
  if (name === 'vote')    loadRaids();
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    goTab(btn.dataset.tab);
    document.getElementById('mainNav').classList.remove('open');
  });
});

document.getElementById('hamburger')?.addEventListener('click', () => {
  document.getElementById('mainNav').classList.toggle('open');
});

// ── 별빛 생성 ─────────────────────────────────────────────
(function createStars() {
  const el = document.getElementById('stars');
  if (!el) return;
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('div');
    const size = Math.random() * 2 + 1;
    s.style.cssText = `
      position: absolute;
      width: ${size}px; height: ${size}px;
      background: rgba(200,210,255,${Math.random() * 0.6 + 0.2});
      border-radius: 50%;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      animation: twinkle ${Math.random() * 4 + 2}s ease-in-out infinite alternate;
      animation-delay: ${Math.random() * 3}s;
    `;
    el.appendChild(s);
  }
  const style = document.createElement('style');
  style.textContent = `
    @keyframes twinkle {
      from { opacity: 0.2; transform: scale(1); }
      to   { opacity: 1;   transform: scale(1.3); }
    }
  `;
  document.head.appendChild(style);
})();

// ── 토스트 ────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show';
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ── 날짜 포매터 ────────────────────────────────────────────
function fmtDate(str) {
  if (!str) return '-';
  return new Date(str).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

function fmtDateTime(str) {
  if (!str) return '-';
  return new Date(str).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

// ── 공지사항 ───────────────────────────────────────────────
async function loadNotices() {
  const list = document.getElementById('noticeList');
  try {
    const res  = await fetch(`${API}/notices`);
    const data = await res.json();

    if (!data.length) {
      list.innerHTML = '<p style="color:var(--text3);font-size:14px;padding:1rem;">공지사항이 없습니다.</p>';
      return;
    }

    const tagMap = { '공지': 'b-notice', '이벤트': 'b-event', '업데이트': 'b-update' };

    list.innerHTML = data.map(n => `
      <div class="notice-item">
        <div class="notice-item-left">
          <span class="notice-title">${esc(n.title)}</span>
          <span class="notice-meta">${esc(n.author)} · ${fmtDate(n.created_at)}</span>
        </div>
        <div class="notice-item-right">
          <span class="badge ${tagMap[n.tag] || 'b-notice'}">${esc(n.tag)}</span>
        </div>
      </div>
    `).join('');
  } catch {
    list.innerHTML = '<p style="color:var(--text3);font-size:14px;padding:1rem;">데이터를 불러올 수 없습니다. (API 연결 확인)</p>';
  }
}

// ── 길드원 명단 ────────────────────────────────────────────
let allMembers = [];

async function loadMembers() {
  const tbody = document.getElementById('memberBody');
  try {
    const res  = await fetch(`${API}/members`);
    allMembers = await res.json();

    document.getElementById('stat-members').textContent = allMembers.length;
    renderMembers(allMembers);
  } catch {
    tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">데이터를 불러올 수 없습니다.</td></tr>';
  }
}

function renderMembers(list) {
  const tbody = document.getElementById('memberBody');
  const count = document.getElementById('memberCount');

  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">검색 결과가 없습니다.</td></tr>';
    count.textContent = '';
    return;
  }

  const roleClass = { '길드마스터': 'role-master', '부마스터': 'role-vmaster', '길드원': 'role-member' };

  tbody.innerHTML = list.map(m => `
    <tr>
      <td class="member-nick">${esc(m.nickname)}</td>
      <td>${esc(m.job)}</td>
      <td>Lv.${m.level}</td>
      <td><span class="badge ${roleClass[m.role] || 'role-member'}">${esc(m.role)}</span></td>
      <td>${fmtDate(m.joined_at)}</td>
    </tr>
  `).join('');

  count.textContent = `총 ${list.length}명`;
}

// 검색 & 필터
document.getElementById('memberSearch')?.addEventListener('input', filterMembers);
document.getElementById('memberFilter')?.addEventListener('change', filterMembers);

function filterMembers() {
  const q    = document.getElementById('memberSearch').value.toLowerCase();
  const job  = document.getElementById('memberFilter').value;
  const list = allMembers.filter(m =>
    (!q   || m.nickname.toLowerCase().includes(q) || m.job.toLowerCase().includes(q)) &&
    (!job || m.job === job)
  );
  renderMembers(list);
}

// ── 가입 신청서 ────────────────────────────────────────────
document.getElementById('applyForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nickname   = document.getElementById('f-nickname').value.trim();
  const level      = document.getElementById('f-level').value.trim();
  const job        = document.getElementById('f-job').value;
  const freq       = document.getElementById('f-freq').value;
  const intro      = document.getElementById('f-intro').value.trim();
  const discord    = document.getElementById('f-discord').value.trim();
  const days       = [...document.querySelectorAll('#f-days input:checked')].map(c => c.value);

  // 유효성 검사
  let valid = true;
  const setErr = (id, msg) => { document.getElementById(id).textContent = msg; if (msg) valid = false; };

  setErr('err-nickname', !nickname ? '닉네임을 입력해 주세요.' : '');
  setErr('err-level',    !level || level < 1 ? '레벨을 입력해 주세요.' : '');
  setErr('err-job',      !job ? '직업을 선택해 주세요.' : '');
  setErr('err-freq',     !freq ? '접속 빈도를 선택해 주세요.' : '');
  setErr('err-days',     days.length === 0 ? '참여 가능 요일을 하나 이상 선택해 주세요.' : '');
  setErr('err-intro',    !intro ? '자기소개를 입력해 주세요.' : '');

  if (!valid) return;

  const btn = document.getElementById('submitBtn');
  btn.disabled = true;
  btn.textContent = '제출 중...';

  try {
    const res  = await fetch(`${API}/applications`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ nickname, level: parseInt(level), job, freq, avail_days: days.join(','), discord, intro })
    });
    const data = await res.json();

    if (res.ok) {
      showToast(`${nickname}님의 신청서가 접수되었습니다! 🌙`);
      document.getElementById('applyForm').reset();
      document.querySelectorAll('#f-days input').forEach(c => c.checked = false);
    } else {
      showToast(data.error || '오류가 발생했습니다.');
    }
  } catch {
    showToast('서버 연결에 실패했습니다.');
  } finally {
    btn.disabled = false;
    btn.textContent = '신청서 제출하기';
  }
});

// ── 원정대 투표 ────────────────────────────────────────────
let raidData = [];
let myVotes  = {};

async function loadRaids() {
  const nick    = document.getElementById('voterNick').value.trim();
  const raidEl  = document.getElementById('raidList');

  raidEl.innerHTML = '<div class="skeleton-row"></div><div class="skeleton-row"></div>';

  try {
    const url = nick ? `${API}/raids?nickname=${encodeURIComponent(nick)}` : `${API}/raids`;
    const res  = await fetch(url);
    const data = await res.json();
    raidData = data.raids || [];
    myVotes  = data.myVotes || {};
    renderRaids();
  } catch {
    raidEl.innerHTML = '<p style="color:var(--text3);font-size:14px;">데이터를 불러올 수 없습니다.</p>';
  }
}

function renderRaids() {
  const raidEl = document.getElementById('raidList');

  if (!raidData.length) {
    raidEl.innerHTML = '<p style="color:var(--text3);font-size:14px;">등록된 원정대가 없습니다.</p>';
    return;
  }

  raidEl.innerHTML = raidData.map(r => {
    const total  = (r.yes_count || 0) + (r.maybe_count || 0) + (r.no_count || 0);
    const pct    = (n) => total ? Math.round((n / total) * 100) : 0;
    const myVote = myVotes[r.id];

    const vBtnClass = (v) => {
      const map = { '참여가능': 'v-yes', '미정': 'v-maybe', '참여불가': 'v-no' };
      return myVote === v ? map[v] : '';
    };

    const statusBadge = r.status === '모집중'
      ? '<span class="badge b-open">모집 중</span>'
      : r.status === '마감'
        ? '<span class="badge b-priority">마감 임박</span>'
        : '<span class="badge b-closed">완료</span>';

    return `
      <div class="raid-card" id="raid-${r.id}">
        <div class="raid-card-header">
          <span class="raid-title">${esc(r.title)}</span>
          ${statusBadge}
        </div>
        <div class="raid-date">📅 ${fmtDateTime(r.raid_date)} &nbsp;·&nbsp; 마감: ${fmtDate(r.deadline)}</div>
        <div class="vote-btns">
          <button class="vote-btn ${vBtnClass('참여가능')}" onclick="castVote(${r.id}, '참여가능')">✅ 참여 가능</button>
          <button class="vote-btn ${vBtnClass('미정')}"    onclick="castVote(${r.id}, '미정')">🌙 미정</button>
          <button class="vote-btn ${vBtnClass('참여불가')}" onclick="castVote(${r.id}, '참여불가')">❌ 참여 불가</button>
        </div>
        <div class="vote-bars">
          <div class="bar-row">
            <span class="bar-label">참여 가능</span>
            <div class="bar-track"><div class="bar-fill f-yes" style="width:${pct(r.yes_count)}%"></div></div>
            <span class="bar-cnt">${r.yes_count || 0}</span>
          </div>
          <div class="bar-row">
            <span class="bar-label">미정</span>
            <div class="bar-track"><div class="bar-fill f-maybe" style="width:${pct(r.maybe_count)}%"></div></div>
            <span class="bar-cnt">${r.maybe_count || 0}</span>
          </div>
          <div class="bar-row">
            <span class="bar-label">참여 불가</span>
            <div class="bar-track"><div class="bar-fill f-no" style="width:${pct(r.no_count)}%"></div></div>
            <span class="bar-cnt">${r.no_count || 0}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function castVote(raidId, vote) {
  const nick = document.getElementById('voterNick').value.trim();
  if (!nick) { showToast('닉네임을 먼저 입력해 주세요.'); return; }

  try {
    const res = await fetch(`${API}/raids`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ raid_id: raidId, nickname: nick, vote })
    });

    if (res.ok) {
      // 로컬 상태 업데이트
      const prev = myVotes[raidId];
      const raid = raidData.find(r => r.id === raidId);
      if (raid) {
        const keyMap = { '참여가능': 'yes_count', '미정': 'maybe_count', '참여불가': 'no_count' };
        if (prev) raid[keyMap[prev]] = Math.max(0, (raid[keyMap[prev]] || 1) - 1);
        raid[keyMap[vote]] = (raid[keyMap[vote]] || 0) + 1;
      }
      myVotes[raidId] = vote;
      renderRaids();

      const labels = { '참여가능': '참여 가능으로 투표했습니다! ✅', '미정': '미정으로 투표했습니다! 🌙', '참여불가': '참여 불가로 투표했습니다.' };
      showToast(labels[vote]);
    } else {
      const d = await res.json();
      showToast(d.error || '투표 실패');
    }
  } catch {
    showToast('서버 연결에 실패했습니다.');
  }
}

// ── XSS 방지 ──────────────────────────────────────────────
function esc(str) {
  return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── 초기 로드 ─────────────────────────────────────────────
loadNotices();
document.getElementById('stat-members').textContent = '...';
fetch(`${API}/members`).then(r => r.json()).then(d => {
  document.getElementById('stat-members').textContent = d.length ?? '-';
}).catch(() => {
  document.getElementById('stat-members').textContent = '42';
});
