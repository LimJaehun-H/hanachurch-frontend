import React, { useCallback, useEffect, useRef, useState } from "react";
import { API_BASE_URL, SITE_IMAGE_GROUPS } from "../config.js";
import { authFetch } from "../utils/auth.js";
import { compressImage } from "../utils/imageCompress.js";
import AdminUpload from "./AdminUpload.jsx";
import { AdminStatus } from "./AdminUI.jsx";

// 홈페이지 사진 바꾸기 (간사님용)
// 1) 위에서 페이지를 고르고  2) 그 페이지의 사진 자리마다 카드에서 바로 확인·교체
// 자리 이름은 쉬운 말로, "어디에 보이는지"와 "어떤 사진이 어울리는지"를 함께 적음

// 페이지 묶음 (자리 key는 config.js SITE_IMAGE_GROUPS와 같음)
const PAGES = [
  { id: "home", label: "홈 화면", keys: ["home_gallery", "worship_preview", "home_banner", "home_banner_badge", "home_hero_image", "home_logo"] },
  { id: "about", label: "교회소개", keys: ["about_hero", "about_content_bg", "ministry_hero", "location_hero", "location_sketch"] },
  {
    id: "worship",
    label: "예배안내",
    keys: ["worship_hero", "worship_gallery", "church_school_gallery", "worship_page_bg", "sunday_worship_hero", "dawn_worship_hero", "friday_worship_hero"],
  },
  { id: "news", label: "교회소식·주보·앨범", keys: ["notice_hero", "bulletin_hero", "album_hero"] },
  { id: "library", label: "책마실 도서관", keys: ["library_intro_main", "library_intro_gallery", "library_bookclub_photos"] },
  { id: "etc", label: "헌금·로고", keys: ["offering_hero", "header_logo_white", "header_logo_dark", "footer_logo_white"], note: "로고는 거의 바꿀 일이 없습니다. 바꾸기 전에 꼭 확인해 주세요." },
];

const BANNER = { shape: "가로로 넓은 사진", where: "페이지 맨 위에 넓게 들어가는 사진입니다." };

// 자리별 쉬운 설명
const GUIDE = {
  home_gallery: { name: "홈 사진 모음", where: "홈 화면 가운데 사진 모음입니다. 올린 순서대로 보입니다.", shape: "가로 사진" },
  worship_preview: { name: "홈 '예배안내' 사진", where: "홈 화면 아래쪽 '예배안내' 부분에 보이는 사진입니다.", shape: "가로 사진" },
  home_banner: { name: "홈 가운데 큰 사진", where: "홈 화면 중간에 화면 가득 들어가는 사진입니다. 스크롤하면 천천히 움직입니다.", shape: "가로로 넓은 사진" },
  home_banner_badge: { name: "홈 가운데 큰 사진 위 작은 로고", where: "위 '홈 가운데 큰 사진' 위에 겹쳐 보이는 작은 그림입니다.", shape: "배경이 투명한 PNG" },
  home_hero_image: { name: "홈 영상 대신 사진", where: "홈 맨 위 영상이 뜨기 전 잠깐 보이는 사진입니다. 비워 두면 영상이 바로 나옵니다. (보통은 비워 둡니다)", shape: "가로 사진" },
  home_logo: { name: "홈 영상 위 로고", where: "홈 맨 위 영상 가운데에 흐리게 겹쳐 보이는 로고입니다. 지금은 비어 있습니다.", shape: "배경이 투명한 PNG" },
  about_hero: { name: "하나교회는 · 맨 위 사진", ...BANNER },
  about_content_bg: { name: "하나교회는 · 글 뒤 배경", where: "'하나교회는' 글 뒤에 아주 흐리게 깔리는 사진입니다.", shape: "가로 사진" },
  ministry_hero: { name: "교회부서 · 맨 위 사진", ...BANNER },
  location_hero: { name: "오시는 길 · 맨 위 사진", ...BANNER },
  location_sketch: { name: "오시는 길 · 약도", where: "카카오 지도 옆(휴대폰은 아래)에 보이는 약도입니다.", shape: "약도 그림 1장" },
  worship_hero: { name: "예배안내 · 맨 위 사진", ...BANNER },
  worship_gallery: { name: "예배안내 · 예배 사진", where: "예배 시간표 왼쪽의 사진입니다. 앞의 4장만 보입니다.", shape: "가로 사진 4장" },
  church_school_gallery: { name: "예배안내 · 교회학교 사진", where: "교회학교 예배 시간표 옆의 사진 4장입니다.", shape: "가로 사진 4장" },
  worship_page_bg: { name: "예배안내 · 뒤 배경", where: "예배안내 글 뒤에 흐리게 깔리는 사진입니다.", shape: "가로 사진" },
  sunday_worship_hero: { name: "주일예배 말씀 · 맨 위 사진", ...BANNER },
  dawn_worship_hero: { name: "새벽예배 말씀 · 맨 위 사진", ...BANNER },
  friday_worship_hero: { name: "금요심야예배 말씀 · 맨 위 사진", ...BANNER },
  notice_hero: { name: "교회공지 · 맨 위 사진", ...BANNER },
  bulletin_hero: { name: "교회주보 · 맨 위 사진", ...BANNER },
  album_hero: { name: "교회앨범 · 맨 위 사진", ...BANNER },
  library_intro_main: { name: "도서관 소개 · 맨 위 사진", where: "'책과 사람이 만나고…' 제목 옆 사진입니다.", shape: "세로 사진" },
  library_intro_gallery: {
    name: "도서관 소개 · 본문 사진",
    where: "올린 순서대로 1~3번째는 소개 글 옆(좌·우·좌), 4번째는 맨 아래 박스에 들어갑니다.",
    shape: "가로 사진 4장",
  },
  library_bookclub_photos: { name: "독서모임 · 사진", where: "올린 순서대로 첫 번째 소개 글 옆, 두 번째 소개 글 옆에 들어갑니다.", shape: "사진 2장" },
  offering_hero: { name: "온라인 헌금 · 맨 위 사진", ...BANNER },
  header_logo_white: { name: "맨 위 로고 (흰색)", where: "사진 위에 겹쳐 있을 때 보이는 흰색 로고입니다.", shape: "배경이 투명한 흰색 PNG" },
  header_logo_dark: { name: "맨 위 로고 (컬러)", where: "흰 배경일 때 보이는 컬러 로고입니다.", shape: "배경이 투명한 PNG" },
  footer_logo_white: { name: "맨 아래 로고 (흰색)", where: "페이지 맨 아래 회색 영역의 로고입니다.", shape: "배경이 투명한 흰색 PNG" },
};

