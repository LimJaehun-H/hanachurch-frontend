import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import SubHero from "../components/SubHero.jsx";
import SermonPdfViewer from "../components/SermonPdfViewer.jsx";
import { API_BASE_URL, SUNDAY_WORSHIP_HERO_IMAGE_URL, CHURCH_INFO } from "../config.js";
import { SERMON_CATEGORIES, formatSermonDate, sermonDownloadUrl } from "../utils/sermon.js";

export default function SermonDetail() {
  const { id } = useParams();
  const [sermon, setSermon] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setSermon(null);
    setError(false);
    fetch(`${API_BASE_URL}/api/sermons/${id}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setSermon)
      .catch(() => setError(true));
  }, [id]);

  const cat = sermon ? SERMON_CATEGORIES[sermon.category] : null;
  const fileUrl = (name) => `${API_BASE_URL}/uploads/sermons/${encodeURIComponent(name)}`;

  return (
    <div className="hc-page">
      <Header variant="overlay" />
      <SubHero
        groupKey={cat?.heroKey || "sunday_worship_hero"}
        fallbackImageUrl={SUNDAY_WORSHIP_HERO_IMAGE_URL}
        activePath={cat?.path}
      />

      <main className="hc-inner-content">
        <Link to={cat?.path || "/"} className="hc-album-detail-back">
          ← {cat ? `${cat.label} 목록` : "홈으로"}
        </Link>

        <p className="hc-bulletin-heading-eyebrow">{CHURCH_INFO.name}</p>
        <div className="hc-bulletin-heading-row">
          <h1 className="hc-bulletin-heading-title">{cat?.label || "말씀"}</h1>
          <span className="hc-bulletin-heading-line" />
        </div>

        {error && <div className="hc-empty">말씀을 찾을 수 없습니다.</div>}
        {!error && sermon === null && <p className="hc-loading">불러오는 중…</p>}

        {sermon && (
          <>
            <h2 className="hc-bulletin-detail-title">{sermon.title}</h2>

            <dl className="hc-sermon-info">
              <div><dt>번호</dt><dd>{sermon.number}</dd></div>
              <div><dt>날짜</dt><dd>{formatSermonDate(sermon.preachedAt || sermon.createdAt)}</dd></div>
              {sermon.scripture && <div><dt>본문</dt><dd>{sermon.scripture}</dd></div>}
              {sermon.preacher && <div><dt>목회자</dt><dd>{sermon.preacher}</dd></div>}
            </dl>

            {sermon.content?.trim() && (
              <p className="hc-notice-detail-content">{sermon.content}</p>
            )}

            {/* 정리본 PDF가 있을 때만: 녹음 바 위에서 페이지를 넘겨 보며 들을 수 있게 (새 창 없이 이 페이지 안에서) */}
            {sermon.pdfUrl && (
              <SermonPdfViewer
                pages={(sermon.pdfPages || []).map(fileUrl)}
                url={fileUrl(sermon.pdfUrl)}
              />
            )}

            <audio controls src={fileUrl(sermon.audioUrl)} className="hc-sermon-audio" />

            <div className="hc-sermon-files">
              <a href={sermonDownloadUrl(API_BASE_URL, sermon.id, "audio")} className="hc-sermon-download">
                녹음 파일(MP3) 다운로드 →
              </a>
              {sermon.pdfUrl && (
                <a href={sermonDownloadUrl(API_BASE_URL, sermon.id, "pdf")} className="hc-sermon-download">
                  설교 정리본(PDF) 다운로드 →
                </a>
              )}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
