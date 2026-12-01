import React, { useCallback, useEffect, useRef, useState } from "react";
import { loadPdfjs, PDFJS_CDN } from "../utils/pdfToImages.js";

// 말씀 정리본을 다운로드 없이 한 쪽씩 넘기며 보는 뷰어 (녹음을 들으면서 볼 수 있게 같은 화면 안에서)
// - pages(쪽 사진 주소 목록)가 있으면 사진으로 보여 줌 → 지금 쪽 사진 한 장만 받아서 휴대폰에서도 빠름
// - 사진이 없는 예전 말씀은 PDF를 직접 그려서 보여 줌 (느림, 관리자가 PDF를 다시 올리면 사진으로 바뀜)
// - 이전/다음 버튼, 키보드 ←/→, 휴대폰은 좌우로 밀어서 넘기기
// - 기본은 "화면 맞춤"(한 쪽이 화면에 다 들어옴), "크게 보기"는 가로를 꽉 채움
export default function SermonPdfViewer({ pages, url }) {
  const useImages = Array.isArray(pages) && pages.length > 0;
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(useImages ? pages.length : 0);
  const [fitWidth, setFitWidth] = useState(false);
  const [error, setError] = useState(false);
  const touchStartX = useRef(null);

  // 다른 말씀으로 바뀌었을 때만 처음 쪽으로 (pages는 화면을 그릴 때마다 새 배열이라 주소 글자로 비교)
  const pagesKey = useImages ? pages.join("|") : "";
  useEffect(() => {
    setPage(1);
    setError(false);
    setTotal(useImages ? pagesKey.split("|").length : 0);
  }, [useImages, pagesKey, url]);

  const go = useCallback(
    (delta) => setPage((p) => Math.min(Math.max(1, p + delta), total || 1)),
    [total]
  );

  // 키보드 ←/→ (입력칸에서 타이핑 중일 때는 무시)
  useEffect(() => {
    if (!total) return;
    const onKey = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total, go]);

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
          <button type="button" onClick={() => go(-1)} disabled={!total || page <= 1} aria-label="이전 페이지">
            ‹ 이전
          </button>
          <span className="hc-pdfv-count">{total ? `${page} / ${total}` : "불러오는 중…"}</span>
          <button type="button" onClick={() => go(1)} disabled={!total || page >= total} aria-label="다음 페이지">
            다음 ›
          </button>
        </div>
        <button type="button" className="hc-pdfv-fit" onClick={() => setFitWidth((v) => !v)} disabled={!total}>
          {fitWidth ? "화면 맞춤" : "크게 보기"}
        </button>
      </div>

      <div
        className={`hc-pdfv-stage ${fitWidth ? "hc-pdfv-stage--wide" : ""}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {useImages ? (
          <ImagePage pages={pages} page={page} onError={() => setError(true)} />
        ) : (
          <PdfCanvasPage url={url} page={page} fitWidth={fitWidth} onLoad={setTotal} onError={() => setError(true)} />
        )}
      </div>
    </section>
  );
}

// 사진 모드: 지금 쪽만 보여 주고, 앞뒤 쪽은 미리 받아 둠 (넘길 때 바로 보이게)
function ImagePage({ pages, page, onError }) {
  useEffect(() => {
    [page - 1, page + 1].forEach((n) => {
      if (n >= 1 && n <= pages.length) {
        const img = new Image();
        img.src = pages[n - 1];
      }
    });
  }, [pages, page]);

  return (
    <img
      key={pages[page - 1]}
      src={pages[page - 1]}
      alt={`정리본 ${page}쪽`}
      className="hc-pdfv-img"
      draggable={false}
      onError={onError}
    />
  );
}

// PDF 모드 (사진이 없는 예전 말씀): pdf.js로 지금 쪽을 그림
function PdfCanvasPage({ url, page, fitWidth, onLoad, onError }) {
  const [pdf, setPdf] = useState(null);
  const [width, setWidth] = useState(0);
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let task = null;
    setPdf(null);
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
        if (cancelled || !doc) return;
        setPdf(doc);
        onLoad(doc.numPages);
      })
      .catch(() => !cancelled && onError());
    return () => {
      cancelled = true;
      task?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!pdf || !width || !canvasRef.current) return;
    let cancelled = false;
    pdf.getPage(page).then((p) => {
      if (cancelled) return;
      const base = p.getViewport({ scale: 1 });
      const maxHeight = Math.max(320, window.innerHeight - 180);
      const scale = fitWidth ? width / base.width : Math.min(width / base.width, maxHeight / base.height);
      const ratio = window.devicePixelRatio || 1;
      const viewport = p.getViewport({ scale: scale * ratio });
      const canvas = canvasRef.current;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${Math.floor(viewport.width / ratio)}px`;
      canvas.style.height = `${Math.floor(viewport.height / ratio)}px`;
      renderTaskRef.current?.cancel();
      const task = p.render({ canvas, canvasContext: canvas.getContext("2d"), viewport });
      renderTaskRef.current = task;
      task.promise.catch(() => {}); // 빨리 넘기면 이전 그리기는 취소됨 (정상)
    });
    return () => {
      cancelled = true;
    };
  }, [pdf, page, width, fitWidth]);

  return (
    <div ref={boxRef} className="hc-pdfv-canvasbox">
      {pdf ? <canvas ref={canvasRef} className="hc-pdfv-canvas" /> : <div className="hc-pdfv-placeholder" />}
    </div>
  );
}
