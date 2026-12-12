import React from "react";
import LibraryPageShell from "../components/LibraryPageShell.jsx";
import { useLibraryPhotos, ZigRow, PhotoFrame, Reveal } from "../components/LibraryPhoto.jsx";

// 책마실 도서관 소개 (미술관 홈페이지처럼: 큰 제목 + 포스터 사진, 좌우 번갈아, 사진 카드 3개, 베이지 박스)
// 사진 8장: 관리자 > 사이트 이미지 관리 > 책마실 도서관 (첫 번째 사진 1장 + 나머지 4장 + 카드 사진 3장)
// 스크롤해서 처음 보일 때 한 번만 옆에서 들어옴
export default function Library() {
  const main = useLibraryPhotos("library_intro_main");
  const g = useLibraryPhotos("library_intro_gallery") || [];
  const cards = useLibraryPhotos("library_intro_cards") || [];

  return (
    <LibraryPageShell title="책마실 도서관은">
      <div className="hc-simple hc-ref">
        <section className="hc-ref-hero">
          <Reveal from="left">
            <h2 className="hc-ref-hero-title">
              책과 사람이 만나고,
              <br />
              마음과 지혜가
              <br />
              머무는 곳
            </h2>
            <div className="hc-ref-hero-meta">
              <span className="hc-ref-badge">책마실</span>
              <p className="hc-ref-hero-caption">책마실 작은 도서관</p>
            </div>
          </Reveal>
          <Reveal from="right" late>
            <PhotoFrame src={main?.[0]} label="1. 도서관 (세로 사진)" className="hc-ref-hero-photo" />
          </Reveal>
        </section>

        <ZigRow src={g[0]} label="2" photoRight>
          <p className="hc-simple-strong">책마실 작은 도서관에 오신 것을 환영합니다.</p>
          <p>
            책장을 넘기다 문득 새로운 세상을 만나고, 한 문장에 마음이 머물며, 누군가와 나눈 이야기 속에서 삶의 지혜를
            발견하는 곳. 책마실은 책과 사람이 만나 서로의 생각과 마음을 나누는 작은 공간입니다.
          </p>
        </ZigRow>

        <ZigRow src={g[1]} label="3">
          <p>
            이곳에서는 서두르지 않아도 좋습니다. 마음에 드는 책을 골라 천천히 읽어도 좋고, 잠시 쉬어가며 차 한 잔의
            여유를 누려도 좋습니다. 책을 사이에 두고 도란도란 이야기를 나누며 서로의 삶을 이해하는 시간도 좋겠습니다.
          </p>
        </ZigRow>

        <ZigRow src={g[2]} label="4" photoRight>
          <p>
            책은 우리에게 새로운 세상을 열어주고, 사람과의 만남은 그 세상을 더욱 넓고 깊게 만들어 줍니다. 함께 읽고,
            함께 생각하고, 함께 나누는 가운데 마음은 풍성해지고 꿈은 조금씩 자라납니다.
          </p>
        </ZigRow>

        <section className="hc-ref-cards">
          <h3 className="hc-ref-list-head">책마실이</h3>
          <div className="hc-ref-cards-row">
            <Reveal from="right" className="hc-ref-card">
              <PhotoFrame src={cards[0]} label="배움" className="hc-ref-card-photo" />
              <p className="hc-ref-card-word">배움</p>
              <p className="hc-ref-card-text">누군가에게는 새로운 배움의 시작이 되고,</p>
            </Reveal>
            <Reveal from="right" late className="hc-ref-card">
              <PhotoFrame src={cards[1]} label="위로" className="hc-ref-card-photo" />
              <p className="hc-ref-card-word">위로</p>
              <p className="hc-ref-card-text">누군가에게는 다정한 위로가 되며,</p>
            </Reveal>
            <Reveal from="right" className="hc-ref-card hc-ref-card--later">
              <PhotoFrame src={cards[2]} label="쉼터" className="hc-ref-card-photo" />
              <p className="hc-ref-card-word">쉼터</p>
              <p className="hc-ref-card-text">또 누군가에게는 오래 머물고 싶은 편안한 쉼터가 되기를 바랍니다.</p>
            </Reveal>
          </div>
        </section>

        <Reveal from="right" className="hc-ref-banner">
          <p className="hc-ref-banner-text">
            책 한 권의 설렘과 사람 한 사람의 따뜻함이 있는 곳, 책마실에서 좋은 만남과 즐거운 시간을 누리시기 바랍니다.
          </p>
          <PhotoFrame src={g[3]} label="5" className="hc-ref-banner-photo" />
        </Reveal>
      </div>
    </LibraryPageShell>
  );
}
