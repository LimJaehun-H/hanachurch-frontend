import React, { useEffect, useState } from "react";
import LibraryPageShell from "../components/LibraryPageShell.jsx";
import { API_BASE_URL } from "../config.js";
import { coverSrc, formatMeetingDate, formatDot, pickCurrentMeeting, todayString } from "../utils/library.js";

// 책마실 독서모임: 이번 모임 안내 카드 + 지난 모임 목록 (참가 신청은 받지 않음)
export default function LibraryBookClub() {
  const [clubs, setClubs] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/library/book-clubs`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setClubs)
      .catch(() => setClubs([]));
  }, []);

  const current = pickCurrentMeeting(clubs);
  const past = (clubs || []).filter((c) => c !== current && c.meetingDate < (current?.meetingDate || todayString()));
  const isUpcoming = current && current.meetingDate >= todayString();

  return (
    <LibraryPageShell title="이번 달 독서모임">
      {clubs === null && <p className="hc-loading">불러오는 중…</p>}
      {clubs && !current && <div className="hc-empty">아직 등록된 독서모임 안내가 없습니다.</div>}

      {current && (
        <article className="hc-lib-club">
          <div className="hc-lib-club-cover">
            {current.coverUrl ? (
              <img src={coverSrc(current.coverUrl)} alt={`${current.bookTitle} 표지`} />
            ) : (
              <div className="hc-lib-cover-empty" aria-hidden="true">{current.bookTitle}</div>
            )}
          </div>
          <div className="hc-lib-club-body">
            <p className="hc-lib-club-label">{isUpcoming ? "이번 모임" : "지난 모임"}</p>
            <h2 className="hc-lib-club-title">{current.bookTitle}</h2>
            {(current.author || current.publisher) && (
              <p className="hc-lib-club-byline">
                {[current.author, current.publisher].filter(Boolean).join(" · ")}
              </p>
            )}
            <dl className="hc-lib-club-info">
              <div>
                <dt>날짜</dt>
                <dd>{formatMeetingDate(current.meetingDate)}</dd>
              </div>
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
            {current.guidance && <p className="hc-lib-club-guidance">{current.guidance}</p>}
          </div>
        </article>
      )}

      {past.length > 0 && (
        <section className="hc-lib-past">
          <h2 className="hc-lib-section-title">지난 독서모임</h2>
          <ul className="hc-lib-grid">
            {past.map((c) => (
              <li key={c.id} className="hc-lib-book">
                <div className="hc-lib-book-cover">
                  {c.coverUrl ? (
                    <img src={coverSrc(c.coverUrl)} alt={`${c.bookTitle} 표지`} loading="lazy" />
                  ) : (
                    <div className="hc-lib-cover-empty" aria-hidden="true">{c.bookTitle}</div>
                  )}
                </div>
                <p className="hc-lib-book-title">{c.bookTitle}</p>
                <p className="hc-lib-book-meta">{formatDot(c.meetingDate)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </LibraryPageShell>
  );
}
