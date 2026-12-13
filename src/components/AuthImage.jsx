import React, { useEffect, useState } from "react";
import { memberAuthFetch } from "../utils/memberAuth.js";
import "../memberOnly.css";

// 로그인해야만 받을 수 있는 사진(교회 앨범)을 보여 주는 이미지
// 일반 <img src>는 로그인 정보를 못 보내서, 로그인 토큰을 붙여 받아 온 뒤 브라우저 안에서만 보여 줌
// → 사진 주소를 복사해 다른 사람에게 보내도 로그인 안 한 사람에게는 열리지 않음
export default function AuthImage({ src, alt = "", className = "", onUnauthorized }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let objectUrl = null;
    let cancelled = false;
    setUrl(null);
    setFailed(false);
    memberAuthFetch(src)
      .then((res) => {
        if (res.status === 401 || res.status === 403) {
          onUnauthorized?.();
          throw new Error("AUTH");
        }
        if (!res.ok) throw new Error("HTTP");
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  if (url) return <img src={url} alt={alt} className={className} />;
  return <div className={`${className} hc-auth-img-wait${failed ? " is-failed" : ""}`} aria-hidden="true" />;
}
