// 말씀(설교) 화면 공통

export const SERMON_CATEGORIES = {
  SUNDAY: { label: "주일예배", path: "/worship/sunday", heroKey: "sunday_worship_hero" },
  DAWN: { label: "새벽예배", path: "/worship/dawn", heroKey: "dawn_worship_hero" },
  FRIDAY: { label: "금요심야예배", path: "/worship/friday", heroKey: "friday_worship_hero" },
};

// 첨부 바로 다운로드 주소 (type: "audio" | "pdf"). 서버가 "다운로드 파일"로 보내 줘서 재생/보기 화면 대신 바로 저장됨
export function sermonDownloadUrl(apiBaseUrl, id, type) {
  return `${apiBaseUrl}/api/sermons/${id}/download/${type}`;
}

// "2026-11-28" 또는 "2026-11-28T10:00:00" → "2026.11.28"
// (날짜만 있는 값을 new Date로 읽으면 시간대에 따라 하루 밀릴 수 있어서 글자로 자름)
export function formatSermonDate(value) {
  if (!value) return "";
  const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}.${m[2]}.${m[3]}` : String(value);
}
