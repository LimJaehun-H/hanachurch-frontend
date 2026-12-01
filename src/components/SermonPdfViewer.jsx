import React, { useCallback, useEffect, useRef, useState } from "react";
import { loadPdfjs, PDFJS_CDN } from "../utils/pdfToImages.js";

// 말씀 정리본을 다운로드 없이 한 쪽씩 넘기며 보는 뷰어 (녹음을 들으면서 볼 수 있게 같은 화면 안에서)
// - pages(쪽 사진 주소 목록)가 있으면 사진으로 보여 줌 → 지금 쪽 사진 한 장만 받아서 휴대폰에서도 빠름
// - 사진이 없는 예전 말씀은 PDF를 직접 그려서 보여 줌 (느림, 관리자가 PDF를 다시 올리면 사진으로 바뀜)
// - 쪽 넘기기: 이전/다음 버튼, 키보드 ←/→, 휴대폰은 좌우로 밀기 (확대하지 않았을 때)
// - 확대/축소: 휴대폰은 두 손가락 벌리기·오므리기, 두 번 탭(2배 ↔ 원래), 컴퓨터는 －/＋ 버튼
//   확대한 상태에서는 끌어서 이동. 쪽을 넘기면 원래 크기로
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const NO_ZOOM = { s: 1, x: 0, y: 0 };

export default function SermonPdfViewer({ pages, url }) {
  const useImages = Array.isArray(pages) && pages.length > 0;
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(useImages ? pages.length : 0);
  const [error, setError] = useState(false);
  const [zoom, setZoom] = useState(NO_ZOOM);
  const contentRef = useRef(null);
  const gesture = useRef({});
  const lastTap = useRef(0);

  // 다른 말씀으로 바뀌었을 때만 처음 쪽으로 (pages는 화면을 그릴 때마다 새 배열이라 주소 글자로 비교)
  const pagesKey = useImages ? pages.join("|") : "";
  useEffect(() => {
    setPage(1);
    setError(false);
    setTotal(useImages ? pagesKey.split("|").length : 0);
  }, [useImages, pagesKey, url]);

  // 쪽이 바뀌면 확대 원래대로
  useEffect(() => setZoom(NO_ZOOM), [page, pagesKey]);

  const go = useCallback(
    (delta) => setPage((p) => Math.min(Math.max(1, p + delta), total || 1)),
    [total]
  );

  // 확대된 내용이 화면 밖으로 너무 나가지 않게 이동 범위 제한
  const clampZoom = useCallback((s, x, y) => {
    const scale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, s));
    const el = contentRef.current;
    if (!el || scale === 1) return { s: scale, x: 0, y: 0 };
    const maxX = (el.offsetWidth * (scale - 1)) / 2;
    const maxY = (el.offsetHeight * (scale - 1)) / 2;
    return {
      s: scale,
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  }, []);

  const zoomBy = (factor) => setZoom((z) => clampZoom(z.s * factor, z.x * factor, z.y * factor));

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

  // ---- 휴대폰 손가락 동작 ----
  const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

  const onTouchStart = (e) => {
    const t = e.touches;
    if (t.length === 2) {
      gesture.current = { mode: "pinch", startDist: dist(t), startZoom: zoom };
    } else if (t.length === 1) {
      gesture.current = {
        mode: "one",
        sx: t[0].clientX,
        sy: t[0].clientY,
        startZoom: zoom,
        moved: false,
      };
    }
  };

  const onTouchMove = (e) => {
    const g = gesture.current;
    const t = e.touches;
    if (g.mode === "pinch" && t.length === 2) {
      const ratio = dist(t) / g.startDist;
      const s = g.startZoom.s * ratio;
      setZoom(clampZoom(s, g.startZoom.x * ratio, g.startZoom.y * ratio));
    } else if (g.mode === "one" && t.length === 1) {
      const dx = t[0].clientX - g.sx;
      const dy = t[0].clientY - g.sy;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) g.moved = true;
      if (g.startZoom.s > 1) setZoom(clampZoom(g.startZoom.s, g.startZoom.x + dx, g.startZoom.y + dy)); // 확대 중: 끌어서 이동
    }
  };

  const onTouchEnd = (e) => {
    const g = gesture.current;
    if (g.mode === "pinch") {
      if (e.touches.length === 0) gesture.current = {};
      return;
    }
    if (g.mode !== "one") return;
    gesture.current = {};
    const dx = e.changedTouches[0].clientX - g.sx;
    const dy = e.changedTouches[0].clientY - g.sy;

    // 두 번 탭: 2배 ↔ 원래 크기
    if (!g.moved) {
      const now = Date.now();
      if (now - lastTap.current < 300) {
        setZoom((z) => (z.s > 1 ? NO_ZOOM : clampZoom(2, 0, 0)));
        lastTap.current = 0;
      } else {
        lastTap.current = now;
      }
      return;
    }
    // 확대하지 않았을 때 좌우로 밀면 쪽 넘기기
    if (g.startZoom.s === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  };

  // ---- 컴퓨터: 확대 중 마우스로 끌어서 이동 ----
  const onMouseDown = (e) => {
    if (zoom.s === 1) return;
    e.preventDefault();
    const start = { x: e.clientX, y: e.clientY, z: zoom };
    const move = (ev) => setZoom(clampZoom(start.z.s, start.z.x + ev.clientX - start.x, start.z.y + ev.clientY - start.y));
    const up = () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  };

  if (error) {
    return <p className="hc-pdfv-error">정리본을 불러오지 못했습니다. 아래 다운로드 버튼으로 받아 보세요.</p>;
  }

  const zoomed = zoom.s > 1;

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
        <div className="hc-pdfv-zoom">
          <button type="button" onClick={() => zoomBy(1 / 1.5)} disabled={!total || !zoomed} aria-label="축소">－</button>
          <button type="button" className="hc-pdfv-zoom-value" onClick={() => setZoom(NO_ZOOM)} disabled={!zoomed} title="원래 크기로">
            {Math.round(zoom.s * 100)}%
          </button>
          <button type="button" onClick={() => zoomBy(1.5)} disabled={!total || zoom.s >= MAX_ZOOM} aria-label="확대">＋</button>
        </div>
      </div>

      <div
        className={`hc-pdfv-stage ${zoomed ? "hc-pdfv-stage--zoomed" : ""}`}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown}
      >
        <div
          ref={contentRef}
          className="hc-pdfv-content"
          style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.s})` }}
        >
          {useImages ? (
            <ImagePage pages={pages} page={page} onError={() => setError(true)} />
          ) : (
            <PdfCanvasPage url={url} page={page} fitWidth={false} onLoad={setTotal} onError={() => setError(true)} />
          )}
        </div>
      </div>
      <p className="hc-pdfv-hint">두 손가락으로 벌리면 확대, 두 번 탭하면 2배로 볼 수 있어요.</p>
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
