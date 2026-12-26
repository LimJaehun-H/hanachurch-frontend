import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

// 홈페이지를 앱처럼 설치(PWA)하도록 안내
// - 홈 화면(/)에 휴대폰으로 처음 들어오면 아래쪽에 안내 띠를 한 번 보여 줌 (닫으면 14일 동안 안 보임)
// - 푸터의 "앱 설치"를 누르면 언제든 다시 열림 (openInstallGuide)
// - 안드로이드 크롬 등: 브라우저가 주는 설치 창을 바로 띄움
// - 아이폰: 사파리 공유 버튼 → 홈 화면에 추가 순서를 보여 줌
// - 카카오톡 안에서 연 경우: 설치가 안 되니 사파리·크롬으로 열어 주는 버튼

const DISMISS_KEY = "hc-install-dismissed-at";
const DISMISS_DAYS = 14;
const OPEN_EVENT = "hc:open-install-guide";

// 안드로이드 크롬이 "설치할 수 있어요" 하고 알려 주는 신호. 화면이 뜨기 전에 올 수 있어서 파일을 불러올 때 바로 받아 둠
let deferredPrompt = null;
const promptListeners = new Set();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    promptListeners.forEach((fn) => fn());
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    promptListeners.forEach((fn) => fn());
  });
}

export function openInstallGuide() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true
  );
}

function detect() {
  const ua = navigator.userAgent || "";
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  const ipad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const kakao = /KAKAOTALK/i.test(ua);
  const otherInApp = !kakao && /NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|everytimeApp|DaumApps/i.test(ua);
  return { ios, ipad, android, kakao, otherInApp, mobile: ios || android };
}

function recentlyDismissed() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return at && Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function ShareIcon() {
  // 사파리 공유 버튼 모양 (네모에서 위로 화살표)
  return (
    <svg className="hc-install-share" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8a1.5 1.5 0 0 0-1.5-1.5H16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function InstallApp() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [canPrompt, setCanPrompt] = useState(!!deferredPrompt);
  const [env] = useState(() => (typeof navigator !== "undefined" ? detect() : {}));

  useEffect(() => {
    const update = () => setCanPrompt(!!deferredPrompt);
    promptListeners.add(update);
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      promptListeners.delete(update);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  // 홈 화면에 휴대폰으로 들어오면 잠깐 뒤에 한 번 보여 줌
  useEffect(() => {
    if (pathname !== "/" || !env.mobile || isStandalone() || recentlyDismissed()) return;
    const t = setTimeout(() => setOpen(true), 2500);
    return () => clearTimeout(t);
  }, [pathname, env.mobile]);

  if (!open || isStandalone()) return null;

  const close = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* 저장 못 해도 괜찮음 */
    }
    setOpen(false);
  };

  const install = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;
    setCanPrompt(false);
    if (outcome === "accepted") setOpen(false);
  };

  const openExternal = () => {
    // 카카오톡 인앱 브라우저 → 휴대폰 기본 브라우저(사파리·크롬)로 지금 주소 열기
    window.location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(window.location.href);
  };

  let body;
  if (env.kakao) {
    body = (
      <>
        <p className="hc-install-text">
          카카오톡 안에서는 설치가 안 돼요. {env.ios ? "사파리" : "크롬"}로 연 다음 설치해 주세요.
        </p>
        <button type="button" className="hc-install-primary" onClick={openExternal}>
          {env.ios ? "사파리" : "크롬"}로 열기
        </button>
      </>
    );
  } else if (env.otherInApp) {
    body = (
      <p className="hc-install-text">
        오른쪽 위(또는 아래) <b>⋯ 메뉴</b>에서 <b>「다른 브라우저로 열기」</b>를 누른 다음 설치해 주세요.
      </p>
    );
  } else if (canPrompt) {
    body = (
      <>
        <p className="hc-install-text">홈 화면에 하나교회 아이콘이 생겨요. 앱처럼 바로 열 수 있어요.</p>
        <button type="button" className="hc-install-primary" onClick={install}>
          설치하기
        </button>
      </>
    );
  } else if (env.ios) {
    body = (
      <ol className="hc-install-steps">
        <li>
          {env.ipad ? "위쪽" : "아래쪽"} <b>공유 버튼</b> <ShareIcon /> 을 눌러요
        </li>
        <li>
          목록에서 <b>「홈 화면에 추가」</b>를 눌러요
        </li>
        <li>
          오른쪽 위 <b>「추가」</b>를 누르면 끝!
        </li>
      </ol>
    );
  } else if (env.android) {
    body = (
      <p className="hc-install-text">
        브라우저 메뉴(<b>⋮</b> 또는 <b>≡</b>)에서 <b>「홈 화면에 추가」</b> 또는 <b>「앱 설치」</b>를 눌러 주세요.
      </p>
    );
  } else {
    body = (
      <p className="hc-install-text">
        휴대폰으로 <b>www.hanachurch.co.kr</b>에 들어가면 하나교회 앱을 설치할 수 있어요.
      </p>
    );
  }

  return (
    <div className="hc-install" role="dialog" aria-label="하나교회 앱 설치 안내">
      <div className="hc-install-card">
        <img src="/icon-192.png" alt="" className="hc-install-icon" />
        <div className="hc-install-main">
          <p className="hc-install-title">하나교회 앱 설치</p>
          {body}
        </div>
        <button type="button" className="hc-install-close" onClick={close} aria-label="닫기">
          ×
        </button>
      </div>
    </div>
  );
}
