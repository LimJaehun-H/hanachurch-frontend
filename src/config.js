// // 이 파일 값들만 바꾸면 사이트 전체에 반영됩니다.

// export const API_BASE_URL = "https://3.107.22.119.nip.io";

// // public/images 폴더에 사진 넣고 파일명만 바꿔주면 됩니다.
// // 예: public/images/hero.jpg 에 넣었으면 "/images/hero.jpg"
// // 없으면 null로 두면 그라데이션 배경으로 자동 대체됩니다.
// export const HERO_VIDEO_URL = "/videos/hero.mp4";

// // 예배명 하나에 여러 부(1부/2부 등)가 있으면 parts 배열에 추가하면 됩니다.
// // 하나의 예배에 부가 없으면 part는 빈 문자열("")로 두면 됩니다.
// export const WORSHIP_SCHEDULE = [
//   {
//     group: "주일예배",
//     parts: [
//       { part: "1부", time: "오전 8:00", location: "대예배실" },
//       { part: "2부", time: "오전 9:30", location: "대예배실" },
//       { part: "3부", time: "오전 11:00", location: "대예배실" },
//       { part: "4부", time: "오후 1:00", location: "대예배실" },
//     ],
//   },
//   {
//     group: "금요예배",
//     parts: [{ part: "", time: "오후 8:00", location: "대예배실" }],
//   },
//   {
//     group: "새벽예배",
//     parts: [{ part: "", time: "오전 5:00", location: "대예배실" }],
//   },
// ];

// export const CHURCH_INFO = {
//   name: "하나교회",
//   address: "경기 안산시 단원구 화정로 5",
//   phone: "031-405-9595",
//   instagram: "@_hanachurch_",
// };

// // 하단 정보 영역 (오시는 길 링크, 주소 여러 줄, 연락처)
// export const FOOTER_INFO = {
//   // "찾아오시는 길" 클릭 시 이동할 지도 링크 (네이버지도/카카오맵 등)
//   mapUrl: "https://map.naver.com",
//   // 주소는 줄 단위로 원하는 만큼 추가/삭제 가능
//   addressLines: [
//     "15369 경기 안산시 단원구 화정로 5  |  전화 : 031-405-9595"
//   ]
// };

// // 오시는 길 페이지 카카오맵 설정
// export const MAP_CONFIG = {
//   // 카카오 개발자 콘솔에서 발급받은 JavaScript 키
//   kakaoJsKey: "3b32233f780a69d054c6d3df025745ab",
//   // 지도에서 검색할 주소 (우편번호/전화번호 등은 빼고 순수 주소만)
//   address: "경기 안산시 단원구 화정로 5",
//   // 지도 확대 레벨 (숫자가 작을수록 더 확대됨, 1~14)
//   level: 3,
// };
// 이 파일 값들만 바꾸면 사이트 전체에 반영됩니다.

export const API_BASE_URL = "https://api.hanachurch.co.kr";
// 올린 파일(사진·녹음·주보·영상)은 CDN(CloudFront)으로 받음: cdn.hanachurch.co.kr/○○ = api 서버의 /uploads/○○
// 교회 앨범 사진(/uploads/albums)은 로그인 확인이 필요해서 CDN을 쓰지 않고 API_BASE_URL로 받음
export const UPLOADS_BASE_URL = "https://cdn.hanachurch.co.kr";
// export const API_BASE_URL = "https://13.210.86.184.nip.io"; // 도메인 연결 전 주소 (서버는 아직 이 주소도 받음)
// export const API_BASE_URL = "http://localhost:8080";

// 토스페이먼츠 클라이언트 키 (공개키, 테스트키로 시작 — 실결제 승인 나면 live_ck_ 로 교체)
export const TOSS_CLIENT_KEY = "test_ck_DnyRpQWGrNDJ9gZAGjm73Kwv1M9E";

// public/images 폴더에 사진 넣고 파일명만 바꿔주면 됩니다.
// 예: public/images/hero.jpg 에 넣었으면 "/images/hero.jpg"
// null이면 관리자 페이지에서 올린 사진만 쓰고, 사진이 뜨기 전까지는 검은 화면입니다.
// 홈 영상 첫 장면(Vercel에 넣어 둔 작은 사진): 영상이 받아지는 동안 검은 화면 대신 바로 보여 줌
// 관리자 "홈 첫 화면 사진"을 올리면 그 사진으로 바뀜. 영상을 바꾸면 이 사진도 새 영상 첫 장면으로 바꿔야 함
export const HERO_IMAGE_URL = "/images/hero-poster.jpg";

// public/videos 폴더에 영상 넣고 파일명만 바꿔주면 됩니다.
// 영상이 있으면 이미지보다 우선 재생됩니다. 없으면 null로 두세요.
// export const HERO_VIDEO_URL = "/videos/hero.mp4";

