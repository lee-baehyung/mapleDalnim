-- 달님 길드 데이터베이스 스키마
-- MySQL 기준 (SQLite 호환 가능)

CREATE DATABASE IF NOT EXISTS dalnim_guild CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dalnim_guild;

-- 길드원 명단
CREATE TABLE IF NOT EXISTS members (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nickname    VARCHAR(50)  NOT NULL UNIQUE,
  job         VARCHAR(50)  NOT NULL,
  level       INT          NOT NULL,
  role        ENUM('길드마스터','부마스터','길드원') DEFAULT '길드원',
  joined_at   DATE         NOT NULL,
  is_active   BOOLEAN      DEFAULT TRUE,
  discord     VARCHAR(100),
  note        TEXT,
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- 가입 신청서
CREATE TABLE IF NOT EXISTS applications (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nickname    VARCHAR(50)  NOT NULL,
  job         VARCHAR(50)  NOT NULL,
  level       INT          NOT NULL,
  freq        VARCHAR(50)  NOT NULL,
  avail_days  VARCHAR(100) NOT NULL,
  discord     VARCHAR(100),
  intro       TEXT         NOT NULL,
  status      ENUM('대기중','승인','거절') DEFAULT '대기중',
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- 원정대 투표
CREATE TABLE IF NOT EXISTS raids (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(100) NOT NULL,
  raid_date   DATETIME     NOT NULL,
  deadline    DATE         NOT NULL,
  status      ENUM('모집중','마감','완료') DEFAULT '모집중',
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- 원정대 투표 결과
CREATE TABLE IF NOT EXISTS raid_votes (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  raid_id     INT          NOT NULL,
  nickname    VARCHAR(50)  NOT NULL,
  vote        ENUM('참여가능','미정','참여불가') NOT NULL,
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_raid_nick (raid_id, nickname),
  FOREIGN KEY (raid_id) REFERENCES raids(id) ON DELETE CASCADE
);

-- 공지사항
CREATE TABLE IF NOT EXISTS notices (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  content     TEXT         NOT NULL,
  author      VARCHAR(50)  NOT NULL,
  tag         VARCHAR(30)  DEFAULT '공지',
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- 샘플 데이터
INSERT INTO members (nickname, job, level, role, joined_at, discord) VALUES
('달님왕',    '다크나이트',   200, '길드마스터', '2023-01-01', 'dalnim#0001'),
('별빛수호자', '비숍',        185, '부마스터',  '2023-02-10', 'starlight#1234'),
('달토끼',   '보우마스터',   170, '길드원',    '2023-03-15', NULL),
('은하수',   '섀도어',       165, '길드원',    '2023-04-20', 'galaxy#5678'),
('초승달',   '팔라딘',       160, '길드원',    '2023-05-01', NULL),
('반달곰',   '바이퍼',       155, '길드원',    '2023-06-12', 'halfmoon#9999'),
('달빛기사', '히어로',       175, '길드원',    '2023-07-08', 'moonknight#4321'),
('밤하늘',   '나이트로드',   180, '길드원',    '2023-08-19', 'nightsky#2222');

INSERT INTO notices (title, content, author, tag) VALUES
('4월 원정대 일정 안내', '이번 달 원정대는 27일 토요일 오후 8시에 카오스 반반 원정대를 진행합니다.', '달님왕', '공지'),
('보스 파티 구성 변경 안내', '효율적인 파티 구성을 위해 보스별 고정 파티를 운영합니다.', '별빛수호자', '업데이트'),
('길드 랭킹 3위 달성!', '모두 수고하셨습니다! 서버 3위를 달성했습니다.', '달님왕', '이벤트');

INSERT INTO raids (title, raid_date, deadline) VALUES
('카오스 반반 원정대', '2025-04-27 20:00:00', '2025-04-25'),
('핑크빈 원정대',      '2025-04-30 21:00:00', '2025-04-28'),
('홍정 원정대',        '2025-05-04 19:00:00', '2025-05-02');
