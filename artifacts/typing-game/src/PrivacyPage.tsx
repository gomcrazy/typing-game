import "./game.css";

type Props = { onBack: () => void };

export default function PrivacyPage({ onBack }: Props) {
  return (
    <div className="g-page">
      <div className="g-container g-info-page">
        <button className="g-btn-back" onClick={onBack}>← 돌아가기</button>

        <h1 className="g-info-title">🔒 개인정보 처리방침</h1>
        <p className="g-info-updated">최종 업데이트: 2025년 1월</p>

        <section className="g-info-section">
          <h2>1. 수집하는 정보</h2>
          <p>본 서비스(타자 연습 게임)는 외부 서버에 어떠한 개인정보도 전송하거나 저장하지 않습니다. 모든 데이터는 사용자 기기의 <strong>브라우저 로컬 스토리지(localStorage)</strong>에만 저장됩니다.</p>
          <div className="g-info-table">
            <div className="g-info-table-row g-info-table-header">
              <span>저장 항목</span>
              <span>저장 키</span>
              <span>내용</span>
            </div>
            <div className="g-info-table-row">
              <span>최고 점수</span>
              <span><code>typingHighScore</code></span>
              <span>숫자 (최고 점수)</span>
            </div>
            <div className="g-info-table-row">
              <span>순위보드</span>
              <span><code>typingLeaderboard</code></span>
              <span>닉네임, 점수, 날짜 (기기 내 저장)</span>
            </div>
            <div className="g-info-table-row">
              <span>타수 계산기 기록</span>
              <span><code>gomcrazy_korean_typing_records_v1</code></span>
              <span>세션 길이, 타수, 정확도, 등급, 기록 시각 (브라우저에 저장)</span>
            </div>
          </div>
        </section>

        <section className="g-info-section">
          <h2>2. 정보의 이용 목적</h2>
          <ul className="g-info-list">
            <li>게임 최고 점수 및 순위보드를 기기에 유지하기 위함</li>
            <li>타수 계산기 타임어택 기록은 이 기기에만 저장하며 서버로 전송하지 않습니다</li>
            <li>마케팅, 광고, 분석 등 다른 목적으로는 사용하지 않습니다</li>
          </ul>
        </section>

        <section className="g-info-section">
          <h2>3. 정보 보관 기간</h2>
          <p>저장된 데이터는 사용자가 직접 삭제하거나 브라우저 데이터를 초기화하기 전까지 기기에 유지됩니다. 게임 내 <strong>'순위 초기화'</strong> 버튼으로 순위보드를 직접 삭제할 수 있습니다.</p>
        </section>

        <section className="g-info-section">
          <h2>4. 제3자 제공</h2>
          <p>본 서비스는 수집된 정보를 어떠한 제3자에게도 제공, 판매, 공유하지 않습니다.</p>
        </section>

        <section className="g-info-section">
          <h2>5. 쿠키 및 추적</h2>
          <p>본 서비스는 쿠키(Cookie)를 사용하지 않으며, 사용자 행동을 추적하는 분석 도구를 사용하지 않습니다.</p>
        </section>

        <section className="g-info-section">
          <h2>6. 개인정보 삭제 방법</h2>
          <ul className="g-info-list">
            <li>게임 화면의 <strong>'순위 초기화'</strong> 버튼으로 순위보드 삭제</li>
            <li>브라우저 설정 → '사이트 데이터 지우기'로 모든 로컬 데이터 삭제</li>
          </ul>
        </section>

        <section className="g-info-section">
          <h2>7. 문의</h2>
          <p>개인정보 처리방침에 관한 문의사항은 게임 제작자에게 연락해 주세요.</p>
        </section>

        <button className="g-btn-back-bottom" onClick={onBack}>← 게임으로 돌아가기</button>
      </div>
    </div>
  );
}
