import { API_BASE_URL } from "../config.js";

// 웹 푸시 알림 (새벽말씀 등). 서비스워커(public/sw.js)가 알림을 받아 띄움
// 지금은 안드로이드 휴대폰에서만 씀 (아이폰은 앱 설치가 필요해서 보류)

export const TOPIC_DAWN_SERMON = "DAWN_SERMON";

export function isPushSupported() {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function isAndroid() {
  return /Android/i.test(navigator.userAgent || "");
}

function urlBase64ToUint8Array(base64) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export async function fetchPublicKey() {
  const res = await fetch(`${API_BASE_URL}/api/push/public-key`);
  if (!res.ok) throw new Error("알림 설정을 불러오지 못했습니다.");
  const data = await res.json();
  return data.publicKey;
}

// 서비스워커 준비 (등록은 main.jsx에서 함). 너무 오래 걸리면 null
export async function getRegistration(timeoutMs = 8000) {
  if (!isPushSupported()) return null;
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs)),
  ]);
}

async function postSubscription(sub, topic) {
  const json = sub.toJSON();
  const res = await fetch(`${API_BASE_URL}/api/push/subscriptions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint: json.endpoint, keys: json.keys, topic }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(`알림 신청을 저장하지 못했습니다. (서버 ${res.status}${data?.message ? ": " + data.message : ""})`);
  }
}

// 버튼을 누른 바로 그 순간에 불러야 함 (사파리는 누른 직후가 아니면 허용 창을 안 띄움)
// reg, publicKey는 화면이 뜰 때 미리 준비해 둔 것
export async function subscribe(reg, publicKey, topic = TOPIC_DAWN_SERMON) {
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicKey),
  });
  await postSubscription(sub, topic);
  return sub;
}

// 이미 신청한 기기면 서버 기록을 한 번 더 맞춰 줌 (서버에서 지워졌어도 다시 살아나게)
export async function resyncSubscription(reg, topic = TOPIC_DAWN_SERMON) {
  const sub = await reg.pushManager.getSubscription();
  if (sub) {
    try {
      await postSubscription(sub, topic);
    } catch {
      /* 다음에 다시 */
    }
  }
  return sub;
}

export async function unsubscribe(reg) {
  const sub = await reg.pushManager.getSubscription();
  if (!sub) return;
  const endpoint = sub.endpoint;
  await sub.unsubscribe();
  await fetch(`${API_BASE_URL}/api/push/subscriptions/delete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint }),
  }).catch(() => {});
}

export async function sendTestPush(reg) {
  const sub = await reg.pushManager.getSubscription();
  if (!sub) throw new Error("먼저 알림을 켜 주세요.");
  const res = await fetch(`${API_BASE_URL}/api/push/test`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint: sub.endpoint }),
  });
  if (!res.ok) throw new Error("시험 알림을 보내지 못했습니다.");
  const data = await res.json();
  if (!data.sent) throw new Error("시험 알림을 보내지 못했습니다.");
}
