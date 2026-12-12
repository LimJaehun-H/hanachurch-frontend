import React from "react";
import LibraryPageShell from "../components/LibraryPageShell.jsx";
import { useLibraryPhotos, ZigRow, Reveal } from "../components/LibraryPhoto.jsx";

// 책마실 독서모임: "독서모임이 있어요" 안내 페이지 (모임 기록은 하지 않음, 매달 마지막 주로 정해져 있음)
// 사진 2장: 관리자 > 사이트 이미지 관리 > 책마실 도서관 > "독서모임 - 사진 2장" (올린 순서대로 소개 글 옆)
export default function LibraryBookClub() {
  const p = useLibraryPhotos("library_bookclub_photos") || [];

  return (
    <LibraryPageShell title="독서모임">
      <div className="hc-simple hc-ref hc-mag">
        <Reveal from="left" className="hc-mag-head">
          <p className="hc-mag-kicker">책마실 독서모임</p>
          <h2 className="hc-mag-title hc-mag-title--club">
            책을 읽고, 마음을 나누고,
            <br />
            생각을 키우는 시간
          </h2>
        </Reveal>

        <div className="hc-club-rows">
          <ZigRow src={p[0]} label="독서모임 1" photoRight>
            <p>
              책을 혼자 읽는 즐거움도 좋지만, 함께 읽을 때 비로소 발견하는 기쁨도 있습니다. 같은 책을 읽어도 마음에 닿는
              문장은 저마다 다르고, 서로의 생각을 나누다 보면 미처 보지 못했던 세상이 새롭게 열리기도 합니다.
            </p>
            <p>
              책마실 독서모임은 책을 매개로 사람과 사람이 만나 생각을 나누고, 서로의 삶을 조금 더 깊이 이해하는
              자리입니다. 책을 많이 읽어야 한다는 부담도, 특별한 지식이 있어야 한다는 걱정도 내려놓으세요. 책을
              좋아하는 마음, 함께 이야기 나누고 싶은 마음이면 충분합니다.
            </p>
          </ZigRow>

          <ZigRow src={p[1]} label="독서모임 2">
            <p>
              한 문장에 머물러 생각하고, 서로의 이야기에 귀 기울이며, 책 속에서 발견한 작은 깨달음을 일상의 삶으로
              가져가는 시간. 그렇게 함께 읽고 나누는 동안 우리의 생각은 깊어지고 마음은 조금 더 넓어질 것입니다.
            </p>
            <p className="hc-simple-strong">
              책 한 권을 사이에 두고 만나는 소박하지만 특별한 시간, 책마실 독서모임에 여러분을 초대합니다.
            </p>
          </ZigRow>
        </div>

        {/* 모임 안내: 가는 선으로 나눈 3칸 */}
        <div className="hc-mag-bar hc-club-bar">
          <span className="hc-mag-bar-label">모임 안내</span>
        </div>
        <Reveal from="right">
          <dl className="hc-club-info">
            <div>
              <dt>일시</dt>
              <dd>매월 마지막 주 주일 오후 2시</dd>
            </div>
            <div>
              <dt>장소</dt>
              <dd>책마실 작은 도서관</dd>
            </div>
            <div>
              <dt>대상</dt>
              <dd>책과 사람, 이야기를 좋아하는 누구나</dd>
            </div>
          </dl>
        </Reveal>

        <p className="hc-mag-end">책 한 권으로 시작하는 새로운 만남, 책마실에서 함께 읽고 함께 자라갑니다.</p>
      </div>
    </LibraryPageShell>
  );
}