// 예배명 하나에 여러 부(1부/2부 등)가 있으면 parts 배열에 추가하면 됩니다.
// 하나의 예배에 부가 없으면 part는 빈 문자열("")로 두면 됩니다.
export const WORSHIP_SCHEDULE = [
  {
    group: "주일예배",
    parts: [
      { part: "1부예배", time: "오전 8:00", location: "대예배실" },
      { part: "2부예배", time: "오전 9:30", location: "대예배실" },
      { part: "3부예배", time: "오전 11:00", location: "대예배실" },
      { part: "4부예배", time: "오후 1:00", location: "대예배실" },
    ],
  },
  {
    group: "주중예배",
    parts: [
      { part: "금요예배", time: "오후 8:00", location: "대예배실" },
      { part: "새벽예배", time: "매일 오전 5:00", location: "대예배실" },  
    ],
  },

];

// 오시는 길 페이지 지도 아래 "교통 안내" (문구만 바꾸면 화면에 그대로 반영됩니다)
export const LOCATION_TRANSIT = {
  subway: {
    line: "서해선",
    station: "선부역",
    walk: "교회까지 도보 약 8분",
    guide: "역에서 나와 화정로 방향으로 이동하시면 됩니다.",
    // 환승 안내 (서해선 → 4호선)
    transferLine: "4호선",
    transferNote: "선부역은 서해선 전철역이며, 초지역에서 4호선으로 환승할 수 있습니다.",
  },
  bus: [
    { stop: "군자주공14단지", stopNo: "18234", routes: ["9-1", "101"], walk: "도보 약 1~2분" },
    { stop: "군자주공12단지", stopNo: "18232", routes: ["9-1", "101"], walk: "도보 약 1~2분" },
  ],
};

export const CHURCH_INFO = {
  name: "하나교회",
  denomination: "기독교대한감리회",
  address: "경기 안산시 단원구 화정로 5",
  phone: "031-405-9595",
  instagram: "@_hanachurch_",
};

// 하단 정보 영역 (오시는 길 링크, 주소 여러 줄, 연락처)
export const FOOTER_INFO = {
  // "찾아오시는 길" 클릭 시 이동할 지도 링크 (네이버지도/카카오맵 등)
  mapUrl: "https://map.naver.com",
  // 주소는 줄 단위로 원하는 만큼 추가/삭제 가능
  addressLines: [
    "15369 경기 안산시 단원구 화정로 5  |  전화 : 031-405-9595"
  ]
};

// 오시는 길 페이지 카카오맵 설정
export const MAP_CONFIG = {
  // 카카오 개발자 콘솔에서 발급받은 JavaScript 키
  kakaoJsKey: "3b32233f780a69d054c6d3df025745ab",
  // 지도에서 검색할 주소 (우편번호/전화번호 등은 빼고 순수 주소만)
  address: "경기 안산시 단원구 화정로 5",
  // 지도 확대 레벨 (숫자가 작을수록 더 확대됨, 1~14)
  level: 3,
};

// 기본(예시) 사진은 모두 없앴습니다. 관리자에서 올린 사진이 없거나 불러오지 못하면 그 자리는 검은 배경으로 보입니다.
export const BULLETIN_HERO_IMAGE_URL = null;
export const WORSHIP_HERO_IMAGE_URL = null;
export const NOTICE_HERO_IMAGE_URL = null;
export const LOCATION_HERO_IMAGE_URL = null;
export const ALBUM_HERO_IMAGE_URL = null;
export const ABOUT_HERO_IMAGE_URL = null;
export const OFFERING_HERO_IMAGE_URL = null;
export const LIBRARY_HERO_IMAGE_URL = null;

// 교회소개 본문("교회소개 / 준비중입니다..." 영역) 뒤에 깔리는 고정 배경 사진
// 스크롤해도 이 사진 자체는 움직이지 않고, 그 위로 텍스트만 스크롤됩니다
export const ABOUT_CONTENT_BG_IMAGE_URL = null;

// 교회소개 페이지 상단 패럴랙스 배경 (홈 배너와 동일한 방식, 이미지만 별도)
// 문구는 나중에 정해지면 여기 텍스트만 채우면 됩니다 (비워두면 사진+오버레이만 보임)
export const SUNDAY_WORSHIP_HERO_IMAGE_URL = null;
export const DAWN_WORSHIP_HERO_IMAGE_URL = null;
export const FRIDAY_WORSHIP_HERO_IMAGE_URL = null;

// 말씀 올릴 때 고르는 목회자 목록 (목록에 없는 분은 관리자 화면에서 "직접 입력")
export const SERMON_PREACHERS = ["이경신 담임목사"];
export const HOME_GALLERY_IMAGES = [];
export const WORSHIP_PAGE_BG_IMAGE_URL = null;