const GROUP_BY_KEY = Object.fromEntries(SITE_IMAGE_GROUPS.map((g) => [g.key, g]));
const fileSrc = (img) => `${API_BASE_URL}/uploads/site-images/${encodeURIComponent(img.fileUrl)}`;

function fetchImages(key) {
  return fetch(`${API_BASE_URL}/api/site-images/${key}`)
    .then((res) => (res.ok ? res.json() : Promise.reject()))
    .catch(() => []);
}

// 사진 자리 하나 (눌러서 펼치면 현재 사진 + 바꾸기)
function Slot({ slotKey, images, open, onToggle, token, onAuthExpired, onChanged }) {
  const group = GROUP_BY_KEY[slotKey];
  const guide = GUIDE[slotKey] || { name: group.label, where: "", shape: "사진" };
  const isGallery = group.type === "gallery";
  const fileRef = useRef(null);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  const upload = async () => {
    const files = Array.from(fileRef.current?.files || []);
    if (files.length === 0) return setStatus({ ok: false, msg: "먼저 위 상자를 눌러 사진을 골라 주세요." });
    setBusy(true);
    try {
      for (let i = 0; i < files.length; i++) {
        setStatus({ ok: true, msg: files.length > 1 ? `올리는 중… (${i + 1}/${files.length})` : "올리는 중…" });
        const formData = new FormData();
        formData.append("file", await compressImage(files[i]));
        const res = await authFetch(token, `/api/site-images/${slotKey}`, { method: isGallery ? "POST" : "PUT", body: formData });
        if (!res.ok) throw new Error();
      }
      setStatus({ ok: true, msg: isGallery ? "사진을 추가했습니다. 홈페이지에 바로 반영됩니다." : "사진을 바꿨습니다. 홈페이지에 바로 반영됩니다." });
      if (fileRef.current) fileRef.current.value = "";
      onChanged();
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setStatus({ ok: false, msg: "올리지 못했습니다. 잠시 뒤 다시 해 주세요." });
    } finally {
      setBusy(false);
    }
  };

  const move = async (id, direction) => {
    try {
      const res = await authFetch(token, `/api/site-images/item/${id}/move?direction=${direction}`, { method: "PATCH" });
      if (!res.ok) throw new Error();
      onChanged();
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setStatus({ ok: false, msg: "순서를 바꾸지 못했습니다." });
    }
  };

  const remove = async (id) => {
    if (!window.confirm("이 사진을 지울까요? 홈페이지에서 바로 사라집니다.")) return;
    try {
      const res = await authFetch(token, `/api/site-images/item/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      onChanged();
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setStatus({ ok: false, msg: "지우지 못했습니다." });
    }
  };

  const canDelete = isGallery || group.deletable;

  return (
    <div className="hc-sip-slot">
      <div className="hc-sip-slot-head" role="button" tabIndex={0} aria-expanded={open} onClick={onToggle} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onToggle())}>
        <span className="hc-sip-slot-cover">{images?.[0] ? <img src={fileSrc(images[0])} alt="" /> : images ? "사진 없음" : "…"}</span>
        <span className="hc-sip-slot-text">
          <p className="hc-sip-slot-name">{guide.name}</p>
          <p className="hc-sip-slot-where">{guide.where}</p>
          <span className="hc-sip-slot-tags">
            <span className="hc-sip-tag">{guide.shape}</span>
            <span className="hc-sip-tag hc-sip-tag--count">{isGallery ? `지금 ${images?.length ?? 0}장` : images?.length ? "사진 있음" : "비어 있음"}</span>
          </span>
        </span>
        <span className="hc-sip-slot-toggle">{open ? "접기" : "바꾸기"}</span>
      </div>

      {open && (
        <div className="hc-sip-slot-body">
          {images?.length > 0 ? (
            <div className="hc-adm-thumbs">
              {images.map((img, i) => (
                <div key={img.id} className="hc-adm-thumb">
                  <img src={fileSrc(img)} alt="" />
                  {canDelete && (
                    <div className="hc-adm-thumb-actions">
                      {isGallery && (
                        <button type="button" aria-label="앞으로" disabled={i === 0} onClick={() => move(img.id, "up")}>
                          ◀
                        </button>
                      )}
                      <button type="button" className="hc-adm-thumb-delete" onClick={() => remove(img.id)}>
                        지우기
                      </button>
                      {isGallery && (
                        <button type="button" aria-label="뒤로" disabled={i === images.length - 1} onClick={() => move(img.id, "down")}>
                          ▶
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="hc-sip-empty">아직 올린 사진이 없습니다.</p>
          )}
          {isGallery && images?.length > 1 && <p className="hc-sip-empty">◀ ▶ 버튼으로 보이는 순서를 바꿀 수 있습니다.</p>}

          <div style={{ marginTop: 16 }}>
            <AdminUpload kind={isGallery ? "photos" : "photo"} inputRef={fileRef} disabled={busy} />
          </div>
          <div className="hc-sip-slot-actions">
            <button type="button" className="hc-adm-btn hc-adm-btn--primary" onClick={upload} disabled={busy}>
              {busy ? "올리는 중…" : isGallery ? "사진 추가하기" : images?.length ? "이 사진으로 바꾸기" : "사진 올리기"}
            </button>
            {group.page && (
              <a className="hc-adm-btn" href={group.page} target="_blank" rel="noreferrer">
                홈페이지에서 보기 ↗
              </a>
            )}
          </div>
          <AdminStatus status={status} />
        </div>
      )}
    </div>
  );
}

export default function AdminSiteImagePanel({ token, onAuthExpired }) {
  const [pageId, setPageId] = useState(PAGES[0].id);
  const [imagesByKey, setImagesByKey] = useState({});
  const [openKey, setOpenKey] = useState(null);
  const page = PAGES.find((p) => p.id === pageId);
  const keys = page.keys.filter((k) => GROUP_BY_KEY[k]);

  const loadOne = useCallback((key) => fetchImages(key).then((list) => setImagesByKey((m) => ({ ...m, [key]: list }))), []);

  useEffect(() => {
    keys.forEach((k) => loadOne(k));
    setOpenKey(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId]);

  return (
    <>
      <div className="hc-sip-pages" role="group" aria-label="페이지 고르기">
        {PAGES.map((p) => (
          <button key={p.id} type="button" className="hc-sip-page" aria-pressed={p.id === pageId} onClick={() => setPageId(p.id)}>
            {p.label}
          </button>
        ))}
      </div>
      <p className="hc-sip-page-note">{page.note || "바꾸고 싶은 사진을 눌러 주세요. 올리면 홈페이지에 바로 반영됩니다."}</p>
      <div className="hc-sip-slots">
        {keys.map((k) => (
          <Slot
            key={k}
            slotKey={k}
            images={imagesByKey[k]}
            open={openKey === k}
            onToggle={() => setOpenKey((cur) => (cur === k ? null : k))}
            token={token}
            onAuthExpired={onAuthExpired}
            onChanged={() => loadOne(k)}
          />
        ))}
      </div>
    </>
  );
}
