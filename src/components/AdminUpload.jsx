import React, { useEffect, useId, useRef, useState } from "react";

// 관리자 파일 올리기 칸 (간사님용: 무엇을 올리는 칸인지 한눈에)
// - 큰 상자를 누르거나 파일을 끌어다 놓으면 선택
// - 올릴 수 있는 형식을 쉬운 말로 칸 안에 표시 (예: "사진(JPG·PNG) 또는 PDF")
// - 고른 파일은 사진이면 작은 미리보기, 아니면 종류 아이콘 + 이름 + 크기
// - 올릴 수 없는 파일(형식·크기)은 고를 때 바로 이유와 함께 빼고 알려 줌
//
// 기존 화면과 함께 쓰는 방법 (둘 중 편한 쪽)
//   1) inputRef: 예전처럼 inputRef.current.files 로 고른 파일을 읽음 (저장 뒤 inputRef.current.value = "" 로 비우면 이 칸도 비워짐)
//   2) onChange(files): 고를 때마다 파일 배열을 받음

// 파일 종류별 안내 (서버가 받는 형식과 같게: FileValidationUtil)
const TYPES = {
  image: { icon: "photo", label: "사진", exts: ["jpg", "jpeg", "png", "gif", "webp"], show: "JPG · PNG" },
  mmsImage: { icon: "photo", label: "사진", exts: ["jpg", "jpeg", "png"], show: "JPG · PNG" },
  pdf: { icon: "pdf", label: "PDF", exts: ["pdf"], show: "" },
  audio: { icon: "audio", label: "녹음 파일", exts: ["mp3", "m4a", "wav", "aac"], show: "MP3 · M4A" },
  video: { icon: "video", label: "영상", exts: ["mp4", "mov", "webm"], show: "MP4 · MOV" },
};

// 칸 종류(kind)별 설정: 받는 파일, 여러 개 가능 여부, 아래 안내 문구
export const UPLOAD_KINDS = {
  bulletin: {
    types: ["image", "pdf"],
    multiple: true,
    title: "주보 파일",
    notes: [
      "주보 사진 여러 장 또는 PDF 하나를 올리면 됩니다.",
      "PDF는 쪽마다 사진으로 자동으로 바뀌어 휴대폰에서도 바로 보입니다.",
      "사진은 고른 순서대로 한 주보에 들어갑니다.",
    ],
  },
  bulletinSms: {
    types: ["mmsImage", "pdf"],
    multiple: true,
    title: "문자로 보낼 주보",
    notes: ["문자(MMS)에는 사진 JPG·PNG만 들어갑니다. PDF는 사진으로 바꿔서 보냅니다."],
  },
  sermonAudio: {
    types: ["audio"],
    title: "말씀 녹음",
    maxMB: 200,
    notes: ["MP3를 권장합니다. (1시간 설교가 보통 20~60MB)", "올리는 데 1~2분 걸릴 수 있으니 저장 중에는 창을 닫지 마세요."],
  },
  sermonPdf: {
    types: ["pdf"],
    title: "말씀 정리본",
    maxMB: 200,
    notes: ["교인 화면에서 PDF로 내려받을 수 있습니다. 없으면 비워 두세요."],
  },
  homeVideo: {
    types: ["video"],
    title: "홈 영상",
    maxMB: 200,
    notes: ["가로 영상(MP4)을 권장합니다.", "30MB 이하로 줄인 영상이어야 홈 화면이 빨리 뜹니다."],
  },
  album: {
    types: ["image"],
    multiple: true,
    title: "앨범 사진",
    notes: ["여러 장을 한 번에 고를 수 있습니다.", "큰 사진은 자동으로 용량을 줄여서 올립니다."],
  },
  photo: {
    types: ["image"],
    title: "사진",
    notes: ["큰 사진은 자동으로 용량을 줄여서 올립니다."],
  },
  photos: {
    types: ["image"],
    multiple: true,
    title: "사진",
    notes: ["여러 장을 한 번에 고를 수 있습니다.", "큰 사진은 자동으로 용량을 줄여서 올립니다."],
  },
  cover: {
    types: ["image"],
    title: "책 표지",
    notes: ["휴대폰으로 표지를 찍거나, 인터넷 서점의 표지 이미지를 저장해 올리면 됩니다."],
  },
};

