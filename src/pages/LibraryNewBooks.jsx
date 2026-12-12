import React, { useEffect, useState } from "react";
import LibraryPageShell from "../components/LibraryPageShell.jsx";
import NewBadge from "../components/NewBadge.jsx";
import { Reveal } from "../components/LibraryPhoto.jsx";
import { API_BASE_URL } from "../config.js";
import { coverSrc, formatDot, groupByArrivalMonth } from "../utils/library.js";

// 개발 미리보기 전용 (실제 사이트에는 포함 안 됨)
// ?demo → 12월 신간 20권 + 9월 4권, 표지는 무료 예시 사진 / &all → 더 보기 없이 전부 펼침
function demoBooks() {
  const dec = ["긴긴밤", "어린 왕자", "푸른 사자 와니니", "나의 라임오렌지나무", "모모", "구름빵", "책 먹는 여우", "마당을 나온 암탉", "아몬드", "불편한 편의점",
    "작별하지 않는다", "미드나잇 라이브러리", "달러구트 꿈 백화점", "세계를 건너 너에게 갈게", "물고기는 존재하지 않는다", "긴 머리 공주", "이상한 과자 가게 전천당", "알사탕", "건지 감자껍질파이 북클럽", "지구 끝의 온실"];
  const sep = ["사과가 쿵!", "강아지똥", "괭이부리말 아이들", "몽실 언니"];
  const make = (title, i, arrivedOn) => ({
    id: -1 - i,
    title,
    author: "지은이",
    publisher: "출판사",
    arrivedOn,
    demoSrc: `https://picsum.photos/seed/hanalib${i}/300/450`,
  });
  return [...dec.map((t, i) => make(t, i, "2026-12-10")), ...sep.map((t, i) => make(t, 100 + i, "2026-09-05"))];
}
const isDemo = () => import.meta.env.DEV && new URLSearchParams(window.location.search).has("demo");

const PAGE = 9; // 한 번에 보여 줄 책 수 (3칸 × 3줄)

// 신간 소개 (잡지 스타일: 미색 바탕, 큰 제목, 입고한 달 탭, 가는 선으로 나눈 3열 격자)
export default function LibraryNewBooks() {
  const [books, setBooks] = useState(null);
  const [filter, setFilter] = useState("all"); // "all" 또는 입고 달 key ("2026-12")
  const [limit, setLimit] = useState(() =>
    import.meta.env.DEV && new URLSearchParams(window.location.search).has("all") ? 999 : PAGE
  );

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/library/new-books`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setBooks(import.meta.env.DEV && data.length === 0 && isDemo() ? demoBooks() : data))
      .catch(() => setBooks(import.meta.env.DEV && isDemo() ? demoBooks() : []));
  }, []);

  const groups = groupByArrivalMonth(books);
  const latestKey = groups[0]?.key;
  const monthOf = (b) => String(b.arrivedOn).slice(0, 7);
  const shown = (books || []).filter((b) => filter === "all" || monthOf(b) === filter);
  const pick = (key) => {
    setFilter(key);
    setLimit(PAGE);
  };

  return (
    <LibraryPageShell title="신간 소개" tone="paper">
      <div className="hc-mag">
        <Reveal from="left" className="hc-mag-head">
          <p className="hc-mag-kicker">책마실, 새로운 책이 도착했습니다.</p>
          <h2 className="hc-mag-title">
            어떤 책은 오래도록
            <br />
            마음에 머뭅니다.
          </h2>
        </Reveal>

        <Reveal from="right" className="hc-mag-intro">
          <p>누군가의 문장을 따라가다 문득 나를 발견하고, 책장을 넘기다 잠시 잊고 있던 마음을 만나는 순간이 있습니다.</p>
          <p className="hc-mag-intro-strong">책마실에 새로운 책들이 찾아왔습니다.</p>
          <p>
            아직 펼쳐보지 않은 이야기들, 낯선 생각과 다정한 문장들. 어쩌면 오늘의 나에게 꼭 필요했던 한 권이 이곳에
            기다리고 있을지도 모릅니다.
          </p>
          <p>
            바쁜 걸음은 잠시 내려놓고, 마음이 이끄는 책 한 권을 만나보세요. 책이 있는 곳에 이야기가 있고, 이야기가 있는
            곳에 새로운 만남이 있습니다.
          </p>
        </Reveal>

        <div className="hc-mag-bar">
          <span className="hc-mag-bar-label">입고한 달</span>
          {groups.length > 0 && (
            <div className="hc-mag-tabs" role="tablist" aria-label="입고한 달">
              <button type="button" role="tab" aria-selected={filter === "all"} className={filter === "all" ? "is-active" : ""} onClick={() => pick("all")}>
                전체
              </button>
              {groups.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === g.key}
                  className={filter === g.key ? "is-active" : ""}
                  onClick={() => pick(g.key)}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {books === null && <p className="hc-loading">불러오는 중…</p>}
        {books && books.length === 0 && <p className="hc-mag-empty">새로 들어온 책을 곧 소개해 드리겠습니다.</p>}

        {shown.length > 0 && (
          <Reveal key={filter} from="right">
          <ul className="hc-mag-grid">
            {shown.slice(0, limit).map((b) => {
              const month = Number(monthOf(b).slice(5, 7));
              return (
                <li key={b.id} className="hc-mag-cell">
                    <div className="hc-mag-cell-top">
                      <span className="hc-mag-date">{formatDot(b.arrivedOn)}</span>
                      <span className="hc-mag-tag">
                        {month}월 신간
                        {monthOf(b) === latestKey && <NewBadge />}
                      </span>
                    </div>
                    <div className="hc-mag-cover">
                      <img src={b.demoSrc || coverSrc(b.coverUrl)} alt={`${b.title} 표지`} loading="lazy" />
                    </div>
                    <p className="hc-mag-book">{b.title}</p>
                    {(b.author || b.publisher) && (
                      <p className="hc-mag-meta">{[b.author, b.publisher].filter(Boolean).join(" · ")}</p>
                    )}
                </li>
              );
            })}
          </ul>
          </Reveal>
        )}

        {shown.length > limit && (
          <div className="hc-mag-more">
            <button type="button" onClick={() => setLimit((n) => n + PAGE)}>
              더 보기
            </button>
          </div>
        )}

        <p className="hc-mag-end">오늘도 책마실에서 당신의 좋은 책 한 권을 기다립니다.</p>
      </div>
    </LibraryPageShell>
  );
}
