import { UPLOADS_BASE_URL } from "../config.js";

// 책마실 도서관 공통 도구

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

// "2026-12-24" → Date (시간대 영향 없이 그 날짜 그대로)
function parseDay(value) {
  const [y, m, d] = String(value).split("-").map(Number);
  return new Date(y, m - 1, d);
}

// "2026-12-24" → "2026년 12월 24일 (목)"
export function formatMeetingDate(value) {
  if (!value) return "";
  const d = parseDay(value);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS[d.getDay()]})`;
}

// "2026-12-24" → "2026.12.24"
export function formatDot(value) {
  return value ? String(value).replaceAll("-", ".") : "";
}

// 오늘 날짜 "YYYY-MM-DD" (사용자 기기 기준, 한국에서 보는 사이트라 충분)
export function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// 서버가 주는 표지 주소("/uploads/library/...")를 전체 주소로
export function coverSrc(coverUrl) {
  return coverUrl ? `${UPLOADS_BASE_URL}${coverUrl.replace(/^\/uploads/, "")}` : null; // 파일은 CDN으로
}

// 독서모임 목록(최근 날짜가 위)에서 "이번 모임"을 고름:
// 오늘이거나 앞으로 있을 모임 중 가장 가까운 것, 없으면 가장 최근에 한 모임
export function pickCurrentMeeting(clubs) {
  if (!clubs || clubs.length === 0) return null;
  const today = todayString();
  const upcoming = clubs.filter((c) => c.meetingDate >= today);
  return upcoming.length > 0 ? upcoming[upcoming.length - 1] : clubs[0];
}

// 신간 목록(입고일 최근이 위)을 입고 "연·월"별로 묶음 → [{ key: "2026-12", label: "2026년 12월", books: [...] }]
export function groupByArrivalMonth(books) {
  const groups = [];
  for (const b of books || []) {
    const key = String(b.arrivedOn).slice(0, 7);
    let g = groups[groups.length - 1];
    if (!g || g.key !== key) {
      const [y, m] = key.split("-").map(Number);
      g = { key, label: `${y}년 ${m}월`, books: [] };
      groups.push(g);
    }
    g.books.push(b);
  }
  return groups;
}
