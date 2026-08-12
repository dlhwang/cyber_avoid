# 🎮 CYBER AVOID // 네온 장애물 피하기 웹 게임

> **React 18 + Vite + HTML5 Canvas + Web Audio API** 기반의 사이버펑크 아케이드 네온 장애물 피하기 웹 애플리케이션입니다.  
> 100% 치트 없는 **순수 시공간 레이 탐색 자율주행 알고리즘(Pure Spatiotemporal AI)**을 탑재하고 있습니다.

---

## 🌟 주요 특징 (Key Features)

### 1. ⚡ 60FPS Canvas 엔진 & 파티클 시각 효과
- **Neon Aesthetic**: Glowing 렌더링, 플레이어 이동 잔상(Trail), 충돌 및 아이템 파손 파티클 폭발 연출
- **Camera Shake**: 충돌 및 폭탄 사용 시 인게임 카메라 진동 연출
- **Synthwave Background Grid**: 감성적인 무한 스크롤 네온 그리드 배경

### 2. 💣 다양한 장애물 & 파워업 아이템
- **장애물 (Obstacles)**:
  - 🟥 **Standard Block**: 기본 수직 낙하 블록
  - 🟪 **Zig-zag Star**: 좌우 벽을 튕기며 낙하하는 블록
  - 🟧 **Seeker Sphere**: 플레이어 X 위치를 실시간 추적하는 유도 구체
  - ⚡ **Laser Beam**: 가로 경고선 표시 후 화면 전체를 강타하는 레이저 빔
- **아이템 (Power-Ups)**:
  - 🛡️ **Shield**: 1회 충돌을 완벽히 방어하는 보호막
  - ⏳ **Slow-Mo**: 5초간 모든 장애물 속도 50% 감속
  - 💣 **Bomb**: 화면 상의 모든 장애물 즉시 파괴 및 점수 획득
  - ⚡ **2X Multiplier**: 6초간 점수 획득량 2배 적용

### 3. 🎵 Web Audio API 레트로 8-Bit 사운드 엔진
- 외부 에셋 파일 다운로드 없이 브라우저 표준 Web Audio API 신디사이저로 생성되는 레트로 효과음 (이동, 아이템 획득, 폭발, 레이저 경고, 콤보음 및 음소거 버튼)

### 4. 🧠 프로게이머급 순수 수학 자율주행 AI (Pure Spatiotemporal AI)
- **100% Honest**: 인위적 속도 증가, 자동 치트 폭탄/보호막 등 치트 요소 0% (인간과 완전히 동일한 기체 속도 및 조건)
- **50-Frame Extended Horizon**: 50프레임(0.83초 미래) 초장기 예측 탐색
- **2-Step S-Curve Tree Search**: 1~20프레임 회피 후 21~50프레임 꺾어서 빠져나가는 65개 브랜칭 경로 계산
- **Continuous Survival Horizon Scoring**: 50프레임 간 100% 안전 경로가 없는 포위 상황에서도 최장 생존 시간을 갖는 경로를 선별하여 얼어붙음 버그(-Infinity Freeze) 100% 완벽 해결
- **Step-by-Step Wall Clamping**: 매 프레임 실제 가장자리 벽 클램핑 물리를 동기화하여 벽 헛발질 완전 차단
- **Tactical Center Drift**: 여유 상황 시 중앙 전술 요충지($X=190, Y=360$)로 자동 복귀하는 프로게이머 맵 스탠딩

### 5. ⚙️ 맞춤 설정 & 최고 기록 연출
- **4단계 난이도**: Easy / Normal / Hard / Insane
- **4종 네온 기체 스킨**: Cyber Cyan, Neon Pink, Electric Gold, Matrix Emerald
- **LocalStorage 연동**: 최고 점수 자동 기록 및 최고 점수 갱신 시 Confetti 폭죽 연출

---

## 🛠️ 기술 스택 (Tech Stack)

| 구분 | 기술 |
| :--- | :--- |
| **Frontend Framework** | React 18, Vite |
| **Graphics & Rendering** | HTML5 Canvas API, 2D Context |
| **Audio Engine** | Web Audio API (Synthesizer) |
| **Icons & FX** | Lucide React, Canvas-Confetti |
| **Styling** | Vanilla CSS (Cyberpunk Glassmorphism Design System) |

---

## 🚀 시작하기 (Getting Started)

### 1. 의존성 패키지 설치
```bash
npm install
```

### 2. 개발 서버 실행
```bash
npm run dev
```
기본 접속 주소: `http://localhost:3000`

### 3. 프로덕션 빌드
```bash
npm run build
```

---

## 📂 프로젝트 구조 (Directory Structure)

```
d:/workspace/wiser/
├── index.html                  # 메인 HTML 및 폰트/메타 태그
├── package.json                # 프로젝트 의존성 설정
├── vite.config.js              # Vite 개발 서버 및 빌드 설정
├── .gitignore                  # Git 추적 제외 설정
├── README.md                   # 프로젝트 문서
└── src/
    ├── main.jsx                # React 엔트리포인트
    ├── App.jsx                 # 메인 게임 상태 & UI 컴포넌트
    ├── index.css               # 사이버펑크 네온 디자인 시스템 CSS
    ├── utils/
    │   └── audio.js            # Web Audio API 레트로 사운드 엔진
    └── components/
        ├── AvoidGame.jsx       # 60FPS Canvas 루프, Physics & Pure AI 알고리즘
        ├── HUD.jsx             # 실시간 점수, 콤보, 아이템 & 컨트롤러 HUD
        ├── GameOverModal.jsx   # 게임오버 리캡 모달 & 최고기록 연출
        └── SkinSelector.jsx   # 난이도 및 네온 기체 스킨 선택 패널
```

---

## 📜 라이선스 (License)

MIT License. Free to use and modify!
