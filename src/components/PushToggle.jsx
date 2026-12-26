import React, { useEffect, useRef, useState } from "react";
import {
  isPushSupported,
  isAndroid,
  fetchPublicKey,
  getRegistration,
  subscribe,
  resyncSubscription,
  unsubscribe,
  sendTestPush,
  TOPIC_DAWN_SERMON,
} from "../utils/push.js";

// 마이페이지 "알림 설정"의 새벽말씀 알림 켜기/끄기 (웹 푸시)
// 지금은 안드로이드 휴대폰에서만 보여 줌 (아이폰·PC는 숨김)
// 알림은 회원 계정이 아니라 "이 휴대폰"에 오는 것이라, 휴대폰마다 따로 켬
export default function PushToggle({ topic = TOPIC_DAWN_SERMON }) {
  const [state, setState] = useState("loading"); // loading | hidden | off | on | denied
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const regRef = useRef(null);
  const keyRef = useRef(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!isAndroid() || !isPushSupported()) {
        setState("hidden");
        return;
      }
      const reg = await getRegistration();
      if (!alive) return;
      if (!reg) {
        setState("hidden");
        return;
      }
      regRef.current = reg;
      if (Notification.permission === "denied") {
        setState("denied");
        return;
      }
      const sub = await resyncSubscription(reg, topic);
      if (!alive) return;
      setState(sub && Notification.permission === "granted" ? "on" : "off");
      // 스위치를 누르기 전에 미리 받아 둠 (누른 순간 바로 허용 창을 띄워야 해서)
      fetchPublicKey()
        .then((k) => (keyRef.current = k))
        .catch(() => {});
    })();
    return () => {
      alive = false;
    };
  }, [topic]);

  // 휴대폰 설정에서 알림을 허용하고 앱으로 돌아오면 "차단됨" 표시를 다시 확인
  useEffect(() => {
    const recheck = () => {
      if (document.visibilityState !== "visible" || !("Notification" in window)) return;
      setState((cur) => (cur === "denied" && Notification.permission !== "denied" ? "off" : cur));
    };
    document.addEventListener("visibilitychange", recheck);
    return () => document.removeEventListener("visibilitychange", recheck);
  }, []);

  if (state === "loading" || state === "hidden") return null;

  const toggle = async () => {
    setMessage("");
    setBusy(true);
    try {
      if (state === "on") {
        await unsubscribe(regRef.current);
        setState("off");
        setMessage("새벽말씀 알림을 껐습니다.");
        return;
      }

      // 1) 알림 허용부터 직접 물어봄 (설치한 앱 화면에서는 허용 창이 안 뜨고 멈추는 경우가 있어 시간 제한)
      if (Notification.permission !== "granted") {
        const perm = await withTimeout(Notification.requestPermission(), 15000, "PERMISSION_TIMEOUT");
        if (perm !== "granted") {
          if (perm === "denied") setState("denied");
          setMessage(`알림 허용이 안 되어 있습니다 (${perm}). ${settingsGuide()}`);
          return;
        }
      }

      // 2) 알림 신청
      const key = keyRef.current || (await fetchPublicKey());
      keyRef.current = key;
      await withTimeout(subscribe(regRef.current, key, topic), 20000, "SUBSCRIBE_TIMEOUT");
      setState("on");
      setMessage("새벽말씀 알림을 켰습니다. 새벽말씀이 올라오면 이 휴대폰으로 알림이 옵니다.");
    } catch (e) {
      if (Notification.permission === "denied") setState("denied");
      setMessage(describeError(e));
    } finally {
      setBusy(false);
    }
  };

  const test = async () => {
    setMessage("");
    setBusy(true);
    try {
      await sendTestPush(regRef.current);
      setMessage("시험 알림을 보냈습니다. 잠시 후 휴대폰 알림을 확인해주세요.");
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };

  const on = state === "on";

  return (
    <div className="hc-push-setting">
      <div className="hc-mypage-toggle-row">
        <div>
          <p className="hc-mypage-toggle-label">새벽말씀 알림</p>
          <p className="hc-mypage-toggle-desc">
            {state === "denied"
              ? "이 휴대폰에서 알림이 차단되어 있습니다. 휴대폰 설정 → 알림에서 하나교회(또는 크롬) 알림을 허용한 뒤 다시 들어와주세요."
              : "새벽말씀이 올라오면 이 휴대폰으로 알림을 받습니다."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="새벽말씀 알림"
          className={`hc-switch ${on ? "hc-switch--on" : ""}`}
          onClick={toggle}
          disabled={busy}
        >
          <span className="hc-switch-thumb" />
        </button>
      </div>
      {on && (
        <button type="button" className="hc-push-link" onClick={test} disabled={busy}>
          시험 알림 보내기
        </button>
      )}
      {message && <p className="hc-auth-hint hc-auth-hint--success">{message}</p>}
    </div>
  );
}

function withTimeout(promise, ms, code) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error(code), { name: code })), ms)),
  ]);
}

function browserName() {
  const ua = navigator.userAgent || "";
  if (/SamsungBrowser/i.test(ua)) return "삼성 인터넷";
  if (/KAKAOTALK/i.test(ua)) return "카카오톡";
  if (/Chrome/i.test(ua)) return "크롬";
  return "브라우저";
}

function settingsGuide() {
  const b = browserName();
  return b === "삼성 인터넷"
    ? "휴대폰 설정 → 애플리케이션 → 삼성 인터넷 → 알림을 켜고, 삼성 인터넷 ≡ → 설정 → 사이트 및 다운로드 → 알림에서 hanachurch.co.kr을 허용해주세요."
    : `휴대폰 설정 → 애플리케이션 → ${b === "크롬" ? "Chrome" : b} → 알림을 켜고, 크롬 ⋮ → 설정 → 사이트 설정 → 알림에서 hanachurch.co.kr을 허용해주세요.`;
}

// 원인을 알 수 있게 화면에 그대로 보여 줌 (교인이 캡처해서 보내면 바로 알 수 있게)
function describeError(e) {
  const name = e?.name || "Error";
  const msg = e?.message || "";
  let friendly;
  if (name === "PERMISSION_TIMEOUT") friendly = `알림 허용 창이 뜨지 않았습니다. ${settingsGuide()}`;
  else if (name === "SUBSCRIBE_TIMEOUT") friendly = "알림 신청이 끝나지 않았습니다. 인터넷 연결을 확인하고 앱을 껐다 켠 뒤 다시 눌러주세요.";
  else if (name === "NotAllowedError") friendly = `알림이 허용되지 않았습니다. ${settingsGuide()}`;
  else if (/[가-힣]/.test(msg)) friendly = msg;
  else friendly = "알림을 켜지 못했습니다.";
  return `${friendly} [${browserName()} · ${Notification.permission} · ${name}${msg && msg !== name ? ": " + msg.slice(0, 80) : ""}]`;
}
