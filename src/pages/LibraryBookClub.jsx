import React, { useEffect, useState } from "react";
import LibraryPageShell from "../components/LibraryPageShell.jsx";
import { useLibraryPhotos, ZigRow, Reveal } from "../components/LibraryPhoto.jsx";
import { API_BASE_URL } from "../config.js";
import { coverSrc, formatMeetingDate, formatDot, pickCurrentMeeting, todayString } from "../utils/library.js";

// 개발 미리보기 전용 (실제 사이트에는 포함 안 됨): ?demo → 이번 모임 1개 + 지난 모임 8개, 표지는 무료 예시 사진
function demoClubs() {
  const books = ["불편한 편의점", "아몬드", "어린 왕자", "미드나잇 라이브러리", "긴긴밤", "모모", "지구 끝의 온실", "나의 라임오렌지나무"];
  const past = books.map((bookTitle, i) => {
    const m = 11 - i; // 11월부터 거꾸로
    const y = m > 0 ? 2026 : 2025;
    const mm = String(((m - 1 + 12) % 12) + 1).padStart(2, "0");
    return { id: -10 - i, meetingDate: `${y}-${mm}-22`, bookTitle, author: "지은이", publisher: "출판사", demoSrc: `https://picsum.photos/seed/club${i}/300/450` };
  });
  return [
    {
      id: -1,
      meetingDate: "2026-12-27",
      meetingTime: "오후 2시",
      place: "책마실 작은 도서관",
      bookTitle: "작별하지 않는다",
      author: "지은이",
      publisher: "출판사",
      guidance: "1부를 읽고 오시면 됩니다.\n처음 오시는 분도 누구나 환영합니다.",
      demoSrc: "https://picsum.photos/seed/clubnow/300/450",
    },
    ...past,
  ];
}
const isDemo = () => import.meta.env.DEV && new URLSearchParams(window.location.search).has("demo");

const PAGE = 9; // 지난 모임 한 번에 보여 줄 수

