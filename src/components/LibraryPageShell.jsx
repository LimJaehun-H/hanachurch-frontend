import React from "react";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import SubHero from "./SubHero.jsx";
import { LIBRARY_HERO_IMAGE_URL } from "../config.js";
import "../library.css";

// 책마실 도서관 세 페이지(소개·독서모임·신간)가 같이 쓰는 틀: 배너 + 하위 메뉴 + 제목
export default function LibraryPageShell({ title, children }) {
  return (
    <div className="hc-page">
      <Header variant="overlay" />
      <SubHero groupKey="library_hero" fallbackImageUrl={LIBRARY_HERO_IMAGE_URL} />

      <main className="hc-inner-content">
        <p className="hc-bulletin-heading-eyebrow">책마실 도서관</p>
        <div className="hc-bulletin-heading-row">
          <h1 className="hc-bulletin-heading-title">{title}</h1>
          <span className="hc-bulletin-heading-line" />
        </div>
        <div className="hc-lib-content">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
