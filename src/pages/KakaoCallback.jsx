import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import { API_BASE_URL } from "../config.js";
import { setMemberSession, clearMemberSession, memberAuthFetch } from "../utils/memberAuth.js";
import { checkKakaoState, consumeKakaoPurpose, kakaoRedirectUri, KAKAO_SIGNUP_KEY } from "../utils/kakao.js";

// 카카오 동의 후 돌아오는 주소 (/login/kakao?code=...&state=...)
export default function KakaoCallback() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [purpose] = useState(() => consumeKakaoPurpose()); // "login" 또는 "withdraw"
  const started = useRef(false); // 개발 모드에서 두 번 실행되어 같은 코드를 두 번 쓰는 것 방지

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (params.get("error")) {
      setError(purpose === "withdraw" ? "본인 확인을 취소했습니다. 탈퇴되지 않았습니다." : "카카오 로그인을 취소했습니다.");
      return;
    }
    if (!code || !checkKakaoState(params.get("state"))) {
      setError("잘못된 접근입니다. 다시 시도해주세요.");
      return;
    }

    // 탈퇴: 카카오로 다시 본인 확인하고 돌아옴 → 탈퇴 + 카카오 연결 끊기
    if (purpose === "withdraw") {
      memberAuthFetch(`${API_BASE_URL}/api/members/me/withdraw/kakao`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, redirectUri: kakaoRedirectUri() }),
      })
        .then(async (res) => {
          if (res.status === 401 || res.status === 403) throw new Error("로그인이 만료되었습니다. 다시 로그인한 뒤 탈퇴해주세요.");
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.message || "탈퇴에 실패했습니다. 잠시 후 다시 시도해주세요.");
          }
          clearMemberSession();
          alert("회원 탈퇴가 완료되었습니다. 그동안 이용해주셔서 감사합니다.");
          navigate("/", { replace: true });
        })
        .catch((err) => setError(err.message));
      return;
    }

    fetch(`${API_BASE_URL}/api/auth/kakao/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, redirectUri: kakaoRedirectUri() }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "카카오 로그인에 실패했습니다.");
        if (data.status === "LOGIN") {
          setMemberSession(data.token, data.loginId, data.name);
          navigate("/", { replace: true });
        } else {
          sessionStorage.setItem(
            KAKAO_SIGNUP_KEY,
            JSON.stringify({
              signupToken: data.signupToken,
              name: data.name,
              phoneNumber: data.phoneNumber,
              birthDate: data.birthDate,
            })
          );
          navigate("/signup/kakao", { replace: true });
        }
      })
      .catch((err) => setError(err.message));
  }, [navigate, purpose]);

  return (
    <div className="hc-page">
      <Header variant="solid" />
      <main className="hc-auth-page">
        <div className="hc-auth-heading">
          <h1 className="hc-auth-title">{purpose === "withdraw" ? "회원 탈퇴" : "카카오 로그인"}</h1>
          {!error && <p className="hc-auth-desc">{purpose === "withdraw" ? "본인 확인 후 탈퇴를 진행하고 있습니다…" : "로그인 중입니다…"}</p>}
        </div>
        {error && (
          <div className="hc-auth-card">
            <p className="hc-auth-error">{error}</p>
            <p className="hc-auth-switch">
              {purpose === "withdraw" ? <Link to="/mypage">마이페이지로 돌아가기</Link> : <Link to="/login">로그인 화면으로 돌아가기</Link>}
            </p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
