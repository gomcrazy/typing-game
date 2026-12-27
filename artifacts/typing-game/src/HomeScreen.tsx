import AdBanner from "./components/AdBanner";
import "./home.css";

type Props = {
  onTyping: () => void;
  onMemory: () => void;
  onReaction: () => void;
  onGuide: () => void;
  onPrivacy: () => void;
  onUpdateLog: () => void;
};

export default function HomeScreen({ onTyping, onMemory, onReaction, onGuide, onPrivacy, onUpdateLog }: Props) {
  return (
    <div className="home-page">
      <AdBanner position="top" />

      <div className="home-content">
        <header className="home-header">
          <h1 className="home-title">🎮 게임 선택</h1>
          <p className="home-subtitle">플레이할 게임을 선택하세요!</p>
        </header>

        <div className="home-cards">
          <button className="home-card home-card-typing" onClick={onTyping}>
            <span className="home-card-icon">⌨️</span>
            <div className="home-card-body">
              <h2 className="home-card-title">타자 연습</h2>
              <p className="home-card-desc">60초 안에 얼마나 많은 단어를 입력할 수 있을까요? WPM·정확도·순위보드까지!</p>
            </div>
            <span className="home-card-arrow">→</span>
          </button>

          <button className="home-card home-card-memory" onClick={onMemory}>
            <span className="home-card-icon">🧠</span>
            <div className="home-card-body">
              <h2 className="home-card-title">기억력 카드</h2>
              <p className="home-card-desc">카드 위치를 기억하고 짝을 맞춰보세요. 더 적은 시도로 완성할수록 높은 순위!</p>
            </div>
            <span className="home-card-arrow">→</span>
          </button>

          <button className="home-card home-card-reaction" onClick={onReaction} data-testid="button-open-reaction">
            <span className="home-card-icon" aria-hidden="true">◉</span>
            <div className="home-card-body">
              <h2 className="home-card-title">반응속도 테스트</h2>
              <p className="home-card-desc">초록 신호가 켜지는 순간을 잡아보세요. 5회 평균 반응속도와 내 기록을 확인할 수 있어요.</p>
            </div>
            <span className="home-card-arrow" aria-hidden="true">→</span>
          </button>

          <a
            className="home-card home-card-calculator"
            href="/typing-calculator"
            data-testid="link-open-calculator"
          >
            <span className="home-card-icon home-card-calculator-icon" aria-hidden="true">가</span>
            <div className="home-card-body">
              <h2 className="home-card-title">타수·글자수 계산기</h2>
              <p className="home-card-desc">실시간 글자수 통계와 30초·60초 한글 타임어택을 즐겨보세요.</p>
            </div>
            <span className="home-card-arrow" aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      <AdBanner position="bottom" />

      <footer className="home-footer">
        <div className="home-footer-links">
          <button className="home-footer-link" onClick={onGuide}>📖 게임 설명</button>
          <span>·</span>
          <button className="home-footer-link" onClick={onUpdateLog}>📝 업데이트 로그</button>
          <span>·</span>
          <button className="home-footer-link" onClick={onPrivacy}>🔒 개인정보 처리방침</button>
        </div>
        <div className="home-footer-info">
          <p>© 2026 gomcrazy. All rights reserved.</p>
          <p>운영자: gomcrazy &nbsp;|&nbsp; 이메일: gomcrazy@kakao.com</p>
          <p>본 사이트는 타자 연습 및 속도 측정 서비스를 제공합니다.</p>
        </div>
      </footer>
    </div>
  );
}
