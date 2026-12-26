import React, { useEffect, useState } from "react";
import { API_BASE_URL, SERMON_PREACHERS } from "../config.js";
import { authFetch } from "../utils/auth.js";
import AdminUpload from "./AdminUpload.jsx";
import { AdminSection, AdminField, AdminFieldTable, AdminFormActions, AdminStatus, AdminList, AdminRow, formatDate } from "./AdminUI.jsx";

const CATEGORY_LABELS = {
  SUNDAY: "주일예배",
  DAWN: "새벽예배",
  FRIDAY: "금요심야예배",
};

const CUSTOM_PREACHER = "__custom__"; // 목록에 없는 분 (직접 입력)

// 보관 개수 제한 (백엔드 SermonCategory.keepLimit 과 같게). 넘으면 가장 오래된 말씀부터 자동 삭제
const KEEP_LIMITS = { DAWN: 20 };

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const emptyForm = () => ({
  preachedAt: today(),
  title: "",
  scripture: "",
  preacherChoice: SERMON_PREACHERS[0] ?? CUSTOM_PREACHER,
  preacherCustom: "",
  content: "",
  removePdf: false,
  sendPush: true, // 새벽예배: 알림 신청한 교인에게 알림 보내기 (기본 체크)
});

export default function AdminSermonPanel({ token, onAuthExpired }) {
  const [sermons, setSermons] = useState({ SUNDAY: null, DAWN: null, FRIDAY: null });
  const [category, setCategory] = useState("SUNDAY");
  const [form, setForm] = useState(emptyForm);
  const [audioFile, setAudioFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0); // 파일 선택칸 비우기용
  const [editing, setEditing] = useState(null); // 수정 중인 말씀 (없으면 새로 올리기)
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const [pushCount, setPushCount] = useState(null); // 새벽말씀 알림 신청한 휴대폰 수

  const setField = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const load = (cat) => {
    fetch(`${API_BASE_URL}/api/sermons?category=${cat}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setSermons((prev) => ({ ...prev, [cat]: data })))
      .catch(() => setSermons((prev) => ({ ...prev, [cat]: [] })));
  };

  useEffect(() => {
    Object.keys(CATEGORY_LABELS).forEach(load);
  }, []);

  // 새벽예배를 고르면 알림 신청한 휴대폰 수를 보여 줌 (체크박스 옆)
  useEffect(() => {
    if (category !== "DAWN" || editing) return;
    authFetch(token, "/api/admin/push/stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setPushCount(data ? data.dawnSermonSubscribers : null))
      .catch(() => setPushCount(null));
  }, [category, editing, token]);

  const resetForm = () => {
    setForm(emptyForm());
    setAudioFile(null);
    setPdfFile(null);
    setFileInputKey((k) => k + 1);
    setEditing(null);
  };

  const startEdit = (s) => {
    const inList = SERMON_PREACHERS.includes(s.preacher);
    setEditing(s);
    setCategory(s.category);
    setForm({
      preachedAt: s.preachedAt || (s.createdAt || "").slice(0, 10),
      title: s.title || "",
      scripture: s.scripture || "",
      preacherChoice: inList ? s.preacher : s.preacher ? CUSTOM_PREACHER : SERMON_PREACHERS[0] ?? CUSTOM_PREACHER,
      preacherCustom: inList ? "" : s.preacher || "",
      content: s.content || "",
      removePdf: false,
    });
    setAudioFile(null);
    setPdfFile(null);
    setFileInputKey((k) => k + 1);
    setStatus(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const preacherValue = () =>
    form.preacherChoice === CUSTOM_PREACHER ? form.preacherCustom.trim() : form.preacherChoice;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!editing && !audioFile) {
      setStatus({ ok: false, msg: "녹음 파일을 선택해주세요." });
      return;
    }
    if (!preacherValue()) {
      setStatus({ ok: false, msg: "목회자를 입력해주세요." });
      return;
    }

    // 보관 개수를 넘으면 지워질 말씀을 미리 알려 줌
    const limit = KEEP_LIMITS[category];
    const list = sermons[category] || [];
    if (!editing && limit && list.length >= limit) {
      const removed = [...list].sort((a, b) => a.number - b.number).slice(0, list.length - limit + 1);
      const names = removed.map((s) => `${s.number}번 "${s.title}"`).join("\n");
      if (!window.confirm(`${CATEGORY_LABELS[category]}는 최근 ${limit}개만 보관합니다.\n올리면 아래 말씀이 자동으로 삭제되고, 번호는 1번부터 다시 매겨집니다.\n\n${names}\n\n계속할까요?`)) return;
    }

    const formData = new FormData();
    if (!editing) formData.append("category", category);
    formData.append("preachedAt", form.preachedAt);
    formData.append("title", form.title);
    formData.append("scripture", form.scripture);
    formData.append("preacher", preacherValue());
    formData.append("content", form.content);
    if (audioFile) formData.append("audioFile", audioFile);
    if (editing) formData.append("removePdf", String(form.removePdf && !pdfFile));
    const willPush = !editing && category === "DAWN" && form.sendPush;
    if (!editing && category === "DAWN") formData.append("sendPush", String(form.sendPush));

    setSaving(true);
    try {
      if (pdfFile) formData.append("pdfFile", pdfFile);

      const res = await authFetch(token, editing ? `/api/sermons/${editing.id}` : "/api/sermons", {
        method: editing ? "PUT" : "POST",
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || (editing ? "수정에 실패했습니다." : "등록에 실패했습니다."));
      }
      setStatus({ ok: true, msg: editing ? "수정되었습니다." : willPush ? "등록되었습니다. 새벽말씀 알림을 보냈습니다." : "등록되었습니다." });
      load(editing ? editing.category : category);
      resetForm();
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setStatus({ ok: false, msg: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`${CATEGORY_LABELS[s.category]} ${s.number}번 "${s.title}" 말씀을 삭제할까요?\n${KEEP_LIMITS[s.category] ? "남은 말씀의 번호는 1번부터 다시 매겨집니다." : "삭제해도 다른 말씀의 번호는 바뀌지 않습니다."}`)) return;
    try {
      const res = await authFetch(token, `/api/sermons/${s.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      if (editing?.id === s.id) resetForm();
      load(s.category);
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setStatus({ ok: false, msg: "삭제에 실패했습니다." });
    }
  };

  return (
    <>
      <AdminSection
        title={editing ? `말씀 수정 (${CATEGORY_LABELS[editing.category]} ${editing.number}번)` : "새 말씀 올리기"}
        desc={editing ? "파일은 새로 고른 것만 바뀝니다. 고르지 않으면 기존 파일이 그대로 남습니다." : "번호는 예배별로 자동으로 붙습니다. 새벽예배는 최근 20개만 보관되고, 넘으면 가장 오래된 말씀부터 자동으로 지워지며 번호는 항상 1~20으로 다시 매겨집니다."}
      >
        <form onSubmit={handleSubmit}>
          <AdminFieldTable>
            <AdminField label="예배 구분" required>
              <div className="hc-adm-segment" role="radiogroup">
                {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                  <label key={value} className={`hc-adm-segment-item ${category === value ? "hc-adm-segment-item--on" : ""}`}>
                    <input
                      type="radio"
                      name="sermonCategory"
                      value={value}
                      checked={category === value}
                      disabled={!!editing}
                      onChange={() => setCategory(value)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </AdminField>
            <AdminField label="날짜" required hint="설교한 날짜입니다.">
              <input
                className="hc-adm-input hc-adm-input--date"
                type="date"
                required
                value={form.preachedAt}
                onChange={setField("preachedAt")}
              />
            </AdminField>
            <AdminField label="제목" required>
              <input
                className="hc-adm-input"
                type="text"
                required
                placeholder="설교 제목"
                value={form.title}
                onChange={setField("title")}
              />
            </AdminField>
            <AdminField label="본문" required>
              <input
                className="hc-adm-input"
                type="text"
                required
                maxLength={200}
                placeholder="예: 요한복음 3:16-21"
                value={form.scripture}
                onChange={setField("scripture")}
              />
            </AdminField>
            <AdminField label="목회자" required>
              <select className="hc-adm-input hc-adm-select" value={form.preacherChoice} onChange={setField("preacherChoice")}>
                {SERMON_PREACHERS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
                <option value={CUSTOM_PREACHER}>직접 입력 (초청 강사 등)</option>
              </select>
              {form.preacherChoice === CUSTOM_PREACHER && (
                <input
                  className="hc-adm-input"
                  style={{ marginTop: 8 }}
                  type="text"
                  maxLength={50}
                  placeholder="예: 홍길동 목사"
                  value={form.preacherCustom}
                  onChange={setField("preacherCustom")}
                />
              )}
            </AdminField>
            <AdminField label="설명" hint="선택 입력입니다. 설교 요약 등을 적을 수 있고, 비워 두면 화면에 표시되지 않습니다.">
              <textarea className="hc-adm-textarea" value={form.content} onChange={setField("content")} />
            </AdminField>
            <AdminField label="녹음 파일" required={!editing}>
              <AdminUpload
                key={`audio-${fileInputKey}`}
                kind="sermonAudio"
                onChange={setAudioFile}
                disabled={saving}
                current={editing ? "지금 올라가 있는 녹음 파일이 있습니다. 바꿀 때만 새로 고르세요." : null}
              />
            </AdminField>
            <AdminField label="정리본 PDF (선택)">
              <AdminUpload
                key={`pdf-${fileInputKey}`}
                kind="sermonPdf"
                onChange={setPdfFile}
                disabled={saving}
                current={editing?.pdfUrl ? "지금 올라가 있는 PDF가 있습니다. 바꿀 때만 새로 고르세요." : null}
              />
              {editing?.pdfUrl && !pdfFile && (
                <label className="hc-adm-check" style={{ marginTop: 8 }}>
                  <input type="checkbox" checked={form.removePdf} onChange={setField("removePdf")} />
                  기존 PDF 삭제
                </label>
              )}
            </AdminField>
            {!editing && category === "DAWN" && (
              <AdminField label="알림">
                <label className="hc-adm-check">
                  <input type="checkbox" checked={form.sendPush} onChange={setField("sendPush")} />
                  새벽말씀 알림 보내기{pushCount != null ? ` (알림 신청 ${pushCount}명)` : ""}
                </label>
              </AdminField>
            )}
          </AdminFieldTable>
          <AdminFormActions>
            {editing && (
              <button type="button" className="hc-adm-btn" onClick={() => { resetForm(); setStatus(null); }}>
                취소
              </button>
            )}
            <button type="submit" className="hc-adm-btn hc-adm-btn--primary" disabled={saving}>
              {saving ? "올리는 중... (1~2분 걸릴 수 있어요)" : editing ? "고친 내용 저장" : "말씀 올리기"}
            </button>
          </AdminFormActions>
          <AdminStatus status={status} />
        </form>
      </AdminSection>

      {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
        <AdminSection
          key={value}
          title={label}
          count={sermons[value]?.length}
          desc={KEEP_LIMITS[value] ? `최근 ${KEEP_LIMITS[value]}개까지 보관 (넘으면 오래된 것부터 자동 삭제, 번호는 1~${KEEP_LIMITS[value]}으로 다시 매김)` : null}
        >
          <AdminList
            loading={sermons[value] === null}
            empty={sermons[value]?.length === 0}
            emptyText="등록된 말씀이 없습니다."
          >
            {sermons[value]?.map((s) => (
              <AdminRow
                key={s.id}
                highlight={editing?.id === s.id}
                badge={editing?.id === s.id && <span className="hc-adm-badge hc-adm-badge--on">수정 중</span>}
                title={`${s.number}. ${s.title}`}
                meta={[
                  formatDate(s.preachedAt || s.createdAt),
                  s.scripture || "본문 없음",
                  s.preacher || "목회자 없음",
                  s.pdfUrl ? "PDF 있음" : null,
                ].filter(Boolean).join(" · ")}
                actions={
                  <>
                    <button type="button" className="hc-adm-btn hc-adm-btn--sm" onClick={() => startEdit(s)}>
                      수정
                    </button>
                    <button type="button" className="hc-adm-btn hc-adm-btn--sm hc-adm-btn--danger" onClick={() => handleDelete(s)}>
                      삭제
                    </button>
                  </>
                }
              />
            ))}
          </AdminList>
        </AdminSection>
      ))}
    </>
  );
}
