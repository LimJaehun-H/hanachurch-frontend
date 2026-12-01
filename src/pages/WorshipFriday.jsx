import React from "react";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import SubHero from "../components/SubHero.jsx";
import SermonList from "../components/SermonList.jsx";
import { FRIDAY_WORSHIP_HERO_IMAGE_URL } from "../config.js";

export default function WorshipFriday() {
  return (
    <div className="hc-page">
      <Header variant="overlay" />
      <SubHero groupKey="friday_worship_hero" fallbackImageUrl={FRIDAY_WORSHIP_HERO_IMAGE_URL} />

      <main className="hc-inner-content">
        <p className="hc-eyebrow">friday night worship</p>
        <h1 className="hc-h1">금요심야예배</h1>

        <SermonList category="FRIDAY" />
      </main>
      <Footer />
    </div>
  );
}