// 책마실 독서모임 (도서관 소개의 미술관 스타일 + 신간 소개의 잡지 스타일)
// 사진 2장: 관리자 > 사이트 이미지 관리 > 책마실 도서관 > "독서모임 - 사진 2장"
// 이번 모임·지난 모임: 관리자 > 책마실 도서관 > 독서모임 관리 (참가 신청은 받지 않음)
export default function LibraryBookClub() {
  const [clubs, setClubs] = useState(null);
  const [limit, setLimit] = useState(PAGE);
  const p = useLibraryPhotos("library_bookclub_photos") || [];

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/library/book-clubs`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setClubs(import.meta.env.DEV && data.length === 0 && isDemo() ? demoClubs() : data))
      .catch(() => setClubs(import.meta.env.DEV && isDemo() ? demoClubs() : []));
  }, []);

  const current = pickCurrentMeeting(clubs);
  const past = (clubs || []).filter((c) => c !== current && c.meetingDate < (current?.meetingDate || todayString()));
  const isUpcoming = current && current.meetingDate >= todayString();
  const cover = (c) => c.demoSrc || (c.coverUrl ? coverSrc(c.coverUrl) : null);
  const monthOf = (c) => Number(String(c.meetingDate).slice(5, 7));

  return (
    <LibraryPageShell title="독서모임" tone="paper">
      <div className="hc-simple hc-ref hc-mag">
        <Reveal from="left" className="hc-mag-head">
          <p className="hc-mag-kicker">책마실 독서모임</p>
          <h2 className="hc-mag-title hc-mag-title--club">
            책을 읽고, 마음을 나누고,
            <br />
            생각을 키우는 시간
          </h2>
        </Reveal>

        <div className="hc-club-rows">
          <ZigRow src={p[0]} label="독서모임 1" photoRight>
            <p>
              책을 혼자 읽는 즐거움도 좋지만, 함께 읽을 때 비로소 발견하는 기쁨도 있습니다. 같은 책을 읽어도 마음에 닿는
              문장은 저마다 다르고, 서로의 생각을 나누다 보면 미처 보지 못했던 세상이 새롭게 열리기도 합니다.
            </p>
            <p>
              책마실 독서모임은 책을 매개로 사람과 사람이 만나 생각을 나누고, 서로의 삶을 조금 더 깊이 이해하는
              자리입니다. 책을 많이 읽어야 한다는 부담도, 특별한 지식이 있어야 한다는 걱정도 내려놓으세요. 책을
              좋아하는 마음, 함께 이야기 나누고 싶은 마음이면 충분합니다.
            </p>
          </ZigRow>

          <ZigRow src={p[1]} label="독서모임 2">
            <p>
              한 문장에 머물러 생각하고, 서로의 이야기에 귀 기울이며, 책 속에서 발견한 작은 깨달음을 일상의 삶으로
              가져가는 시간. 그렇게 함께 읽고 나누는 동안 우리의 생각은 깊어지고 마음은 조금 더 넓어질 것입니다.
            </p>
            <p className="hc-simple-strong">
              책 한 권을 사이에 두고 만나는 소박하지만 특별한 시간, 책마실 독서모임에 여러분을 초대합니다.
            </p>
          </ZigRow>
        </div>

        {/* 모임 안내: 가는 선으로 나눈 3칸 */}
        <div className="hc-mag-bar hc-club-bar">
          <span className="hc-mag-bar-label">모임 안내</span>
        </div>
        <Reveal from="right">
          <dl className="hc-club-info">
            <div>
              <dt>일시</dt>
              <dd>매월 넷째 주 주일 오후 2시</dd>
            </div>
            <div>
              <dt>장소</dt>
              <dd>책마실 작은 도서관</dd>
            </div>
            <div>
              <dt>대상</dt>
              <dd>책과 사람, 이야기를 좋아하는 누구나</dd>
            </div>
          </dl>
        </Reveal>

        {clubs === null && <p className="hc-loading">불러오는 중…</p>}

        {/* 이번 모임 */}
        {current && (
          <>
            <div className="hc-mag-bar hc-club-bar">
              <span className="hc-mag-bar-label">{isUpcoming ? "이번 모임" : "지난 모임"}</span>
            </div>
            <Reveal from="left" className="hc-club-feature">
              <div className="hc-mag-cover hc-club-feature-cover">
                {cover(current) ? (
                  <img src={cover(current)} alt={`${current.bookTitle} 표지`} />
                ) : (
                  <div className="hc-lib-cover-empty" aria-hidden="true">{current.bookTitle}</div>
                )}
              </div>
              <div className="hc-club-feature-body">
                <span className="hc-mag-tag">{formatMeetingDate(current.meetingDate)}</span>
                <p className="hc-club-feature-title">{current.bookTitle}</p>
                {(current.author || current.publisher) && (
                  <p className="hc-mag-meta">{[current.author, current.publisher].filter(Boolean).join(" · ")}</p>
                )}
                <dl className="hc-club-feature-info">
                  {current.meetingTime && (
                    <div>
                      <dt>시간</dt>
                      <dd>{current.meetingTime}</dd>
                    </div>
                  )}
                  {current.place && (
                    <div>
                      <dt>장소</dt>
                      <dd>{current.place}</dd>
                    </div>
                  )}
                </dl>
                {current.guidance && <p className="hc-club-feature-guide">{current.guidance}</p>}
              </div>
            </Reveal>
          </>
        )}

        {/* 지난 독서모임: 신간 소개와 같은 3열 격자 */}
        {past.length > 0 && (
          <>
            <div className="hc-mag-bar hc-club-bar">
              <span className="hc-mag-bar-label">지난 독서모임</span>
            </div>
            <Reveal from="right">
              <ul className="hc-mag-grid">
                {past.slice(0, limit).map((c) => (
                  <li key={c.id} className="hc-mag-cell">
                    <div className="hc-mag-cell-top">
                      <span className="hc-mag-date">{formatDot(c.meetingDate)}</span>
                      <span className="hc-mag-tag">{monthOf(c)}월 모임</span>
                    </div>
                    <div className="hc-mag-cover">
                      {cover(c) ? (
                        <img src={cover(c)} alt={`${c.bookTitle} 표지`} loading="lazy" />
                      ) : (
                        <div className="hc-lib-cover-empty" aria-hidden="true">{c.bookTitle}</div>
                      )}
                    </div>
                    <p className="hc-mag-book">{c.bookTitle}</p>
                    {(c.author || c.publisher) && (
                      <p className="hc-mag-meta">{[c.author, c.publisher].filter(Boolean).join(" · ")}</p>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>
            {past.length > limit && (
              <div className="hc-mag-more">
                <button type="button" onClick={() => setLimit((n) => n + PAGE)}>
                  더 보기
                </button>
              </div>
            )}
          </>
        )}

        <p className="hc-mag-end">책 한 권으로 시작하는 새로운 만남, 책마실에서 함께 읽고 함께 자라갑니다.</p>
      </div>
    </LibraryPageShell>
  );
}
