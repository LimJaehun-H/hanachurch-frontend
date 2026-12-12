import React, { useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import SubHero from "../components/SubHero.jsx";
import MinistryGraph from "../components/MinistryGraph.jsx";
import MinistryOrgChart from "../components/MinistryOrgChart.jsx";
import { useMinistryTree } from "../data/ministryApi.js";
import "../ministry.css";

// 부서 세부 소개 페이지 연결: 준비될 때까지 꺼 둠 (이름만 보이고 눌러도 이동 안 함)
// 다시 켜려면 true로. 주소(/ministry/팀)로 직접 들어가는 건 관리자 미리보기용으로 그대로 둠
const DETAIL_PAGES_OPEN = false;

// 교회부서: Good Works(조직도, 기본) / 부서 맵 탭
// 데이터는 백엔드 /api/ministries/tree (못 불러오면 src/data/goodWorks.js)
export default function Ministry() {
  const loaded = useMinistryTree(); // 불러오는 동안 null
  const tree = loaded && !DETAIL_PAGES_OPEN ? { ...loaded, hasPage: () => false } : loaded;
  const graphRef = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const navigate = useNavigate();
  // 보던 탭을 주소에 남겨서, 팀 소개에 갔다가 뒤로 와도 그대로 (?view=map)
  const [params, setParams] = useSearchParams();
  const view = params.get("view") === "map" ? "map" : "chart";
  const setView = (v) => {
    setSelectedId(null);
    setParams(v === "map" ? { view: "map" } : {}, { replace: true });
  };

  // 맨 끝 팀(하위 없음)에 소개 페이지가 있으면 바로 이동
  const handleSelect = (id) => {
    const info = tree.index[id];
    const isLeaf = !(info?.node.children || []).length;
    if (isLeaf && tree.hasPage(id)) {
      navigate(`/ministry/${id}`);
      return;
    }
    setSelectedId(id);
  };

  return (
    <div className="hc-page">
      <Header variant="overlay" />
      <SubHero groupKey="ministry_hero" fallbackImageUrl={null} />

      <main className="hc-ministry-page">
        <div className="hc-ministry-heading">
          <h1 className="hc-ministry-title">교회부서</h1>
          <div className="hc-location-divider">
            <span className="hc-location-divider-line" />
            <span className="hc-location-divider-label">Ministry</span>
            <span className="hc-location-divider-line" />
          </div>
          {/* Good Works / 부서 맵 두 보기 모두 같은 글 (마 26:10) */}
          <div className="hc-ministry-lead">
            <p>
              마태복음 26장 10절에서 예수님은 말씀하십니다.<br />
              “이 여자가 내게 좋은 일을 하였느니라.”
            </p>
            <p>
              그날, 그 여인의 헌신은 누군가에겐 과해 보였고, 누군가에겐 이해되지 않는 선택이었습니다. 그러나 주님은 그 행동을 꾸짖지 않으시고, 조용히 이렇게 불러 주셨습니다.
            </p>
            <p>
              “좋은 일.” 좋은 일이란, 완벽해서가 아니라 사랑에서 시작된 일입니다. 크기보다 방향이, 결과보다 마음이 주님을 향해 있을 때 그 일은 ‘좋은 일’이 됩니다.
            </p>
          </div>
        </div>

        <div className="gw-tabs" role="tablist" aria-label="보기 방식">
          <button type="button" role="tab" aria-selected={view === "chart"} onClick={() => setView("chart")}>
            Good Works
          </button>
          <button type="button" role="tab" aria-selected={view === "map"} onClick={() => setView("map")}>
            부서 맵
          </button>
        </div>

        {view === "chart" ? (
          tree ? <MinistryOrgChart tree={tree} /> : <p className="hc-ministry-loading">부서를 불러오는 중…</p>
        ) : (
        <>
        <section className="hc-ministry-stage">
          {tree ? (
            <MinistryGraph ref={graphRef} tree={tree} selectedId={selectedId} onSelect={handleSelect} />
          ) : (
            <p className="hc-ministry-loading">부서를 불러오는 중…</p>
          )}

          <div className="hc-ministry-tools" role="toolbar" aria-label="부서 맵 조작">
            <button type="button" onClick={() => graphRef.current?.zoomBy(1.3)} aria-label="확대">＋</button>
            <button type="button" onClick={() => graphRef.current?.zoomBy(1 / 1.3)} aria-label="축소">－</button>
            <button type="button" onClick={() => graphRef.current?.fitAll()}>전체</button>
          </div>
          <div className="hc-ministry-tools hc-ministry-tools--left">
            <button type="button" onClick={() => { graphRef.current?.collapseAll(); setSelectedId(null); }}>접기</button>
          </div>
          <p className="hc-ministry-hint">PC에서는 Ctrl(⌘) + 휠로 확대·축소</p>
        </section>

        </>
        )}
      </main>
      <Footer />
    </div>
  );
}
