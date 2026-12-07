import React, { useEffect, useState } from "react";
import LibraryPageShell from "../components/LibraryPageShell.jsx";
import NewBadge from "../components/NewBadge.jsx";
import { API_BASE_URL } from "../config.js";
import { coverSrc, groupByArrivalMonth } from "../utils/library.js";

// 처음에 보여줄 입고 묶음 수 (1년에 4번 정도 들어오니 1년치)
const INITIAL_GROUPS = 4;

// 신간 소개: 입고 달별로 묶은 표지 카드. 가장 최근 입고 묶음에 N 표시
export default function LibraryNewBooks() {
  const [books, setBooks] = useState(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/library/new-books`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setBooks)
      .catch(() => setBooks([]));
  }, []);

  const groups = groupByArrivalMonth(books);
  const visible = showAll ? groups : groups.slice(0, INITIAL_GROUPS);

  return (
    <LibraryPageShell title="신간 소개">
      {books === null && <p className="hc-loading">불러오는 중…</p>}
      {books && books.length === 0 && <div className="hc-empty">아직 등록된 신간이 없습니다.</div>}

      {visible.map((g, i) => (
        <section key={g.key} className="hc-lib-batch">
          <h2 className="hc-lib-section-title">
            {g.label} 신간
            <span className="hc-lib-section-count">{g.books.length}권</span>
            {i === 0 && <NewBadge />}
          </h2>
          <ul className="hc-lib-grid">
            {g.books.map((b) => (
              <li key={b.id} className="hc-lib-book">
                <div className="hc-lib-book-cover">
                  <img src={coverSrc(b.coverUrl)} alt={`${b.title} 표지`} loading="lazy" />
                </div>
                <p className="hc-lib-book-title">{b.title}</p>
                {(b.author || b.publisher) && (
                  <p className="hc-lib-book-meta">{[b.author, b.publisher].filter(Boolean).join(" · ")}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}

      {!showAll && groups.length > INITIAL_GROUPS && (
        <div className="hc-lib-more">
          <button type="button" onClick={() => setShowAll(true)}>
            이전 신간 더 보기
          </button>
        </div>
      )}
    </LibraryPageShell>
  );
}
