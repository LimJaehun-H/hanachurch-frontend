import React, { useCallback, useEffect, useRef, useState } from "react";
import { loadPdfjs, PDFJS_CDN } from "../utils/pdfToImages.js";

// 말씀 정리본 PDF를 다운로드 없이 페이지를 넘기며 보는 뷰어
// - 녹음을 들으면서 볼 수 있게 같은 화면에 표시 (페이지를 넘겨도 녹음은 계속 재생)
// - 기본은 "화면 맞춤": 한 쪽이 화면에 다 들어오게. "가로 맞춤"으로 바꾸면 크게 보기
// - 이전/다음 버튼, 키보드 ←/→, 휴대폰은 좌우로 밀어서 넘기기
export default function SermonPdfViewer({ url }) {
  const [pdf, setPdf] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState(false);
  const [fitWidth, setFitWidth] = useState(false);
  const [rendering, setRendering] = useState(false);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const touchStartX = useRef(null);
  const [wrapWidth, setWrapWidth] = useState(0);

  // PDF 불러오기 (pdf.js는 이때 처음 내려받음)
  useEffect(() => {
    let cancelled = false;
    let task = null;
    setPdf(null);
    setPage(1);
    setError(false);

    loadPdfjs()
      .then((pdfjs) => {
        if (cancelled) return;
        task = pdfjs.getDocument({
          url,
          cMapUrl: `${PDFJS_CDN}/cmaps/`,
          cMapPacked: true,
          standardFontDataUrl: `${PDFJS_CDN}/standard_fonts/`,
        });
        return task.promise;
      })
      .then((doc) => {
        if (!cancelled && doc) setPdf(doc);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
      task?.destroy();
    };
  }, [url]);

  // 영역 너비가 바뀌면(화면 회전, 창 크기) 다시 그림
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWrapWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [pdf]);

  // 현재 페이지 그리기
  useEffect(() => {
    if (!pdf || !wrapWidth || !canvasRef.current) return;
    let cancelled = false;

    pdf.getPage(page).then((p) => {
      if (cancelled) return;
      const base = p.getViewport({ scale: 1 });
      // 화면 맞춤: 가로와 (화면 높이 - 여백) 중 작은 쪽에 맞춤 / 가로 맞춤: 가로에만 맞춤
      const maxHeight = Math.max(320, window.innerHeight - 180);
      const scale = fitWidth
        ? wrapWidth / base.width
        : Math.min(wrapWidth / base.width, maxHeight / base.height);
      // 고해상도 화면(레티나)에서도 선명하게: 픽셀은 ratio배로 그리고 화면에는 원래 크기로 보여 줌
      const ratio = window.devicePixelRatio || 1;
      const viewport = p.getViewport({ scale: scale * ratio });

      const canvas = canvasRef.current;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${Math.floor(viewport.width / ratio)}px`;
      canvas.style.height = `${Math.floor(viewport.height / ratio)}px`;

      renderTaskRef.current?.cancel();
      setRendering(true);
      const task = p.render({ canvas, canvasContext: canvas.getContext("2d"), viewport });
      renderTaskRef.current = task;
      task.promise
        .then(() => !cancelled && setRendering(false))
        .catch(() => {}); // 페이지를 빨리 넘기면 이전 그리기는 취소됨 (정상)
    });

    return () => {
      cancelled = true;
    };
  }, [pdf, page, wrapWidth, fitWidth]);

  const total = pdf?.numPages || 0;
  const go = useCallback(
    (delta) => setPage((p) => Math.min(Math.max(1, p + delta), total || 1)),
    [total]
  );

  // 키보드 ←/→ (입력칸에서 타이핑 중일 때는 무시)
  useEffect(() => {
    if (!pdf) return;
    const onKey = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pdf, go]);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };

  if (error) {
    return <p className="hc-pdfv-error">정리본을 불러오지 못했습니다. 아래 다운로드 버튼으로 받아 보세요.</p>;
  }

  return (
    <section className="hc-pdfv" aria-label="설교 정리본">
      <div className="hc-pdfv-toolbar">
        <span className="hc-pdfv-label">설교 정리본</span>
        <div className="hc-pdfv-nav">
          <button type="button" onClick={() => go(-1)} disabled={!pdf || page <= 1} aria-label="이전 페이지">
            ‹ 이전
          </button>
          <span className="hc-pdfv-count">{pdf ? `${page} / ${total}` : "불러오는 중…"}</span>
          <button type="button" onClick={() => go(1)} disabled={!pdf || page >= total} aria-label="다음 페이지">
            다음 ›
          </button>
        </div>
        <button type="button" className="hc-pdfv-fit" onClick={() => setFitWidth((v) => !v)} disabled={!pdf}>
          {fitWidth ? "화면 맞춤" : "크게 보기"}
        </button>
      </div>

      <div
        ref={wrapRef}
        className={`hc-pdfv-stage ${rendering ? "hc-pdfv-stage--busy" : ""}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {pdf ? <canvas ref={canvasRef} className="hc-pdfv-canvas" /> : <div className="hc-pdfv-placeholder" />}
      </div>
    </section>
  );
}