export const WORSHIP_GALLERY_IMAGES = [];
export const CHURCH_SCHOOL_SCHEDULE = [
  {
    group: "영유아부",
    parts: [{ part: "", time: "주일 오전 10시 45분", location: "4층 영유치부 예배실" }],
  },
  {
    group: "어린이부",
    parts: [{ part: "", time: "주일 오전 10시 30분", location: "3층 어린이부 예배실" }],
  },
];

export const CHURCH_SCHOOL_GALLERY_IMAGES = [];

export const HERO_LOGO_IMAGE_URL = null;

// 좌측 상단 헤더의 "하나교회" 워드마크 자리에 넣을 로고 이미지
// 관리자 페이지에서 업로드하지 않으면 지금처럼 텍스트("하나교회")가 그대로 보임
// HEADER_LOGO_WHITE_IMAGE_URL = 히어로 위 투명 상태 (맨 위, 스크롤 전) 로고 → 흰색 버전
// HEADER_LOGO_DARK_IMAGE_URL  = 흰 배경 상태 (스크롤 후 / 내부 페이지) 로고 → 원래 색(컬러) 버전
export const HEADER_LOGO_WHITE_IMAGE_URL = "/images/header-logo-white.png";
export const HEADER_LOGO_DARK_IMAGE_URL = "/images/header-logo-dark.png";
// 위 로고들의 원본인 관리자 업로드 이미지 id. 서버 이미지가 이 id면 내장본을 그대로 씀 (호주 서버를 거치지 않아 바로 뜸)
// 관리자에서 로고를 바꾸면 id가 달라져 서버 이미지로 자동 교체됨 (단, 내장본이 잠깐 먼저 보였다가 바뀜)
export const HEADER_LOGO_WHITE_SOURCE_ID = 46;
export const HEADER_LOGO_DARK_SOURCE_ID = 47;

// 하단 푸터의 "하나교회" 텍스트 자리에 넣을 로고 (전체 흰색 버전, 어두운 푸터 배경용)
export const FOOTER_LOGO_WHITE_IMAGE_URL = null;

// 홈 화면 "예배안내" 섹션에 들어가는 말씀 구절 (여기 텍스트만 바꾸면 됩니다)
export const WORSHIP_PREVIEW_VERSE = "말씀 가능";

// 홈 화면 "인스타그램 등 아이콘" 섹션과 "예배안내" 사이 풀블리드 배너
// (스크롤하면 배경은 고정된 채 문구가 아래에서 올라오는 효과)
export const HOME_BANNER_IMAGE_URL = null;
// 지금은 비워두고, 나중에 문구 넣고 싶을 때 이 두 줄만 채우면 됩니다.
export const HOME_BANNER_TITLE = "다 그리스도 예수 안에서 하나이니라";
export const HOME_BANNER_SUBTITLE = "갈라디아서 3:28";



// 홈 화면 "예배안내" 섹션 전용 사진 4장 (예배안내 페이지 사진과 별개, 여기 경로만 바꾸면 됩니다)
export const WORSHIP_PREVIEW_IMAGES = [];

