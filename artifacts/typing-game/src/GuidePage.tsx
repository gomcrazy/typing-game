import "./game.css";

type Props = { onBack: () => void };

export default function GuidePage({ onBack }: Props) {
  return (
    <div className="g-page">
      <div className="g-container g-info-page">
        <button className="g-btn-back" onClick={onBack}>← 돌아가기</button>

        <h1 className="g-info-title">📖 게임 설명</h1>

        <section className="g-info-section">
          <h2>🎮 게임 방법</h2>
          <ol className="g-info-list g-info-ordered">
            <li>난이도를 선택하고 <strong>게임 시작</strong> 버튼을 누르세요.</li>
            <li>화면에 표시되는 단어를 입력창에 정확히 입력하세요.</li>
            <li><strong>Enter</strong> 또는 <strong>Space</strong>를 누르면 정답 여부를 확인합니다.</li>
            <li>60초 동안 최대한 많은 단어를 맞추세요!</li>
            <li>게임 종료 후 닉네임을 입력하면 순위보드에 기록됩니다.</li>
          </ol>
        </section>

        <section className="g-info-section">
          <h2>⚡ 난이도 안내</h2>
          <div className="g-info-diff-cards">
            <div className="g-info-diff-card g-info-easy">
              <span className="g-info-diff-badge">쉬움</span>
              <p>영어 3~4자, 한글 2~3자의 짧은 단어</p>
              <p className="g-info-example">예: cat, dog, 해, 달</p>
            </div>
            <div className="g-info-diff-card g-info-normal">
              <span className="g-info-diff-badge">보통</span>
              <p>영어 5~7자, 한글 4~6자 단어</p>
              <p className="g-info-example">예: apple, cloud, 컴퓨터, 자동차</p>
            </div>
            <div className="g-info-diff-card g-info-hard">
              <span className="g-info-diff-badge">어려움 ⚡</span>
              <p>영어 8~12자, 한글 6~9자 긴 단어</p>
              <p className="g-info-example">예: algorithm, beautiful, 인공지능, 머신러닝</p>
            </div>
          </div>
        </section>

        <section className="g-info-section">
          <h2>🏆 점수 시스템</h2>
          <ul className="g-info-list">
            <li>단어를 정확히 입력할 때마다 <strong>+1점</strong></li>
            <li>틀린 단어는 점수가 오르지 않습니다</li>
            <li>최고 기록은 기기에 자동 저장됩니다</li>
            <li>상위 10개의 순위가 순위보드에 표시됩니다</li>
          </ul>
        </section>

        <section className="g-info-section">
          <h2>📊 상세 통계</h2>
          <ul className="g-info-list">
            <li><strong>정확도</strong> — 전체 시도 대비 정답 비율</li>
            <li><strong>WPM</strong> — 분당 정답 단어 수</li>
            <li><strong>CPM</strong> — 분당 입력 타수</li>
            <li><strong>커스텀 단어</strong> — .txt 파일로 나만의 단어 목록 업로드</li>
          </ul>
        </section>

        <section className="g-info-section">
          <h2>💡 팁</h2>
          <ul className="g-info-list">
            <li>입력창 테두리가 <span style={{ color: "var(--g-success)", fontWeight: 700 }}>초록색</span>이면 현재까지 올바르게 입력 중입니다</li>
            <li>테두리가 <span style={{ color: "var(--g-error)", fontWeight: 700 }}>빨간색</span>이면 단어가 맞지 않습니다. 다시 확인하세요</li>
            <li>남은 시간이 5초 이하가 되면 타이머가 빨간색으로 깜빡입니다</li>
            <li>한글 단어도 포함되어 있으니 한/영 전환에 유의하세요</li>
          </ul>
        </section>

        <section className="g-info-section g-info-about">
          <h2>🎯 Type Speed Master란?</h2>
          <p>Type Speed Master는 사용자의 타자 속도와 정확도를 쉽고 재미있게 측정할 수 있는 웹 기반 타자 연습 게임입니다. 별도의 설치 없이 웹 브라우저만 있으면 누구나 바로 플레이할 수 있으며, 초보자부터 숙련자까지 다양한 수준의 사용자가 자신의 타자 실력을 확인하고 향상시키는 데 도움을 줍니다.</p>
          <p>이 게임은 제한된 시간 동안 제시되는 단어를 가능한 빠르고 정확하게 입력하는 방식으로 진행됩니다. 플레이어는 입력한 단어 수(WPM), 정확도(Accuracy), 분당 타수(CPM) 등 다양한 지표를 통해 자신의 실력을 객관적으로 확인할 수 있습니다. 또한 게임이 끝난 후에는 결과 화면을 통해 자신의 기록을 한눈에 확인할 수 있어 반복적인 연습과 실력 향상에 매우 효과적입니다.</p>
          <p>Type Speed Master는 모바일과 PC 환경 모두에 최적화되어 있어 언제 어디서든 편하게 이용할 수 있습니다. 짧은 시간 동안 집중해서 즐길 수 있는 구조이기 때문에, 학생·직장인·개발자·작가 등 타자 실력이 중요한 모든 사용자에게 유용한 도구가 됩니다.</p>
          <p>앞으로도 지속적인 업데이트를 통해 다양한 단어 세트, 난이도 조절 기능, 랭킹 시스템 등 더 많은 기능을 추가할 예정입니다. Type Speed Master를 통해 자신의 타자 실력을 꾸준히 향상시켜 보세요.</p>
        </section>

        <button className="g-btn-start" style={{ marginTop: 8 }} onClick={onBack}>
          게임 시작하러 가기
        </button>
      </div>
    </div>
  );
}
