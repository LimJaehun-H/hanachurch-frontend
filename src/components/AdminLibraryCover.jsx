import React, { useState } from "react";
import AdminUpload from "./AdminUpload.jsx";
import { authFetch } from "../utils/auth.js";
import { compressImage } from "../utils/imageCompress.js";
import { coverSrc } from "../utils/library.js";

// 책 표지 고르기: 파일을 고르면 바로 줄여서 서버에 올리고, 받은 파일명을 onChange로 알려줌
// value: { coverImage, coverUrl } (없으면 둘 다 null)
export default function AdminLibraryCover({ token, value, onChange, onError, onAuthExpired, removable }) {
  const [uploading, setUploading] = useState(false);
  const [pickerKey, setPickerKey] = useState(0); // 올린 뒤 고르기 칸 비우기

  // 표지를 고르면 바로 줄여서 올림
  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", await compressImage(file));
      const res = await authFetch(token, "/api/library/covers", { method: "POST", body: form });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "표지 사진을 올리지 못했습니다.");
      }
      const data = await res.json();
      onChange({ coverImage: data.fileName, coverUrl: data.coverUrl });
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      onError(err.message);
    } finally {
      setUploading(false);
      setPickerKey((k) => k + 1);
    }
  };

  return (
    <div className="hc-adm-cover">
      {value.coverUrl ? (
        <img className="hc-adm-cover-img" src={coverSrc(value.coverUrl)} alt="표지 미리보기" />
      ) : (
        <div className="hc-adm-cover-img hc-adm-cover-img--empty">표지 없음</div>
      )}
      <div className="hc-adm-cover-actions">
        <AdminUpload key={pickerKey} kind="cover" onChange={handleFile} disabled={uploading} />
        {uploading && <span className="hc-adm-field-hint">올리는 중...</span>}
        {removable && value.coverImage && !uploading && (
          <button type="button" className="hc-adm-btn hc-adm-btn--sm" onClick={() => onChange({ coverImage: null, coverUrl: null })}>
            표지 빼기
          </button>
        )}
      </div>
    </div>
  );
}
