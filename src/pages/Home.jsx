import React, { useEffect, useRef, useState } from "react";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import IntroSection from "../components/IntroSection.jsx";
import HomeGallery from "../components/HomeGallery.jsx";
import HomeRecentBoards from "../components/HomeRecentBoards.jsx";
import HomeQuickLinks from "../components/HomeQuickLinks.jsx";
import HomeWorshipPreview from "../components/HomeWorshipPreview.jsx";
import HomeParallaxBanner from "../components/HomeParallaxBanner.jsx";
import HomePopup from "../components/HomePopup.jsx";
import { API_BASE_URL, HERO_IMAGE_URL, HERO_LOGO_IMAGE_URL } from "../config.js";

// 휴대폰 폭인지 (화면을 돌리거나 창 크기가 바뀌면 다시 계산)
const MOBILE_QUERY = "(max-width: 760px)";
function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia?.(MOBILE_QUERY).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(MOBILE_QUERY);
    if (!mq) return;
    const onChange = () => setMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return mobile;
}

export default function Home() {
  // 휴대폰: 영상이 16:9로 작아져서 헤더를 영상 위에 겹치지 않고 흰 헤더로 위에 따로 둠
  const isMobile = useIsMobile();
  const [homeVideo, setHomeVideo] = useState(undefined);
  const [heroImageUrl, setHeroImageUrl] = useState(HERO_IMAGE_URL || null);
  const [logoUrl, setLogoUrl] = useState(HERO_LOGO_IMAGE_URL || null);

  // 처음엔 사진을 보여주고, 영상이 로딩되면 바로 영상 재생(사진은 서서히 사라짐)
  const heroVideoRef = useRef(null);
  const [heroVideoStarted, setHeroVideoStarted] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/home-video`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setHomeVideo(data || null))
      .catch(() => setHomeVideo(null));

    fetch(`${API_BASE_URL}/api/site-images/home_hero_image`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (data && data.length > 0) {
          setHeroImageUrl(`${API_BASE_URL}/uploads/site-images/${encodeURIComponent(data[0].fileUrl)}`);
        }
      })
      .catch(() => {});

    fetch(`${API_BASE_URL}/api/site-images/home_logo`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (data && data.length > 0) {
          setLogoUrl(`${API_BASE_URL}/uploads/site-images/${encodeURIComponent(data[0].fileUrl)}`);
        }
      })
      .catch(() => {});
  }, []);

  // 영상은 페이지가 열리자마자 재생을 시작시키고, 실제로 재생되기 시작하면 첫 장면 사진을 서서히 없앰
  // (아이폰 사파리는 재생 명령 전에는 영상을 거의 받지 않아서, 예전처럼 "다 받아지면 재생"을 기다리면 한참 걸렸음)
  // 아이폰 저전력 모드처럼 자동 재생이 막히면 첫 장면 사진이 그대로 보임
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    const onPlaying = () => setHeroVideoStarted(true); // 사진 페이드아웃
    video.addEventListener("playing", onPlaying);
    const tryPlay = () => video.play().catch(() => {});
    tryPlay();
    video.addEventListener("canplay", tryPlay, { once: true }); // 처음 시도가 너무 일렀던 경우 한 번 더

    return () => {
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("canplay", tryPlay);
    };
  }, [homeVideo]);

  // 홈 영상은 지금 Vercel(프론트)에 넣어 둔 파일을 씀: 한국 가까운 CDN에서 받아 여러 명이 동시에 열어도 빠름
  // (관리자에서 올린 영상은 시드니 서버 한 대에서 나가서 동시 접속 때 느렸음)
  // 관리자에서 올린 영상을 다시 쓰려면 STATIC_HERO_VIDEO를 null로
  const STATIC_HERO_VIDEO = "/videos/hero.mp4";
  const heroVideoUrl = STATIC_HERO_VIDEO ||
    (homeVideo && homeVideo.fileUrl
      ? `${API_BASE_URL}/uploads/homevideo/${encodeURIComponent(homeVideo.fileUrl)}`
      : null);

  return (
    <div>
      <Header variant={isMobile ? "solid" : "overlay"} />

      <div className="hc-hero">
        {heroVideoUrl ? (
          <>
            {/* 영상 (아래 깔려 있고, 2초 뒤 재생되며 위의 사진이 사라지면 드러남) */}
            <video
              key={heroVideoUrl}
              ref={heroVideoRef}
              className="hc-hero-video"
              src={heroVideoUrl}
              muted
              autoPlay
              loop
              playsInline
              preload="auto"
              poster={heroImageUrl || undefined}
            />
            {/* 처음 보이는 사진 (영상 시작되면 서서히 사라짐) */}
            {heroImageUrl && (
              <div
                className={`hc-hero-image-bg hc-hero-image-fade${heroVideoStarted ? " is-hidden" : ""}`}
                style={{ backgroundImage: `url(${heroImageUrl})` }}
                aria-hidden="true"
              />
            )}
          </>
        ) : heroImageUrl ? (
          <div
            className="hc-hero-image-bg"
            style={{ backgroundImage: `url(${heroImageUrl})` }}
            aria-hidden="true"
          />
        ) : null /* 사진·영상이 뜨기 전까지는 .hc-hero의 검은 배경 */}

        <div className="hc-hero-overlay" aria-hidden="true" />

        {logoUrl && <img src={logoUrl} alt="" className="hc-hero-logo" />}
      </div>

      <IntroSection />
      <HomeGallery />
      <HomeRecentBoards />
      <HomeQuickLinks />
      <HomeParallaxBanner />
      <HomeWorshipPreview />

      <Footer />
      <HomePopup />
    </div>
  );
}