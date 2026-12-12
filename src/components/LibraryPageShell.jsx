import React from "react";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import SubNavBar from "./SubNavBar.jsx";
import "../library.css";

// 책마실 도서관 세 페이지(소개·독서모임·신간)가 같이 쓰는 틀: 하위 메뉴 + 제목
// 다른 메뉴와 달리 배너 사진 없이 시작 (페이지마다 큰 제목이 배너 역할). 헤더는 흰 바탕으로 고정
export default function LibraryPageShell({ title, tone, children }) {
  return (
    <div className="hc-page">
      <Header variant="solid" />
      <div className="hc-lib-nohero">
        <SubNavBar />
      </div>

      <div className={tone === "paper" ? "hc-paper-tone" : undefined}>
      <main className="hc-inner-content">
        <p className="hc-bulletin-heading-eyebrow">책마실 도서관</p>
        <div className="hc-bulletin-heading-row">
          <h1 className="hc-bulletin-heading-title">{title}</h1>
          <span className="hc-bulletin-heading-line" />
        </div>
        <div className="hc-lib-content">{children}</div>
      </main>
      </div>
      <Footer />
    </div>
  );
}
