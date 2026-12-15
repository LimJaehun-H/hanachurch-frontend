import React, { useEffect, useRef, useState } from "react";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import SubHero from "../components/SubHero.jsx";
import { API_BASE_URL, UPLOADS_BASE_URL, CHURCH_INFO, MAP_CONFIG, LOCATION_HERO_IMAGE_URL, LOCATION_TRANSIT } from "../config.js";
import { useKakaoMap } from "../hooks/useKakaoMap.js";

export default function Location() {
  const mapRef = useRef(null);
  const status = useKakaoMap(mapRef, MAP_CONFIG.address);

  // 관리자에서 올린 약도 사진 (없으면 지도만 가로 전체로 표시)
  const [sketchUrl, setSketchUrl] = useState(null);
  // 약도 사진 비율 (휴대폰에서 지도 칸을 약도와 같은 크기로 맞추려고)
  const [sketchRatio, setSketchRatio] = useState(null);
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/site-images/location_sketch`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (data && data.length > 0) {
          setSketchUrl(`${UPLOADS_BASE_URL}/site-images/${encodeURIComponent(data[0].fileUrl)}`);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="hc-page">
      <Header variant="overlay" />
      <SubHero groupKey="location_hero" fallbackImageUrl={LOCATION_HERO_IMAGE_URL} />

      <main className="hc-location-page">
        <div className="hc-location-heading">
          <h1 className="hc-location-title">오시는 길</h1>

          <div className="hc-location-divider">
            <span className="hc-location-divider-line" />
            <span className="hc-location-divider-label">Direction</span>
            <span className="hc-location-divider-line" />
          </div>

          <p className="hc-location-address-line">{CHURCH_INFO.address}</p>
        </div>

        <div className="hc-location-contacts">
          <a href={`tel:${CHURCH_INFO.phone}`} className="hc-location-contact">
            <span className="hc-location-contact-icon">
              <PhoneIcon />
            </span>
            <span className="hc-location-contact-text">{CHURCH_INFO.phone}</span>
          </a>

          {CHURCH_INFO.instagram && (
            <a
              href={`https://instagram.com/${CHURCH_INFO.instagram.replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
              className="hc-location-contact"
            >
              <span className="hc-location-contact-icon">
                <InstagramIcon />
              </span>
              <span className="hc-location-contact-text">{CHURCH_INFO.instagram}</span>
            </a>
          )}
        </div>

        <div
          className={`hc-location-maps${sketchUrl ? " hc-location-maps--split" : ""}`}
          style={sketchRatio ? { "--sketch-ratio": sketchRatio } : undefined}
        >
          <div className="hc-map-wrap">
            <div ref={mapRef} className="hc-map" />
            {status === "loading" && <div className="hc-map-status">지도를 불러오는 중…</div>}
            {status === "error" && (
              <div className="hc-map-status">
                지도를 불러오지 못했습니다. 주소 설정을 확인해주세요.
              </div>
            )}
          </div>

          {sketchUrl && (
            <a
              className="hc-location-sketch"
              href={sketchUrl}
              target="_blank"
              rel="noreferrer"
              title="약도 크게 보기"
            >
              <img
                src={sketchUrl}
                alt="하나교회 약도"
                onLoad={(e) => {
                  const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                  if (w && h) setSketchRatio(`${w} / ${h}`);
                }}
              />
            </a>
          )}
        </div>

        <TransitGuide />
      </main>
      <Footer />
    </div>
  );
}

// 노선 공식 색 (모르는 노선은 기본 금색)
const LINE_COLORS = { 서해선: "#8FC31F", "4호선": "#00A5DE" };

function LineChip({ name }) {
  return (
    <span className="hc-transit-line" style={{ background: LINE_COLORS[name] || "#3E6B47" }}>
      {name}
    </span>
  );
}

// 지도 아래 교통 안내: 지하철 카드 + 버스 카드
function TransitGuide() {
  const { subway, bus } = LOCATION_TRANSIT;
  return (
    <section className="hc-transit" aria-labelledby="hc-transit-title">
      <div className="hc-location-divider">
        <span className="hc-location-divider-line" />
        <span className="hc-location-divider-label" id="hc-transit-title">교통 안내</span>
        <span className="hc-location-divider-line" />
      </div>

      <div className="hc-transit-grid">
        <article className="hc-transit-card">
          <header className="hc-transit-head">
            <span className="hc-transit-icon"><SubwayIcon /></span>
            <h3>지하철 이용 시</h3>
          </header>

          <div className="hc-transit-stop hc-transit-stop--plain">
            <p className="hc-transit-stop-name">
              <LineChip name={subway.line} />
              {subway.station} 하차
            </p>
            <p className="hc-transit-walk"><WalkIcon />{subway.walk}</p>
            <p className="hc-transit-guide">{subway.guide}</p>
          </div>

          {subway.transferNote && (
            <div className="hc-transit-note">
              <span className="hc-transit-note-label">
                환승 <LineChip name={subway.transferLine} />
              </span>
              <p>{subway.transferNote}</p>
            </div>
          )}
        </article>

        <article className="hc-transit-card">
          <header className="hc-transit-head">
            <span className="hc-transit-icon"><BusIcon /></span>
            <h3>버스 이용 시</h3>
          </header>

          {bus.map((b) => (
            <div key={b.stop} className="hc-transit-stop">
              <p className="hc-transit-stop-name">
                {b.stop} 정류장 하차
              </p>
              <p className="hc-transit-stop-no">정류장 번호 {b.stopNo}</p>
              <div className="hc-transit-routes">
                {b.routes.map((r) => (
                  <span key={r} className="hc-transit-route">{r}번</span>
                ))}
                <span className="hc-transit-walk hc-transit-walk--inline"><WalkIcon />{b.walk}</span>
              </div>
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}

function SubwayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="3" width="14" height="14" rx="3" />
      <path d="M5 11h14" />
      <circle cx="9" cy="14" r="0.6" fill="#FFFFFF" />
      <circle cx="15" cy="14" r="0.6" fill="#FFFFFF" />
      <path d="M8 21l2-4M16 21l-2-4" />
    </svg>
  );
}

function BusIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="3" width="16" height="15" rx="3" />
      <path d="M4 11h16M8 3v8" />
      <circle cx="8" cy="15" r="0.6" fill="#FFFFFF" />
      <circle cx="16" cy="15" r="0.6" fill="#FFFFFF" />
      <path d="M7 18v3M17 18v3" />
    </svg>
  );
}

function WalkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="13" cy="4" r="1.6" />
      <path d="M10 21l2-6 3 3v3M12 15l-1-5 4 2 2 3M11 10l-3 2-1 3" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#FFFFFF" strokeWidth="2">
      <path d="M6.6 10.8c1.4 2.8 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C11 21 3 13 3 4c0-.6.4-1 1-1h3.4c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1L6.6 10.8z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#FFFFFF" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="#FFFFFF" stroke="none" />
    </svg>
  );
}