const extOf = (name) => (String(name).split(".").pop() || "").toLowerCase();
const typeText = (t) => (t.show ? `${t.label}(${t.show})` : t.label);
// 문서 파일(한글·워드 등)은 PDF로 바꿔서 올리도록 안내
const DOC_EXTS = ["hwp", "hwpx", "doc", "docx", "ppt", "pptx", "xls", "xlsx"];

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  return `${Math.max(1, Math.round(bytes / 1024))}KB`;
}

function Icon({ name }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (name === "pdf")
    return (
      <svg {...common}>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
        <path d="M9 15h6M9 18h4" />
      </svg>
    );
  if (name === "audio")
    return (
      <svg {...common}>
        <path d="M9 18V6l10-2v12" />
        <circle cx="6.5" cy="18" r="2.5" />
        <circle cx="16.5" cy="16" r="2.5" />
      </svg>
    );
  if (name === "video")
    return (
      <svg {...common}>
        <rect x="3" y="6" width="13" height="12" rx="2" />
        <path d="m16 10 5-3v10l-5-3" />
      </svg>
    );
  if (name === "upload")
    return (
      <svg {...common} width="30" height="30">
        <path d="M12 16V4" />
        <path d="m7 9 5-5 5 5" />
        <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
      </svg>
    );
  return (
    <svg {...common}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="m21 16-5-5-9 9" />
    </svg>
  );
}

// 고른 파일 하나 미리보기 (사진이면 작은 사진)
function FilePreview({ file, onRemove }) {
  const [url, setUrl] = useState(null);
  const isImage = file.type.startsWith("image/") && file.type !== "image/heic";
  useEffect(() => {
    if (!isImage) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file, isImage]);
  const ext = extOf(file.name);
  const icon = ext === "pdf" ? "pdf" : TYPES.audio.exts.includes(ext) ? "audio" : TYPES.video.exts.includes(ext) ? "video" : "photo";
  return (
    <li className="hc-upl-file">
      <span className="hc-upl-file-thumb">{url ? <img src={url} alt="" /> : <Icon name={icon} />}</span>
      <span className="hc-upl-file-name">{file.name}</span>
      <span className="hc-upl-file-size">{formatSize(file.size)}</span>
      <button type="button" className="hc-upl-file-remove" onClick={onRemove} aria-label={`${file.name} 빼기`}>
        빼기
      </button>
    </li>
  );
}

