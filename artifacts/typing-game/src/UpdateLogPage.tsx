import "./game.css";

type Props = { onBack: () => void };

const LOGS = [
  {
    date: "2026.12.27",
    title: "네 가지 게임 메뉴와 검색엔진 정보를 업데이트했습니다",
    items: [
      "타자 연습에 난이도 선택, 실시간 타수·정확도, 순위표 기능을 제공합니다.",
      "기억력 카드 테스트와 5회 평균·로컬 기록을 확인하는 반응속도 테스트를 추가했습니다.",
      "한글 타수·글자수 계산기(/typing-calculator)에 실시간 통계와 30초·60초 타임어택, 결과 등급 및 로컬 기록 저장을 추가했습니다.",
      "Google 사이트 인증 파일과 Naver 인증 메타 태그를 적용했습니다.",
      "robots.txt와 sitemap.xml을 반영하고 홈(/) 및 계산기(/typing-calculator) 경로를 sitemap에 등록했습니다.",
    ],
  },
  {
    date: "2026.01.10",
    title: "모바일 UI 개선",
    items: [
      "작은 화면에서도 타자 영역이 더 잘 보이도록 레이아웃 조정",
      "버튼 크기 및 간격 최적화",
    ],
  },
  {
    date: "2026.01.07",
    title: "게임 결과 화면 개선",
    items: [
      "WPM, 정확도, 오타 수를 더 보기 쉽게 재배치",
      "결과 공유 기능 준비 작업 시작",
    ],
  },
  {
    date: "2026.01.05",
    title: "게임 설명 페이지 추가",
    items: [
      "AdFit 심사를 위한 서비스 소개 페이지 작성",
      "게임 사용 방법 및 특징 정리",
    ],
  },
  {
    date: "2026.01.03",
    title: "타자 입력 정확도 계산 개선",
    items: [
      "공백 처리 오류 수정",
      "특정 단어에서 정확도 계산이 잘못되던 문제 해결",
    ],
  },
  {
    date: "2026.01.01",
    title: "Type Speed Master 첫 출시 🎉",
    items: [
      "기본 타자 연습 기능 구현",
      "제한 시간 모드 추가",
      "PC/모바일 자동 반응형 UI 적용",
    ],
  },
];

export default function UpdateLogPage({ onBack }: Props) {
  return (
    <div className="g-page">
      <div className="g-container g-info-page">
        <button className="g-btn-back" onClick={onBack}>← 돌아가기</button>

        <h1 className="g-info-title">📝 업데이트 로그</h1>
        <p style={{ color: "var(--g-text-muted)", fontSize: "0.9rem", marginBottom: 4 }}>Update Log</p>

        <div className="g-update-log-list">
          {LOGS.map((log, i) => (
            <div key={i} className="g-update-log-item">
              <div className="g-update-log-header">
                <span className="g-update-log-date">📅 {log.date}</span>
                <span className="g-update-log-title">{log.title}</span>
              </div>
              <ul className="g-info-list g-update-log-items">
                {log.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <button className="g-btn-start" style={{ marginTop: 8 }} onClick={onBack}>
          게임 시작하러 가기
        </button>
      </div>
    </div>
  );
}
