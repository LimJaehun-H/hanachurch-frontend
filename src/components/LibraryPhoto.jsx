import React, { useEffect, useRef, useState } from "react";
import { API_BASE_URL, UPLOADS_BASE_URL } from "../config.js";

// 관리자 "사이트 이미지 관리"에서 올린 도서관 사진 불러오기 (자리 이름 = groupKey)
// 사진이 아직 없으면: 실제 사이트에서는 그 칸을 아예 안 그림, 개발 미리보기에서만 "사진 자리" 상자를 보여 줌
export function useLibraryPhotos(groupKey) {
  const [urls, setUrls] = useState(null); // 불러오는 동안 null
  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/site-images/${groupKey}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (cancelled) return;
        setUrls((data || []).map((d) => `${UPLOADS_BASE_URL}/site-images/${encodeURIComponent(d.fileUrl)}`));
      })
      .catch(() => !cancelled && setUrls([]));
    return () => {
      cancelled = true;
    };
  }, [groupKey]);
  return urls;
}

const SHOW_PLACEHOLDER = import.meta.env.DEV;

// 사진 한 장 (없으면 개발 미리보기에서만 자리 표시)
export function PhotoFrame({ src, label, className = "" }) {
  if (src) {
    return (
      <div className={`hc-libx-photo ${className}`}>
        <img src={src} alt="" loading="lazy" />
      </div>
    );
  }
  if (!SHOW_PLACEHOLDER) return null;
  return (
    <div className={`hc-libx-photo hc-libx-photo--empty ${className}`} aria-hidden="true">
      <span>{label} 사진</span>
    </div>
  );
}

// 사진이 하나라도 있거나(실제 사이트) 미리보기일 때만 그 영역을 보여 줄지 판단
export function hasPhotos(urls) {
  return SHOW_PLACEHOLDER || (urls && urls.length > 0);
}

// 화면에 처음 들어올 때 한 번만 옆에서 미끄러져 들어오는 효과 (한 번 나타나면 끝)
export function useRevealOnce() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);
  return [ref, shown];
}

// 지그재그 한 줄: 사진 + 글 (photoRight면 사진이 오른쪽). 사진이 없으면 글만 보여 줌
// 글은 자기 쪽에서, 사진은 반대쪽에서 들어옴
export function ZigRow({ src, label, photoRight = false, children }) {
  const [ref, shown] = useRevealOnce();
  const showPhoto = src || SHOW_PLACEHOLDER;
  const textFrom = photoRight ? "left" : "right";
  const photoFrom = photoRight ? "right" : "left";
  if (!showPhoto) {
    return (
      <div ref={ref} className={`hc-zig-text hc-zig-only hc-reveal hc-reveal--${textFrom}${shown ? " is-in" : ""}`}>
        {children}
      </div>
    );
  }
  return (
    <div ref={ref} className={`hc-zig${photoRight ? " hc-zig--right" : ""}`}>
      <div className={`hc-zig-photo-wrap hc-reveal hc-reveal--${photoFrom}${shown ? " is-in" : ""}`}>
        <PhotoFrame src={src} label={label} className="hc-zig-photo" />
      </div>
      <div className={`hc-zig-text hc-reveal hc-reveal--${textFrom} hc-reveal--late${shown ? " is-in" : ""}`}>
        {children}
      </div>
    </div>
  );
}

// 처음 보일 때 한 번만 옆에서 들어오는 상자 (from: "left" | "right")
export function Reveal({ from = "left", late = false, className = "", children }) {
  const [ref, shown] = useRevealOnce();
  return (
    <div ref={ref} className={`${className} hc-reveal hc-reveal--${from}${late ? " hc-reveal--late" : ""}${shown ? " is-in" : ""}`}>
      {children}
    </div>
  );
}