// 상단 네비게이션 구조 (Header.jsx 드롭다운과 동일하게 유지해주세요)
// matchPrefixes: 이 그룹/항목에 속하는 것으로 인식할 추가 경로 (상세페이지 등)
export const NAV_GROUPS = [
  {
    label: "교회소개",
    items: [
      { label: "하나교회는", to: "/about" },
      { label: "예배안내", to: "/worship" },
      { label: "교회부서", to: "/ministry" },
      { label: "오시는 길", to: "/location" },
    ],
  },
  {
    label: "예배와 말씀",
    items: [
      { label: "주일예배", to: "/worship/sunday", matchPrefixes: ["/worship/sunday", "/sermon"] },
      { label: "새벽예배", to: "/worship/dawn" },
      { label: "금요심야예배", to: "/worship/friday" },
    ],
  },
  {
    label: "교회소식",
    items: [
      { label: "교회공지", to: "/notice" },
      { label: "교회주보", to: "/bulletin" },
      { label: "교회앨범", to: "/album" },
    ],
  },
  {
    label: "책마실 도서관",
    items: [
      { label: "책마실 도서관은", to: "/library" },
      { label: "독서모임", to: "/library/book-club" },
      { label: "신간 소개", to: "/library/new-books" },
    ],
  },
];
// 어떤 자리(groupKey)들이 있고, 각각 단일형인지 갤러리형인지 정의
// deletable: 단일형인데 비워둘 수도 있는 자리면 true (관리자에 삭제 버튼 표시)
// 나중에 새 이미지 자리가 필요하면, 여기에 한 줄만 추가하면 됩니다.
// section: 관리자 화면에서 드롭다운을 묶어 보여줄 때 쓰는 그룹명
// page: "미리보기" 버튼을 눌렀을 때 이동할 실제 페이지 경로
export const SITE_IMAGE_GROUPS = [
  // 홈 화면
  { key: "home_hero_image", label: "홈 배경 이미지", type: "single", deletable: true, section: "홈 화면", page: "/" },
  { key: "home_logo", label: "홈 로고", type: "single", section: "홈 화면", page: "/" },
  { key: "home_banner", label: "홈 패럴랙스 배너", type: "single", section: "홈 화면", page: "/" },
  { key: "home_banner_badge", label: "홈 배너 배지/로고 이미지", type: "single", deletable: true, section: "홈 화면", page: "/" },
  { key: "home_gallery", label: "홈 갤러리 사진", type: "gallery", section: "홈 화면", page: "/" },
  { key: "worship_preview", label: "홈 예배안내 미리보기 사진", type: "gallery", section: "홈 화면", page: "/" },

  // 교회소개
  { key: "about_hero", label: "교회소개 배너", type: "single", section: "교회소개", page: "/about" },
  { key: "about_content_bg", label: "교회소개 본문 고정 배경", type: "single", section: "교회소개", page: "/about" },
  { key: "ministry_hero", label: "교회부서 배너", type: "single", section: "교회소개", page: "/ministry" },

  // 예배안내
  { key: "worship_hero", label: "예배안내 배너", type: "single", section: "예배안내", page: "/worship" },
  { key: "worship_page_bg", label: "예배안내 배경사진", type: "single", section: "예배안내", page: "/worship" },
  { key: "worship_gallery", label: "예배안내 상세 사진들", type: "gallery", section: "예배안내", page: "/worship" },
  { key: "church_school_gallery", label: "교회학교 예배 사진들", type: "gallery", section: "예배안내", page: "/worship" },
  { key: "sunday_worship_hero", label: "주일예배 배너", type: "single", section: "예배안내", page: "/worship/sunday" },
  { key: "dawn_worship_hero", label: "새벽예배 배너", type: "single", section: "예배안내", page: "/worship/dawn" },
  { key: "friday_worship_hero", label: "금요심야예배 배너", type: "single", section: "예배안내", page: "/worship/friday" },

  // 교회소식 / 주보 / 앨범
  { key: "notice_hero", label: "교회공지 배너", type: "single", section: "교회소식", page: "/notice" },
  { key: "bulletin_hero", label: "교회주보 배너", type: "single", section: "교회주보", page: "/bulletin" },
  { key: "album_hero", label: "교회앨범 배너", type: "single", section: "교회앨범", page: "/album" },

  // 책마실 도서관 (세 페이지가 같은 배너를 씀)
  { key: "library_hero", label: "책마실 도서관 배너", type: "single", section: "책마실 도서관", page: "/library" },
  { key: "library_intro_main", label: "도서관 소개 - 맨 위 세로 사진 1장", type: "single", deletable: true, section: "책마실 도서관", page: "/library" },
  { key: "library_intro_gallery", label: "도서관 소개 - 본문 사진 4장 (올린 순서대로: 좌우 번갈아 3장 + 맨 아래 박스 1장)", type: "gallery", section: "책마실 도서관", page: "/library" },
  { key: "library_bookclub_photos", label: "독서모임 - 사진 2장 (올린 순서대로 소개 글 옆에 좌우 번갈아)", type: "gallery", section: "책마실 도서관", page: "/library/book-club" },

  // 오시는 길 / 온라인 헌금
  { key: "location_hero", label: "오시는길 배너", type: "single", section: "오시는 길", page: "/location" },
  { key: "location_sketch", label: "오시는길 약도", type: "single", deletable: true, section: "오시는 길", page: "/location" },
  { key: "offering_hero", label: "온라인 헌금 배너", type: "single", section: "온라인 헌금", page: "/offering" },

  // 헤더 / 푸터 (전체 페이지 공통, 거의 안 바꾸는 항목이라 맨 아래로 배치)
  { key: "header_logo_white", label: "헤더 로고 (흰색, 맨 위)", type: "single", section: "헤더/푸터 (전체 페이지 공통, 거의 안 바뀜)", page: "/" },
  { key: "header_logo_dark", label: "헤더 로고 (기본/컬러, 스크롤 시)", type: "single", section: "헤더/푸터 (전체 페이지 공통, 거의 안 바뀜)", page: "/" },
  { key: "footer_logo_white", label: "푸터 로고 (전체 흰색)", type: "single", section: "헤더/푸터 (전체 페이지 공통, 거의 안 바뀜)", page: "/" },
];