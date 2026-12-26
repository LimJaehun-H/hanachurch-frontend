import React, { useEffect, useRef, useState } from "react";
import {
  isPushSupported,
  isIOS,
  fetchPublicKey,
  getRegistration,
  subscribe,
  resyncSubscription,
  unsubscribe,
  sendTestPush,
  TOPIC_DAWN_SERMON,
} from "../utils/push.js";
import { isStandalone, openInstallGuide } from "./InstallApp.jsx";

// "새벽말씀 알림 받기" 버튼 (새벽예배 페이지)
// 상태: loading → off(신청 전) / on(받는 중) / denied(차단됨) / needInstall(아이폰 미설치) / unsupported
export default function PushToggle({ topic = TOPIC_DAWN_SERMON, label = "새벽말씀" }) {
  const [state, setState] = useState("loading");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const regRef = useRef(null);
  const keyRef = useRef(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!isPushSupported()) {
        setState(isIOS() && !isStandalone() ? "needInstall" : "unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        setState("denied");
        return;
      }
      const reg = await getRegistration();
      if (!alive) return;
      if (!reg) {
        setState("unsupported");
        return;
      }
      regRef.current = reg;
      const sub = await resyncSubscription(reg, topic);
      if (!alive) return;
      setState(sub && Notification.permission === "granted" ? "on" : "off");
      // 버튼을 누르기 전에 미리 받아 둠 (누른 순간 바로 허용 창을 띄워야 해서)
      fetchPublicKey()
        .then((k) => (keyRef.current = k))
        .catch(() => {});
    })();
    return () => {
      alive = false;
    };
  }, [topic]);

  const turnOn = async () => {
    setMessage("");
    setBusy(true);
    try {
      const key = keyRef.current || (await fetchPublicKey());
      keyRef.current = key;
      await subscribe(regRef.current, key, topic);
      setState("on");
      setMessage(`이제 ${label}이 올라오면 알림이 와요.`);
    } catch (e) {
      if (Notification.permission === "denied") {
        setState("denied");
      } else {
        setMessage(e?.message && /[가-힣]/.test(e.message) ? e.message : "알림을 켜지 못했어요. 잠시 뒤 다시 눌러 주세요.");
      }
    } finally {
      setBusy(false);
    }
  };

  const turnOff = async () => {
    setMessage("");
    setBusy(true);
    try {
      await unsubscribe(regRef.current);
      setState("off");
      setMessage("알림을 껐어요.");
    } finally {
      setBusy(false);
    }
  };

  const test = async () => {
    setMessage("");
    setBusy(true);
    try {
      await sendTestPush(regRef.current);
      setMessage("시험 알림을 보냈어요. 잠시 뒤 휴대폰 알림을 확인해 주세요.");
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (state === "loading" || state === "unsupported") return null;

  return (
    <div className="hc-push">
      <div className="hc-push-row">
        <svg className="hc-push-bell" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M10 20.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>

        {state === "off" && (
          <>
            <p className="hc-push-text">{label}이 올라오면 휴대폰으로 알려 드려요.</p>
            <button type="button" className="hc-push-btn" onClick={turnOn} disabled={busy}>
              {busy ? "켜는 중…" : `${label} 알림 받기`}
            </button>
          </>
        )}

        {state === "on" && (
          <>
            <p className="hc-push-text"><b>{label} 알림을 받고 있어요.</b></p>
            <div className="hc-push-actions">
              <button type="button" className="hc-push-link" onClick={test} disabled={busy}>시험 알림</button>
              <button type="button" className="hc-push-link" onClick={turnOff} disabled={busy}>알림 끄기</button>
            </div>
          </>
        )}

        {state === "denied" && (
          <p className="hc-push-text">
            알림이 꺼져 있어요. 휴대폰 <b>설정 → 알림</b>에서 {isStandalone() ? "하나교회" : "사용하는 브라우저"} 알림을 허용한 뒤 다시 들어와 주세요.
          </p>
        )}

        {state === "needInstall" && (
          <>
            <p className="hc-push-text">아이폰은 <b>하나교회 앱을 홈 화면에 설치</b>하면 {label} 알림을 받을 수 있어요.</p>
            <button type="button" className="hc-push-btn" onClick={openInstallGuide}>설치 방법 보기</button>
          </>
        )}
      </div>
      {message && <p className="hc-push-msg">{message}</p>}
    </div>
  );
}
