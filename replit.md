# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Artifacts

### typing-game (artifacts/typing-game)
- **Path**: `/`
- **Kind**: react-vite web app
- **Description**: 웹 기반 타자 연습 + 기억력 카드 게임 선택 화면
- **Main files**:
  - `src/App.tsx` — 게임 전체 라우팅 및 로직 (React)
  - `src/HomeScreen.tsx` — 게임 선택 홈 화면
  - `src/MemoryGamePage.tsx` — 기억력 카드 게임 (난이도 3단계, 프리뷰, 순위보드)
  - `src/components/AdBanner.tsx` — 카카오 애드핏 광고 배너 (top/bottom)
  - `src/game.css`, `src/memory.css`, `src/home.css` — 각 페이지 스타일
- **Features**:
  - 홈 화면: 타자 연습 / 기억력 카드 게임 선택
  - 타자 연습: 60초 제한, WPM/CPM/정확도, 공유 순위보드
  - 기억력 카드: 난이도 3단계, 3초 프리뷰, moves/time 순위보드
  - 카카오 애드핏 광고 배너 (top: DAN-9paF98GAibj5VK7Z / bottom: DAN-bW6ZFbcTrWYXcZuz)
  - 사용자 단어 제안 + 관리자 검토 시스템
  - 모바일/PC 자동 감지 반응형

### api-server (artifacts/api-server)
- **Path**: `/api`, `/game`
- **Kind**: API server (Express)
- **Description**: REST API 서버 + 타자 게임 정적 파일 서빙 (순수 HTML/CSS/JS 버전)
- **Main files**:
  - `src/app.ts` — Express 앱 설정 (정적 파일 서빙 포함)
  - `public/index.html` — 순수 HTML 타자 게임
  - `public/style.css` — 순수 CSS 스타일
  - `public/script.js` — 순수 JS 게임 로직

## Stripe 연동 방법

1. Stripe 대시보드에서 Payment Link 생성
2. `artifacts/typing-game/src/App.tsx`의 `STRIPE_PAYMENT_LINK` 변수를 실제 URL로 교체
3. 결제 성공 후 `?payment=success` 파라미터로 리다이렉트되면 자동으로 프리미엄 활성화

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
