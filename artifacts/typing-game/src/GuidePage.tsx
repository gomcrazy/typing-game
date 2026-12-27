import "./game.css";

type Props = { onBack: () => void };

export default function GuidePage({ onBack }: Props) {
  return (
    <div className="g-page">
      <div className="g-container g-info-page">
        <button className="g-btn-back" onClick={onBack}>← 돌아가기</button>

        <h1 className="g-info-title">📖 게임 설명</h1>

        <section className="g-info-section">
          <h2>🎮 네 가지 메뉴</h2>
          <p>홈 화면에서 원하는 게임이나 계산기를 골라 바로 시작할 수 있어요. 모든 메뉴는 PC와 모바일 브라우저에서 이용할 수 있습니다.</p>
        </section>

        <section className="g-info-section">
          <h2>⌨️ 타자 연습</h2>
          <ol className="g-info-list g-info-ordered">
            <li><span className="g-info-item-copy"><strong>쉬움·보통·어려움</strong> 중 난이도를 고르고 게임을 시작하세요.</span></li>
            <li><span className="g-info-item-copy">제시 단어를 입력한 뒤 <strong>Enter</strong> 또는 <strong>Space</strong>를 누르세요. 틀리면 같은 단어를 다시 입력하면 됩니다.</span></li>
            <li><span className="g-info-item-copy">60초 동안 단어를 입력하고 점수를 모으세요. 결과에서 타수(WPM·CPM)와 정확도를 확인할 수 있습니다.</span></li>
            <li><span className="g-info-item-copy">게임이 끝난 뒤 닉네임을 등록하면 순위표에 기록을 남길 수 있어요.</span></li>
          </ol>
        </section>

        <section className="g-info-section">
          <h2>🧠 기억력 카드</h2>
          <ol className="g-info-list g-info-ordered">
            <li><span className="g-info-item-copy">난이도를 선택하고 시작하세요. 카드 위치를 <strong>3초</strong> 동안 보여드립니다.</span></li>
            <li><span className="g-info-item-copy">카드를 눌러 같은 그림끼리 짝을 맞추세요.</span></li>
            <li><span className="g-info-item-copy">모든 짝을 맞추면 걸린 시간과 시도 횟수를 확인할 수 있습니다. 닉네임을 등록해 순위표에 기록할 수도 있어요.</span></li>
          </ol>
        </section>

        <section className="g-info-section">
          <h2>⚡ 반응속도 테스트</h2>
          <ol className="g-info-list g-info-ordered">
            <li><span className="g-info-item-copy">플레이 영역을 누르거나 <strong>Space</strong>를 눌러 시작하세요.</span></li>
            <li><span className="g-info-item-copy">초록 신호가 켜질 때까지 기다렸다가 최대한 빠르게 누르세요. 신호 전에 누르면 해당 차례를 다시 시도해야 합니다.</span></li>
            <li><span className="g-info-item-copy">총 5회 측정한 평균 반응 시간과 등급을 확인하세요. 최근 기록은 이 브라우저에 저장됩니다.</span></li>
          </ol>
        </section>

        <section className="g-info-section">
          <h2>가 한글 타수·글자수 계산기</h2>
          <ol className="g-info-list g-info-ordered">
            <li><span className="g-info-item-copy"><strong>글자 수 계산</strong>에서 글을 입력하면 공백 포함·제외 글자수, 단어수, 줄수, UTF-8 바이트와 실시간 CPM이 표시됩니다.</span></li>
            <li><span className="g-info-item-copy"><strong>타자 속도 측정</strong>을 선택하고 30초 또는 60초를 골라 문장을 따라 입력하세요.</span></li>
            <li><span className="g-info-item-copy">완료 후 최고·평균 CPM, 정확도, 등급을 확인할 수 있습니다. 최근 기록과 세션별 최고 기록은 브라우저에 저장됩니다.</span></li>
          </ol>
          <p>바로 열기: <a className="g-info-link" href="/typing-calculator">한글 타수·글자수 계산기</a></p>
        </section>

        <button className="g-btn-start" style={{ marginTop: 8 }} onClick={onBack}>
          게임 시작하러 가기
        </button>
      </div>
    </div>
  );
}
