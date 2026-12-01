import { API_BASE_URL } from "../config.js";

// 카카오 로그인 도우미
// 버튼을 보여줄지(enabled)와 앱 키는 백엔드 설정(kakao.enabled)에서 받아 옴 → 심사 전에는 꺼 둠

const STATE_KEY = "hc_kakao_state";
const PURPOSE_KEY = "hc_kakao_purpose"; // "login"(기본) 또는 "withdraw"(카카오로 본인 확인 후 탈퇴)
export const KAKAO_SIGNUP_KEY = "hc_kakao_signup"; // 처음 온 사람의 가입 토큰·이름·전화번호 (가입 화면으로 전달)

let configPromise = null;

export function getKakaoConfig() {
  if (!configPromise) {
    configPromise = fetch(`${API_BASE_URL}/api/auth/kakao/config`)
      .then((res) => (res.ok ? res.json() : { enabled: false }))
      .catch(() => ({ enabled: false }));
  }
  return configPromise;
}

export function kakaoRedirectUri() {
  return `${window.location.origin}/login/kakao`;
}

// 카카오 동의 화면으로 이동 (state: 다른 사이트가 만든 요청이 아닌지 돌아왔을 때 확인하는 값)
// purpose "withdraw": 탈퇴 전 본인 확인 → 이미 카카오에 로그인돼 있어도 카카오 로그인 화면을 다시 띄움(prompt=login)
export function startKakaoLogin(clientId, { purpose = "login" } = {}) {
  const state = crypto.getRandomValues(new Uint32Array(4)).join("-");
  sessionStorage.setItem(STATE_KEY, state);
  sessionStorage.setItem(PURPOSE_KEY, purpose);
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: kakaoRedirectUri(),
    response_type: "code",
    state,
  });
  if (purpose === "withdraw") params.set("prompt", "login");
  window.location.href = `https://kauth.kakao.com/oauth/authorize?${params}`;
}

// 카카오에서 돌아왔을 때 무엇을 하려던 것인지 (한 번 읽으면 지움)
export function consumeKakaoPurpose() {
  const purpose = sessionStorage.getItem(PURPOSE_KEY) || "login";
  sessionStorage.removeItem(PURPOSE_KEY);
  return purpose;
}

export function checkKakaoState(state) {
  const saved = sessionStorage.getItem(STATE_KEY);
  sessionStorage.removeItem(STATE_KEY);
  return Boolean(saved) && saved === state;
}
