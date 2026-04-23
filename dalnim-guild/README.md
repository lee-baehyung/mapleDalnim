# 🌙 달님 길드 홈페이지

메이플랜드 달님 길드 공식 홈페이지입니다.

## 📁 프로젝트 구조

```
dalnim-guild/
├── public/               # 정적 프론트엔드 (Netlify 배포)
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
├── netlify/
│   └── functions/        # 서버리스 API (Node.js)
│       ├── members.js        → GET  /members
│       ├── applications.js   → POST /applications
│       ├── raids.js          → GET/POST /raids
│       └── notices.js        → GET  /notices
├── sql/
│   └── schema.sql        # DB 테이블 생성 + 샘플 데이터
├── netlify.toml
├── package.json
└── .env.example
```

## ⚙️ 로컬 개발 환경 설정

### 1. Node.js 패키지 설치
```bash
npm install
```

### 2. MySQL DB 준비

**Railway (무료 MySQL 클라우드) 추천:**
1. [railway.app](https://railway.app) → New Project → MySQL
2. `schema.sql` 내용을 MySQL 콘솔에서 실행
3. 연결 정보(Host, User, Password, DB Name) 복사

### 3. 환경변수 설정
```bash
cp .env.example .env
```
`.env` 파일을 열어서 Railway에서 복사한 DB 연결 정보를 입력하세요.

### 4. 로컬 실행
```bash
npx netlify dev
```
→ `http://localhost:8888` 에서 확인

## 🚀 Netlify 배포

### 자동 배포 (GitHub 연동 — 추천)
1. 이 프로젝트를 GitHub에 push
2. [netlify.com](https://netlify.com) → Add new site → Import from GitHub
3. Build settings는 자동으로 `netlify.toml` 에서 읽음
4. Site settings > Environment variables 에서 `.env` 의 값들을 등록
5. Deploy!

### 수동 배포
```bash
npx netlify deploy --prod
```

## 📊 DB 테이블 구조

| 테이블        | 설명              |
|-------------|-----------------|
| members     | 길드원 명단          |
| applications| 가입 신청서          |
| raids       | 원정대 일정          |
| raid_votes  | 원정대 투표 결과       |
| notices     | 공지사항            |

## 🔧 기능 목록

- **홈**: 공지사항, 길드 통계, 빠른 이동
- **길드원 명단**: 검색·필터, 직위별 표시
- **모집 공고**: 직업별 모집 현황
- **가입 신청**: 유효성 검사 + DB 저장
- **원정대 투표**: 닉네임 기반 실시간 투표

## 📝 추후 개선 아이디어

- [ ] 관리자 페이지 (신청서 승인/거절, 공지 등록)
- [ ] 길드원 로그인 (JWT 인증)
- [ ] Discord Webhook 연동 (신청 알림)
- [ ] 보스 파티 신청 기능