export default function AdminUpload({ kind = "photo", inputRef, onChange, disabled, current }) {
  const conf = UPLOAD_KINDS[kind] || UPLOAD_KINDS.photo;
  const types = conf.types.map((t) => TYPES[t]);
  const allowed = types.flatMap((t) => t.exts);
  const accept = allowed.map((e) => `.${e}`).join(",");
  const ownRef = useRef(null);
  const ref = inputRef || ownRef;
  const id = useId();
  const [files, setFiles] = useState([]);
  const [problems, setProblems] = useState([]);
  const [dragging, setDragging] = useState(false);

  // 화면 쪽에서 저장 뒤 input 값을 비웠으면 이 칸의 목록도 비움
  useEffect(() => {
    const el = ref.current;
    if (el && files.length > 0 && (!el.files || el.files.length === 0)) {
      setFiles([]);
      setProblems([]);
    }
  });

  // 고른 파일을 검사해서 올릴 수 있는 것만 input에 남김
  const take = (list) => {
    const incoming = Array.from(list || []);
    const good = [];
    const bad = [];
    for (const f of incoming) {
      const ext = extOf(f.name);
      if (ext === "heic" || ext === "heif") {
        bad.push(`${f.name}: 아이폰 사진 형식(HEIC)은 올릴 수 없어요. 사진을 카카오톡으로 보낸 뒤 저장하거나, 아이폰 설정 › 카메라 › 포맷을 '높은 호환성'으로 바꿔 찍으면 JPG로 저장됩니다.`);
      } else if (!allowed.includes(ext) && DOC_EXTS.includes(ext) && allowed.includes("pdf")) {
        bad.push(`${f.name}: 한글·워드 파일은 그대로 올릴 수 없어요. 파일을 연 뒤 '다른 이름으로 저장 › PDF' (또는 인쇄 › PDF로 저장)로 PDF를 만들어 올려 주세요.`);
      } else if (!allowed.includes(ext)) {
        bad.push(`${f.name}: 이 칸에는 ${types.map(typeText).join(" 또는 ")}만 올릴 수 있어요.`);
      } else if (conf.maxMB && f.size > conf.maxMB * 1024 * 1024) {
        bad.push(`${f.name}: 파일이 너무 커요 (${formatSize(f.size)}). ${conf.maxMB}MB 이하만 올릴 수 있어요.`);
      } else {
        good.push(f);
      }
    }
    const next = conf.multiple ? [...files, ...good] : good.slice(0, 1);
    const el = ref.current;
    if (el && typeof DataTransfer !== "undefined") {
      const dt = new DataTransfer();
      next.forEach((f) => dt.items.add(f));
      el.files = dt.files;
    }
    setFiles(next);
    setProblems(bad);
    onChange?.(conf.multiple ? next : next[0] || null);
  };

  const removeAt = (i) => {
    const next = files.filter((_, j) => j !== i);
    const el = ref.current;
    if (el && typeof DataTransfer !== "undefined") {
      const dt = new DataTransfer();
      next.forEach((f) => dt.items.add(f));
      el.files = dt.files;
    }
    setFiles(next);
    onChange?.(conf.multiple ? next : null);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled) take(e.dataTransfer.files);
  };

  return (
    <div className={`hc-upl${disabled ? " is-disabled" : ""}`}>
      <label
        htmlFor={id}
        className={`hc-upl-drop${dragging ? " is-drag" : ""}${files.length ? " has-files" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <span className="hc-upl-drop-icon">
          <Icon name="upload" />
        </span>
        <span className="hc-upl-drop-main">
          {files.length ? (conf.multiple ? "파일 더 고르기" : "다른 파일로 바꾸기") : `${conf.title} 고르기`}
        </span>
        <span className="hc-upl-drop-sub">여기를 누르거나, 파일을 이 상자로 끌어다 놓으세요</span>
        <span className="hc-upl-types">
          {types.map((t, i) => (
            <React.Fragment key={t.label + i}>
              {i > 0 && <span className="hc-upl-or">또는</span>}
              <span className="hc-upl-type">
                <Icon name={t.icon} />
                {t.show ? (
                  <>
                    {t.label} <b>{t.show}</b>
                  </>
                ) : (
                  <b>{t.label}</b>
                )}
              </span>
            </React.Fragment>
          ))}
          <span className="hc-upl-count">{conf.multiple ? "여러 개 가능" : "1개"}</span>
        </span>
      </label>
      <input
        id={id}
        ref={ref}
        className="hc-upl-input"
        type="file"
        accept={accept}
        multiple={!!conf.multiple}
        disabled={disabled}
        // 브라우저는 새로 고르면 이전 선택을 지우지만, take가 여러 개 칸은 이전 것에 더해서 다시 넣어 줌
        onChange={(e) => take(e.target.files)}
      />

      {current && <p className="hc-upl-current">{current}</p>}

      {problems.length > 0 && (
        <ul className="hc-upl-problems" role="alert">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}

      {files.length > 0 && (
        <ul className="hc-upl-files">
          {files.map((f, i) => (
            <FilePreview key={`${f.name}-${f.size}-${i}`} file={f} onRemove={() => removeAt(i)} />
          ))}
        </ul>
      )}

      {conf.notes?.length > 0 && (
        <ul className="hc-upl-notes">
          {conf.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
