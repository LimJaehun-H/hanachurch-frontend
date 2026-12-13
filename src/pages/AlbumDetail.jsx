import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import SubHero from "../components/SubHero.jsx";
import MemberOnlyNotice from "../components/MemberOnlyNotice.jsx";
import AuthImage from "../components/AuthImage.jsx";
import { API_BASE_URL, ALBUM_HERO_IMAGE_URL, CHURCH_INFO } from "../config.js";
import { getMemberToken, memberAuthFetch } from "../utils/memberAuth.js";

export default function AlbumDetail() {
  const { id } = useParams();
  const [needLogin, setNeedLogin] = useState(() => !getMemberToken()); // 앨범은 로그인한 성도님만
  const [album, setAlbum] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (needLogin) return;
    setAlbum(null);
    setError(false);
    memberAuthFetch(`${API_BASE_URL}/api/albums/${id}`)
      .then((res) => {
        if (res.status === 401 || res.status === 403) {
          setNeedLogin(true);
          return null;
        }
        return res.ok ? res.json() : Promise.reject();
      })
      .then((data) => data && setAlbum(data))
      .catch(() => setError(true));
  }, [id, needLogin]);

  return (
    <div className="hc-page">
      <Header variant="overlay" />
      <SubHero groupKey="album_hero" fallbackImageUrl={ALBUM_HERO_IMAGE_URL} />

      <main className="hc-inner-content">
        <Link to="/album" className="hc-album-detail-back">← 목록으로</Link>

        <p className="hc-bulletin-heading-eyebrow">{CHURCH_INFO.name}</p>
        <div className="hc-bulletin-heading-row">
          <h1 className="hc-bulletin-heading-title">교회앨범</h1>
          <span className="hc-bulletin-heading-line" />
        </div>

        {needLogin && (
          <MemberOnlyNotice>
            교회 앨범에는 성도님들의 얼굴이 담긴 사진이 있어
            <br />
            로그인한 성도님만 보실 수 있습니다.
          </MemberOnlyNotice>
        )}
        {!needLogin && error && <div className="hc-empty">앨범을 찾을 수 없습니다.</div>}
        {!needLogin && !error && album === null && <p className="hc-loading">불러오는 중…</p>}

        {album && (
          <>
            <h2 className="hc-album-detail-title">{album.title}</h2>
            <p className="hc-album-detail-breadcrumb">{formatDate(album.createdAt)}</p>

            <div className="hc-album-detail-photos">
              {album.photos?.map((p) => (
                <AuthImage
                  key={p.id}
                  src={`${API_BASE_URL}/uploads/albums/${p.fileUrl}`}
                  alt={album.title}
                  className="hc-album-detail-photo"
                  onUnauthorized={() => setNeedLogin(true)}
                />
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}