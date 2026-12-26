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

  if (state === "loading" || state === "hidden") return null;

  const toggle = async () => {
    setMessage("");
    setBusy(true);
    try {
      if (state === "on") {
        await unsubscribe(regRef.current);
        setState("off");
        setMessage("새벽말씀 알림을 껐습니다.");
      } else {
        const key = keyRef.current || (await fetchPublicKey());
        keyRef.current = key;
        await subscribe(regRef.current, key, topic);
        setState("on");
        setMessage("새벽말씀 알림을 켰습니다. 새벽말씀이 올라오면 이 휴대폰으로 알림이 옵니다.");
      }
    } catch (e) {
      if (Notification.permission === "denied") {
        setState("denied");
      } else {
        setMessage(e?.message && /[가-힣]/.test(e.message) ? e.message : "알림 설정을 바꾸지 못했습니다. 잠시 후 다시 시도해주세요.");
      }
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
          disabled={busy || state === "denied"}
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
