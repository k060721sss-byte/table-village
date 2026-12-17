# 탁자위의 마을 — 작업 현황 (2026-12-17 기준)

새 세션은 이 파일부터 읽고 이어서 작업한다.

## 한 줄 요약
「5분만」 사이트(5bunman.kr, 쓸데없는 미니게임 모음)에 넣을 **신 놀이 게임**.
탁자 위 작은 세상을 내려다보는 신이 되어 5분 동안 마을을 지켜보고 권능(손·비·씨앗·축복·양·사람·번개·늑대·운석)을 쓴다.
**2D판은 완성.** **3D판(3D 배경 + 2D 인물)은 시제품.** 앞으로 어느 쪽을 본편으로 할지는 아직 안 정했다.

## 사용자 방침 (꼭 지킬 것)
- 답은 **한국어로, 짧게**. 설명은 요청할 때만.
- **사이트 허브(메인 사이트 저장소의 games.js 등)에는 등록하지 않는다.** 이 저장소에만 올린다.
  메인 사이트 저장소는 건드리지 말 것.
- 이 저장소는 **main에 바로 push, PR 없음** (사용자가 그렇게 지시함).
- 사용자는 작업 품질을 보고 계속 쓸지 판단 중 → 대충 하지 말 것.

## 파일
| 경로 | 내용 |
|---|---|
| `index.html` | **2D판** 전체 (단일 파일, 캔버스 2D, 외부 라이브러리 없음) |
| `preview.jpg` | 2D판 스크린샷 (1500×650) |
| `README.md` | 2D판 소개 (3D판 내용은 아직 없음) |
| `3d/index.html` | **3D판** 화면 구성 + 로더 (three.js 먼저 불러온 뒤 js/ 파일을 순서대로 붙임) |
| `3d/style.css` | 3D판 스타일 |
| `3d/js/*.js` | 3D판 코드 10개 (아래) |

### 3D판 js 구조 (불러오는 순서대로)
| 파일 | 내용 |
|---|---|
| `core.js` | 공용 도구(`$`, `rand`, `clamp`…), 상수(TS=16, DAY=45, GAME_LEN=300), 이름·권능·발견 데이터, 효과음 |
| `world.js` | 세상 생성 `genWorld()`, 지형 텍스처 `renderTerrain()` |
| `camera.js` | 3D 카메라 상태 `C3`, `init3D()`, `layout()`, `toWorld(sx,sy,h)`, `toScreen(x,y,h)`, 지형 높이 `groundH()`, `baseY(e)` |
| `ui.js` | HUD, 로그, 토스트, 시간/밤, 파티클 `part()`, 말풍선 `say()` |
| `life.js` | 불 번짐, 이동, 던지기/낙하, 죽음, 사람/동물 AI, 건물·식물, 마을 계획 |
| `powers.js` | 권능 `doPower()`, 번개, 운석, 비, 매 프레임 `update(dt)` |
| `sprites.js` | 2D 인물/동물 그림 `drawPerson`/`drawAnimal` (SPRITE 플래그로 스프라이트용 캔버스에 그림) |
| `render3d.js` | 3D 장면 `build3D()`, 매 프레임 동기화 `render3D(dt)`, 2D 오버레이 `drawUI()` |
| `input.js` | 마우스/터치, 집기·던지기, 카메라 조작(휠 확대, 오른쪽 드래그 이동, 가운데·Shift+오른쪽/Q·E/⟲⟳ 회전, 두 손가락) |
| `main.js` | 시작·끝(칭호·연대기·인터뷰), 루프 `frame()`, 부팅, 디버그용 `window.__tv` |

- 모듈이 아니라 **일반 스크립트끼리 전역을 공유**한다. 새 파일을 만들면 `3d/index.html`의 `FILES` 목록에 추가할 것.
- three.js r160을 `cdn.jsdelivr.net`에서 불러온다.
- 좌표: 게임 월드 (x, y) = three.js (x, z). 높이는 three.js y. 엔티티 `z`는 땅 위 높이.
- 시뮬레이션은 2D판과 같은 코드다. 3D판만의 훅: `W.hDirty`(지형 높이 다시 계산), `onTerrainRedraw()`, 번개 `{x,y,h}`, 운석 `m.z`.

## 미리보기 (클로드 아티팩트, 사용자만 볼 수 있음)
- 2D판: https://claude.ai/artifact/A4ojCmJMoCYJNmj2LLm7LE
- 3D판: https://claude.ai/artifact/FhHhdamzzwCMXUYAC29R7m (파일 나눈 버전)

## 테스트 방법
- Playwright(설치돼 있음)로 `file://` 경로를 연다.
- 컨테이너 네트워크에서 `cdn.jsdelivr.net`이 막혀 있으면 `page.route`로 three.module.js를 로컬 파일로 대신 보낸다
  (`npm pack three@0.160.0`으로 받으면 됨).
- 크로미움 실행 인자: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
  소프트웨어 렌더라 **약 1fps** → 던지기 속도·프레임레이트는 여기서 판단 불가.
- 빨리 감기: `__tv.update(1/60)`을 반복 호출. 권능 시험: `__tv.doPower('meteor', {x, y})`, `__tv.lightning(x, y)`.

## 남은 일 / 알려진 문제
1. **실기기 확인 필요**: 3D판 던지기, 휴대폰 프레임레이트.
2. **three.js를 저장소에 직접 넣기** (CDN이 막히면 3D판이 안 켜짐). 사용자에게 제안만 했고 아직 안 함.
3. 2D/3D 중 본편 결정 → 정해지면 README 갱신, 필요하면 2D판도 파일 분리.
4. 3D판 자잘한 것:
   - 운석이 커피잔 옆면을 통과함 (잔 안에 떨어지는 판정만 있음).
   - 하트 파티클이 그냥 점으로 보임.
   - 구름 그림자(`W.shadows`)는 3D에서 안 그림.
   - `core.js`의 `lc`/`lx`(2D판 조명 캔버스)는 안 씀.
   - 인물 스프라이트를 매 프레임 다시 그려 텍스처를 올림. 사람이 많아지면 느려질 수 있음.
5. 사이트 등록은 하지 않기로 함. 나중에 등록하게 되면 메인 사이트 README 규칙을 따를 것
   (games.js에 추가, 썸네일은 스크린샷이 아니라 직접 그린 1500×650 배너).
