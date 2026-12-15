import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header.jsx";
import AdminNoticePanel from "../components/AdminNoticePanel.jsx";
import AdminBulletinPanel from "../components/AdminBulletinPanel.jsx";
import AdminAlbumPanel from "../components/AdminAlbumPanel.jsx";
import AdminSermonPanel from "../components/AdminSermonPanel.jsx";
import AdminHomeVideoPanel from "../components/AdminHomeVideoPanel.jsx";
import AdminSiteImagePanel from "../components/AdminSiteImagePanel.jsx";
import AdminPasswordPanel from "../components/AdminPasswordPanel.jsx";
import AdminHomePopupPanel from "../components/AdminHomePopupPanel.jsx";
import AdminMinistryPhotoPanel from "../components/AdminMinistryPhotoPanel.jsx";
import AdminMemberPanel from "../components/AdminMemberPanel.jsx";
import AdminNewBookPanel from "../components/AdminNewBookPanel.jsx";
import AdminHome from "../components/AdminHome.jsx";
import { API_BASE_URL } from "../config.js";
import "../admin.css";

// 메뉴 구조 (간사님용): 홈페이지 메뉴처럼 항목별로 묶고, 이름은 "무엇을 하는지"로
// icon/short는 처음 화면 카드에 쓰임, desc는 각 화면 맨 위 설명
const MENU = [
  {
    section: null,
    entries: [
      { key: "home", label: "처음 화면", icon: "🏠", desc: "아래에서 하실 일을 눌러 주세요. 메뉴에도 같은 순서로 있습니다." },
      {
        group: "news",
        label: "교회소식",
        items: [
          { key: "notice", label: "교회공지 쓰기", icon: "📢", short: "교회공지를 쓰고 고칩니다.", desc: "홈페이지 '교회공지'에 올라가는 글을 쓰고, 고치고, 지울 수 있습니다." },
          { key: "bulletin", label: "주보 올리기", icon: "📄", short: "주보 사진이나 PDF를 올립니다.", desc: "주보 사진(JPG·PNG) 여러 장이나 PDF 하나를 올립니다. PDF는 쪽마다 사진으로 바뀌어 휴대폰에서도 바로 보입니다." },
          { key: "album", label: "앨범 만들기", icon: "🖼️", short: "행사 사진을 앨범으로 올립니다.", desc: "행사 사진을 앨범으로 묶어 올립니다. 앨범은 로그인한 성도님만 볼 수 있습니다." },
          // 주보 문자 보내기: 비용 때문에 당분간 닫아 둠 (나중에 카카오톡 발송으로). 서버도 발송을 막아 둠
        ],
      },
      {
        group: "worship",
        label: "예배와 말씀",
        items: [
          { key: "sermon", label: "말씀 올리기", icon: "🎧", short: "주일·새벽·금요 말씀 녹음을 올립니다.", desc: "주일예배, 새벽예배, 금요심야예배 말씀 녹음 파일(MP3)과 정리본(PDF)을 올립니다." },
        ],
      },
      {
        group: "library",
        label: "책마실 도서관",
        items: [
          { key: "newbook", label: "신간 책 등록", icon: "📚", short: "도서관에 들어온 새 책을 올립니다.", desc: "책마실 도서관에 새로 들어온 책을 표지와 함께 등록합니다. '신간 소개'에 들어온 달별로 보입니다." },
        ],
      },
      {
        group: "home-screen",
        label: "홈 화면",
        items: [
          { key: "homepopup", label: "홈 팝업 띄우기", icon: "🔔", short: "홈 화면에 안내 팝업을 띄웁니다.", desc: "홈 화면에 뜨는 안내 팝업을 기간과 순서를 정해 띄웁니다." },
          { key: "homevideo", label: "홈 영상", icon: "🎬", short: "홈 화면 맨 위 영상을 봅니다.", desc: "홈 화면 맨 위에 재생되는 배경 영상입니다." },
        ],
      },
      {
        group: "photos",
        label: "사진",
        items: [
          { key: "siteimage", label: "홈페이지 사진 바꾸기", icon: "🏞️", short: "페이지마다 들어간 사진을 바꿉니다.", desc: "페이지를 고른 뒤, 바꾸고 싶은 사진을 눌러 새 사진을 올리면 됩니다." },
          { key: "ministryphoto", label: "교회부서 사진", icon: "🙌", short: "부서 소개 페이지 사진을 올립니다.", desc: "부서 소개 페이지에 들어가는 사진을 올리고, 설명과 순서를 정합니다." },
        ],
      },
      {
        group: "account",
        label: "교인·계정",
        items: [
          { key: "members", label: "교인 관리", icon: "👥", short: "가입한 교인을 확인합니다.", desc: "가입한 교인을 교인 명부와 대조하고, 정보를 고치거나 교인이 아니면 삭제합니다." },
          { key: "password", label: "비밀번호 바꾸기", icon: "🔑", short: "관리자 비밀번호를 바꿉니다.", desc: "관리자 로그인 비밀번호를 바꿉니다." },
        ],
      },
    ],
  },
];

