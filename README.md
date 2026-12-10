# hyeonsoo (spinEarth) 포트폴리오 웹사이트

외부 프레임워크나 UI 라이브러리 없이 **순수 HTML5, CSS3, JavaScript(ES6+)**만으로 제작한 반응형 개인 포트폴리오 웹사이트입니다.  
단순히 정적인 화면을 구성하는 것을 넘어, **"사용자 이벤트 → 상태 변경 → DOM 업데이트(렌더링)"** 흐름과 **GitHub REST API 비동기 상태 처리(로딩/성공/에러/빈 상태)**를 바닐라 JavaScript로 직접 구현했습니다.

- **배포 URL (GitHub Pages)**: https://spinearth.github.io/portfolio/
- **GitHub 저장소**: https://github.com/spinEarth/portfolio

---

## 주요 기능 및 구현 사항

### 1. 시맨틱 HTML & 접근성
- `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<figure>`, `<footer>` 등 의미에 맞는 시맨틱 태그로 문서 구조를 설계했습니다.
- 네비게이션 앵커 링크(`#hero`, `#about`, `#skills`, `#projects`, `#contact`)와 모든 폼 요소의 `<label for="...">`-`id` 매칭, 이미지 `alt` 속성, `aria-*` 속성을 적용했습니다.
- 인라인 `style="..."` 및 `onclick="..."` 속성을 사용하지 않고 관심사를 분리했습니다.

### 2. 모바일 퍼스트 반응형 CSS & 다크 모드
- **모바일 퍼스트**로 스타일을 작성하고 `768px`(태블릿), `1024px`(데스크톱) 브레이크포인트로 레이아웃을 확장했습니다.
- **Flexbox**: 상단 네비게이션 바(로고 좌측, 메뉴·버튼 우측) 및 카드 내부 메타 정보 정렬에 사용했습니다.
- **CSS Grid**: `repeat(auto-fit, minmax(280px, 1fr))`를 활용하여 Projects 섹션 카드가 화면 크기에 따라 유동적으로 배치되도록 구현했습니다.
- **테마 전환**: `:root` 및 `[data-theme="dark"]` CSS 변수를 정의하고, `localStorage` 저장 및 `prefers-color-scheme` 시스템 다크 모드 감지를 지원합니다.

### 3. 인터랙션 및 임계값 기준
| 기능 | 기준값 / 설정 | 설명 |
| --- | --- | --- |
| 네비게이션 스타일 변경 | `scrollY >= 60px` | 60px 이상 스크롤 시 헤더 배경/블러/그림자 적용 (`scrolled` 클래스) |
| 스크롤 탑 버튼 표시 | `scrollY >= 300px` | 300px 이상 스크롤 시 우측 하단 맨 위로 버튼 노출 (`visible` 클래스) |
| 스크롤 애니메이션 | `threshold: 0.2` | `IntersectionObserver`로 요소가 20% 이상 보일 때 `.reveal.visible` 전환 |
| 햄버거 메뉴 토글 | 모바일(`< 768px`) | `classList.toggle('active')`로 메뉴 열기/닫기 |
| Hero 타이핑 효과 | 보너스 기능 | 소개 문구를 한 글자씩 순환 타이핑 |

### 4. GitHub API 연동 & 상태 기반 렌더링
- `fetch` + `async/await` + `try/catch`로 `https://api.github.com/users/spinEarth/repos`를 호출합니다.
- **로딩 상태**: 스피너와 `"로딩 중..."` 안내 표시
- **성공 상태**: `map`, `filter`, `forEach`, 구조분해 할당, 템플릿 리터럴을 사용해 프로젝트 카드 렌더링 + **언어별 필터 버튼(보너스)** 제공
- **에러 상태**: 403 레이트 리밋 포함 오류 발생 시 `"프로젝트를 불러올 수 없습니다"` 메시지 및 `"다시 시도"` 버튼 표시
- **빈 상태**: 표시할 저장소가 없을 때 `"표시할 프로젝트가 없습니다"` 안내 표시

### 5. 문의 폼 유효성 검사 (UX)
- `#contact-form` 단일 `input` 이벤트 위임 리스너로 이름(2자 이상), 이메일 형식, 메시지(10자 이상)를 실시간 검증하여 필드 근처에 에러 메시지를 표시합니다.
- `submit` 시 `event.preventDefault()`로 기본 제출을 막고 전체 검증 통과 시 성공 메시지를 렌더링합니다.

### 6. 이벤트 위임(Event Delegation) 패턴 적용
개별 자식 요소마다 리스너를 반복 등록하지 않고 상위 컨테이너에 단일 `addEventListener`를 두고 `event.target.closest(...)`로 분기하여 메모리 사용과 동적 DOM 재바인딩 비용을 줄였습니다.
- **내부 앵커 스크롤 & 메뉴 닫기**: `document` 단일 `click` 리스너(`handleDocumentClick`)로 모든 `a[href^="#"]` 부드러운 스크롤과 모바일 메뉴 닫기 처리
- **프로젝트 언어 필터**: `#project-filters` 단일 `click` 리스너(`handleProjectFilterClick`)로 동적 생성되는 `.filter-btn` 클릭 처리
- **API 재시도 버튼**: `#projects-container` 단일 `click` 리스너(`handleProjectsContainerClick`)로 에러 상태에서 동적 생성되는 `#retry-projects-btn` 처리
- **폼 실시간 입력 검증**: `#contact-form` 단일 `input` 리스너(`handleFormInputDelegation`)로 각 입력 필드 검증 위임

---

## 사용 기술

- **HTML5**: 시맨틱 마크업
- **CSS3**: CSS Variables, Flexbox, Grid(`auto-fit`, `minmax`), Media Queries(Mobile-First), Keyframe Animations
- **JavaScript (ES6+)**: DOM API, `addEventListener`, `IntersectionObserver`, `Fetch API` (`async/await`), `localStorage`, `matchMedia`
- **Fonts & Icons**: Google Fonts (`Noto Sans KR`, `JetBrains Mono`), Font Awesome 6

---

## 프로젝트 구조

```text
.
├── index.html          # 메인 HTML 문서 (시맨틱 마크업)
├── css/
│   └── style.css       # 모바일 퍼스트 반응형 스타일 및 다크 모드 변수
├── js/
│   └── main.js         # 상태 관리, 인터랙션, 폼 검증, GitHub API 연동
├── images/
│   ├── profile.jpg             # GitHub 프로필 사진
│   ├── screenshot-desktop.png  # 데스크톱 라이트 모드 스크린샷
│   ├── screenshot-dark.png     # 데스크톱 다크 모드 스크린샷
│   └── screenshot-mobile.png   # 모바일 햄버거 메뉴 스크린샷
└── README.md
```

---

## 스크린샷

### 데스크톱 (라이트 모드)
![데스크톱 라이트 모드](images/screenshot-desktop.png)

### 데스크톱 (다크 모드)
![데스크톱 다크 모드](images/screenshot-dark.png)

### 모바일 (햄버거 메뉴)
![모바일 화면](images/screenshot-mobile.png)
