import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config.js";
import { formatSermonDate, sermonDownloadUrl } from "../utils/sermon.js";
import NewBadge from "./NewBadge.jsx";

// 말씀 목록: 번호 | 날짜 | 제목 | 본문 | 목회자 | 첨부 (모바일에서는 카드 형태)
export default function SermonList({ category }) {
  const [sermons, setSermons] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setSermons(null);
    fetch(`${API_BASE_URL}/api/sermons?category=${category}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setSermons)
      .catch(() => setSermons([]));
  }, [category]);

  if (sermons === null) return <p className="hc-loading">불러오는 중…</p>;
  if (sermons.length === 0) return <div className="hc-empty">아직 등록된 말씀이 없습니다.</div>;

  return (
    <table className="hc-sermon-table">
      <thead>
        <tr>
          <th className="hc-sermon-col-no">번호</th>
          <th className="hc-sermon-col-date">날짜</th>
          <th className="hc-sermon-col-title">제목</th>
          <th className="hc-sermon-col-scripture">본문</th>
          <th className="hc-sermon-col-preacher">목회자</th>
          <th className="hc-sermon-col-files">첨부</th>
        </tr>
      </thead>
      <tbody>
        {sermons.map((s, index) => (
          <tr key={s.id} className="hc-sermon-row" onClick={() => navigate(`/sermon/${s.id}`)}>
            <td className="hc-sermon-col-no">{s.number}</td>
            <td className="hc-sermon-col-date">{formatSermonDate(s.preachedAt || s.createdAt)}</td>
            <td className="hc-sermon-col-title">
              <Link to={`/sermon/${s.id}`} onClick={(e) => e.stopPropagation()}>{s.title}</Link>
              {index === 0 && <NewBadge />}
            </td>
            <td className="hc-sermon-col-scripture">{s.scripture || "-"}</td>
            <td className="hc-sermon-col-preacher">{s.preacher || "-"}</td>
            <td className="hc-sermon-col-files">
              {/* 누르면 상세로 가지 않고 바로 다운로드 */}
              <a
                href={sermonDownloadUrl(API_BASE_URL, s.id, "audio")}
                className="hc-sermon-badge"
                title="녹음 파일 다운로드"
                onClick={(e) => e.stopPropagation()}
              >
                MP3
              </a>
              {s.pdfUrl && (
                <a
                  href={sermonDownloadUrl(API_BASE_URL, s.id, "pdf")}
                  className="hc-sermon-badge hc-sermon-badge--pdf"
                  title="설교 정리본 다운로드"
                  onClick={(e) => e.stopPropagation()}
                >
                  PDF
                </a>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