const ADMIN_TOKEN_KEY = "hc_admin_token";

// key → { item, groupKey, groupLabel, section }
const MENU_INDEX = {};
MENU.forEach(({ section, entries }) =>
  entries.forEach((entry) => {
    if (entry.items) {
      entry.items.forEach((item) => {
        MENU_INDEX[item.key] = { item, groupKey: entry.group, groupLabel: entry.label, section };
      });
    } else {
      MENU_INDEX[entry.key] = { item: entry, groupKey: null, groupLabel: null, section };
    }
  })
);

const PANELS = {
  home: AdminHome,
  password: AdminPasswordPanel,
  notice: AdminNoticePanel,
  bulletin: AdminBulletinPanel,
  album: AdminAlbumPanel,
  sermon: AdminSermonPanel,
  homevideo: AdminHomeVideoPanel,
  homepopup: AdminHomePopupPanel,
  siteimage: AdminSiteImagePanel,
  ministryphoto: AdminMinistryPhotoPanel,
  members: AdminMemberPanel,
  newbook: AdminNewBookPanel,
};

function Caret() {
  return <span className="hc-adm-caret" aria-hidden="true" />;
}

// PC 왼쪽 메뉴와 폰 펼침 메뉴가 같이 쓰는 메뉴 트리
function AdminMenu({ activeTab, openGroups, onToggleGroup, onSelect }) {
  return (
    <nav className="hc-adm-menu" aria-label="관리자 메뉴">
      {MENU.map(({ section, entries }) => (
        <div key={section} className="hc-adm-menu-section">
          {section && <p className="hc-adm-menu-section-label">{section}</p>}
          {entries.map((entry) => {
            if (!entry.items) {
              return (
                <button
                  key={entry.key}
                  type="button"
                  className={`hc-adm-menu-top ${activeTab === entry.key ? "hc-adm-menu-top--active" : ""}`}
                  aria-current={activeTab === entry.key ? "page" : undefined}
                  onClick={() => onSelect(entry.key)}
                >
                  {entry.label}
                </button>
              );
            }
            const open = openGroups.has(entry.group);
            return (
              <div key={entry.group} className={`hc-adm-menu-group ${open ? "hc-adm-menu-group--open" : ""}`}>
                <button
                  type="button"
                  className="hc-adm-menu-top"
                  aria-expanded={open}
                  onClick={() => onToggleGroup(entry.group)}
                >
                  {entry.label}
                  <Caret />
                </button>
                <div className="hc-adm-menu-sub">
                  {entry.items.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      tabIndex={open ? 0 : -1}
                      className={`hc-adm-menu-item ${activeTab === item.key ? "hc-adm-menu-item--active" : ""}`}
                      aria-current={activeTab === item.key ? "page" : undefined}
                      onClick={() => onSelect(item.key)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export default function Admin() {
  // 토큰은 이 컴포넌트의 메모리에만 존재합니다.
  // 페이지를 벗어났다가(다른 메뉴 클릭 등) 다시 "관리자"로 들어오면 항상 초기화되어 로그인부터 다시 해야 합니다.
  // 개발 미리보기(localhost에서 ?preview): 로그인 없이 화면 모양만 보기. 실제 사이트(빌드)에는 포함되지 않음
  // 로그인 토큰: 이 브라우저 탭에만 저장(sessionStorage) → 새로고침해도 로그인 유지, 탭·창을 닫으면 자동 로그아웃
  // 주소(URL)에는 들어가지 않아서 주소를 공유해도 다른 사람은 로그인 화면만 보임
  const [token, setTokenState] = useState(() => {
    if (import.meta.env.DEV && new URLSearchParams(window.location.search).has("preview")) return "dev-preview";
    try {
      return sessionStorage.getItem(ADMIN_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const setToken = (t) => {
    setTokenState(t);
    try {
      if (t && t !== "dev-preview") sessionStorage.setItem(ADMIN_TOKEN_KEY, t);
      else sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
      // 저장소를 못 쓰는 브라우저면 예전처럼 새로고침 시 로그아웃
    }
  };
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState(null);
  // 지금 메뉴 = 주소의 /admin/메뉴 (없거나 모르는 메뉴면 처음 화면). 뒤로 가기·즐겨찾기 가능
  const { tab } = useParams();
  const navigate = useNavigate();
  const activeTab = tab && MENU_INDEX[tab] ? tab : "home";
  const [openGroups, setOpenGroups] = useState(() => new Set());
  // 지금 보고 있는 메뉴가 들어 있는 묶음은 펼쳐 둠 (주소로 바로 들어온 경우 포함)
  useEffect(() => {
    const g = MENU_INDEX[activeTab]?.groupKey;
    if (g) setOpenGroups((prev) => (prev.has(g) ? prev : new Set(prev).add(g)));
  }, [activeTab]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 폰 메뉴가 열려 있을 때는 뒤 화면이 스크롤되지 않게
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const handleAuthExpired = () => {
    if (import.meta.env.DEV && token === "dev-preview") return; // 미리보기에서는 로그아웃시키지 않음
    setToken(null);
    setLoginError("세션이 만료되었습니다. 다시 로그인해주세요.");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.message);
        return;
      }
      setToken(data.token);
    } catch {
      setLoginError("서버에 연결할 수 없습니다.");
    }
  };

  const handleLogout = () => {
    setMobileMenuOpen(false);
    setToken(null);
  };

  const toggleGroup = (group) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  };

  const selectTab = (key) => {
    const keep = import.meta.env.DEV ? window.location.search : ""; // 로컬 미리보기(?preview) 유지
    navigate((key === "home" ? "/admin" : `/admin/${key}`) + keep);
    setMobileMenuOpen(false);
    const groupKey = MENU_INDEX[key]?.groupKey;
    if (groupKey) setOpenGroups((prev) => new Set(prev).add(groupKey));
    window.scrollTo({ top: 0 });
  };

  const current = MENU_INDEX[activeTab];
  const Panel = PANELS[activeTab];
  const panelProps = {
    token,
    onAuthExpired: handleAuthExpired,
    // 처음 화면(AdminHome)용
    onGo: selectTab,
    groups: MENU[0].entries.filter((e) => e.items).map((e) => ({ section: e.label, items: e.items })),
  };

  if (!token) {
    return (
      <div className="hc-page hc-adm">
        <Header variant="solid" />
        <main className="hc-adm-login-page">
          <div className="hc-adm-login-card">
            <p className="hc-adm-login-eyebrow">ADMIN</p>
            <h1 className="hc-adm-login-title">관리자 로그인</h1>
            <form className="hc-adm-login-form" onSubmit={handleLogin}>
              <label className="hc-adm-label">
                아이디
                <input
                  className="hc-adm-input"
                  type="text"
                  autoComplete="username"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                />
              </label>
              <label className="hc-adm-label">
                비밀번호
                <input
                  className="hc-adm-input"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <button type="submit" className="hc-adm-btn hc-adm-btn--primary hc-adm-btn--block">로그인</button>
              {loginError && <p className="hc-adm-status hc-adm-status--err">{loginError}</p>}
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="hc-page hc-adm">
      <Header variant="solid" />

      {/* 상단 경로 줄 (폰에서는 누르면 메뉴가 펼쳐짐) */}
      <div className="hc-adm-topbar">
        <div className="hc-adm-topbar-inner">
          <ol className="hc-adm-breadcrumb">
            <li>
              <button type="button" className="hc-adm-crumb-home" onClick={() => selectTab("home")}>
                관리자 처음
              </button>
            </li>
            {current.groupLabel && <li>{current.groupLabel}</li>}
            {activeTab !== "home" && <li aria-current="page">{current.item.label}</li>}
          </ol>
          <button
            type="button"
            className={`hc-adm-mobile-toggle ${mobileMenuOpen ? "hc-adm-mobile-toggle--open" : ""}`}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            <span className="hc-adm-mobile-toggle-label">메뉴</span>
            <span className="hc-adm-mobile-toggle-current">{current.item.label}</span>
            <Caret />
          </button>
          <button type="button" className="hc-adm-logout" onClick={handleLogout}>
            로그아웃
          </button>
        </div>

        {/* 폰 전용 펼침 메뉴 */}
        <div className={`hc-adm-mobile-menu ${mobileMenuOpen ? "hc-adm-mobile-menu--open" : ""}`}>
          <AdminMenu
            activeTab={activeTab}
            openGroups={openGroups}
            onToggleGroup={toggleGroup}
            onSelect={selectTab}
          />
        </div>
      </div>
      {mobileMenuOpen && <div className="hc-adm-mobile-dim" onClick={() => setMobileMenuOpen(false)} />}

      {import.meta.env.DEV && (
        <div className="hc-adm-devnote">
          로컬 미리보기 화면입니다. 여기서 저장·삭제하면 <b>실제 홈페이지에 그대로 반영</b>됩니다.
        </div>
      )}

      <div className="hc-adm-shell">
        <aside className="hc-adm-sidebar">
          <AdminMenu
            activeTab={activeTab}
            openGroups={openGroups}
            onToggleGroup={toggleGroup}
            onSelect={selectTab}
          />
        </aside>

        <main className="hc-adm-content">
          <header className="hc-adm-page-head">
            <h2 className="hc-adm-page-title">{activeTab === "home" ? "무엇을 하시겠어요?" : current.item.label}</h2>
            <p className="hc-adm-page-desc">{current.item.desc}</p>
          </header>
          <div className="hc-adm-page-body">
            <Panel key={activeTab} {...panelProps} />
          </div>
        </main>
      </div>
    </div>
  );
}
