/**
 * hyeonsoo(spinEarth) 포트폴리오 메인 스크립트
 * 구조: 상수/상태(State) -> DOM 참조 -> 렌더링(Render) -> 이벤트/비동기 로직
 */

// ============================================================================
// 1. 설정 상수 & 애플리케이션 상태 (State)
// ============================================================================
const CONFIG = {
  githubUsername: 'spinEarth',
  navScrollThreshold: 60,
  scrollTopThreshold: 300,
  observerThreshold: 0.2,
  themeStorageKey: 'portfolio-theme',
  typingPhrases: [
    '순수 웹의 원리를 탐구하는 프론트엔드 학습자',
    '이벤트 → 상태 → 렌더링 흐름을 설계합니다',
    'Python · JS · Dart · C++로 문제를 해결합니다'
  ]
};

const state = {
  theme: 'light',
  isMenuOpen: false,
  projectsStatus: 'idle', // 'idle' | 'loading' | 'success' | 'error' | 'empty'
  projects: [],
  selectedLanguage: 'All',
  errorMessage: '',
  formTouched: {
    name: false,
    email: false,
    message: false
  }
};

// ============================================================================
// 2. DOM 요소 선택 (querySelector / querySelectorAll)
// ============================================================================
const siteHeader = document.querySelector('#site-header');
const navMenu = document.querySelector('#nav-menu');
const hamburgerBtn = document.querySelector('#hamburger-btn');
const themeToggleBtn = document.querySelector('#theme-toggle-btn');
const themeIcon = document.querySelector('#theme-icon');
const scrollTopBtn = document.querySelector('#scroll-top-btn');
const typingTextEl = document.querySelector('#typing-text');

const projectFiltersEl = document.querySelector('#project-filters');
const projectsContainerEl = document.querySelector('#projects-container');

const contactForm = document.querySelector('#contact-form');
const nameInput = document.querySelector('#contact-name');
const emailInput = document.querySelector('#contact-email');
const messageInput = document.querySelector('#contact-message');
const nameErrorEl = document.querySelector('#name-error');
const emailErrorEl = document.querySelector('#email-error');
const messageErrorEl = document.querySelector('#message-error');
const formStatusEl = document.querySelector('#form-status');

const revealElements = document.querySelectorAll('.reveal');

// ============================================================================
// 3. 유틸리티 함수
// ============================================================================
const escapeHtml = (value) => {
  if (typeof value !== 'string') return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };
  return value.replace(/[&<>"']/g, (char) => map[char]);
};

const formatDate = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}`;
};

// ============================================================================
// 4. 테마 상태 관리 (다크 모드 + 로컬스토리지 + 시스템 설정 감지)
// ============================================================================
const renderTheme = () => {
  const isDark = state.theme === 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);

  themeToggleBtn.setAttribute('aria-pressed', String(isDark));
  themeToggleBtn.setAttribute(
    'aria-label',
    isDark ? '라이트 모드로 전환' : '다크 모드로 전환'
  );

  themeIcon.classList.remove('fa-moon', 'fa-sun');
  themeIcon.classList.add(isDark ? 'fa-sun' : 'fa-moon');
};

const initTheme = () => {
  const savedTheme = localStorage.getItem(CONFIG.themeStorageKey);
  if (savedTheme === 'light' || savedTheme === 'dark') {
    state.theme = savedTheme;
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    state.theme = prefersDark ? 'dark' : 'light';
  }
  renderTheme();
};

const toggleTheme = () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(CONFIG.themeStorageKey, state.theme);
  renderTheme();
};

// ============================================================================
// 5. 네비게이션 / 햄버거 메뉴 / 스크롤 인터랙션
// ============================================================================
const renderMenuState = () => {
  navMenu.classList.toggle('active', state.isMenuOpen);
  hamburgerBtn.classList.toggle('active', state.isMenuOpen);
  hamburgerBtn.setAttribute('aria-expanded', String(state.isMenuOpen));
  hamburgerBtn.setAttribute('aria-label', state.isMenuOpen ? '메뉴 닫기' : '메뉴 열기');
};

const handleToggleMenu = () => {
  state.isMenuOpen = !state.isMenuOpen;
  renderMenuState();
};

const closeMenu = () => {
  if (!state.isMenuOpen) return;
  state.isMenuOpen = false;
  renderMenuState();
};

const handleScroll = () => {
  const scrollY = window.scrollY;
  siteHeader.classList.toggle('scrolled', scrollY >= CONFIG.navScrollThreshold);
  scrollTopBtn.classList.toggle('visible', scrollY >= CONFIG.scrollTopThreshold);
};

/**
 * 문서 레벨 이벤트 위임으로 내부 앵커(#...)의 부드러운 스크롤과 모바일 메뉴 닫기를 단일 리스너로 처리합니다.
 */
const handleDocumentClick = (event) => {
  const anchor = event.target.closest('a[href^="#"]');
  if (!anchor) return;

  const targetId = anchor.getAttribute('href');
  if (!targetId || targetId === '#') return;

  const targetSection = document.querySelector(targetId);
  if (!targetSection) return;

  event.preventDefault();
  targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

  if (anchor.classList.contains('nav-link')) {
    closeMenu();
  }
};

// ============================================================================
// 6. 스크롤 애니메이션 (Intersection Observer)
// ============================================================================
const setupScrollReveal = () => {
  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: CONFIG.observerThreshold }
  );

  revealElements.forEach((el) => observer.observe(el));
};

// ============================================================================
// 7. Hero 타이핑 효과 (보너스 기능)
// ============================================================================
const startTypingEffect = () => {
  if (!typingTextEl) return;

  const { typingPhrases } = CONFIG;
  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const tick = () => {
    const currentPhrase = typingPhrases[phraseIndex];

    if (isDeleting) {
      charIndex -= 1;
      typingTextEl.textContent = currentPhrase.slice(0, charIndex);
    } else {
      charIndex += 1;
      typingTextEl.textContent = currentPhrase.slice(0, charIndex);
    }

    let delay = isDeleting ? 35 : 65;

    if (!isDeleting && charIndex === currentPhrase.length) {
      isDeleting = true;
      delay = 1800;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % typingPhrases.length;
      delay = 400;
    }

    setTimeout(tick, delay);
  };

  tick();
};

// ============================================================================
// 8. GitHub API 연동 & 언어별 필터 상태/렌더링
// ============================================================================
const getUniqueLanguages = (projects) => {
  const languages = new Set(['All']);
  projects.forEach(({ language }) => {
    if (language) languages.add(language);
  });
  return Array.from(languages);
};

const renderProjectFilters = () => {
  if (state.projectsStatus !== 'success' || state.projects.length === 0) {
    projectFiltersEl.innerHTML = '';
    return;
  }

  const languages = getUniqueLanguages(state.projects);
  projectFiltersEl.innerHTML = languages
    .map((lang) => {
      const activeClass = state.selectedLanguage === lang ? 'active' : '';
      const escapedLang = escapeHtml(lang);
      const label = lang === 'All' ? '전체' : escapedLang;
      return `<button type="button" class="filter-btn ${activeClass}" data-lang="${escapedLang}">${label}</button>`;
    })
    .join('');
};

/**
 * 이벤트 위임: 상위 컨테이너(#project-filters)의 단일 리스너로 필터 버튼 클릭을 처리합니다.
 */
const handleProjectFilterClick = (event) => {
  const filterBtn = event.target.closest('.filter-btn');
  if (!filterBtn || !projectFiltersEl.contains(filterBtn)) return;

  state.selectedLanguage = filterBtn.dataset.lang || 'All';
  renderProjectFilters();
  renderProjects();
};

const createProjectCardHtml = (repo) => {
  const {
    name,
    description,
    language,
    stargazers_count: stars,
    forks_count: forks,
    html_url: htmlUrl,
    updated_at: updatedAt
  } = repo;

  const safeName = escapeHtml(name);
  const safeDesc = description
    ? escapeHtml(description)
    : '저장소 설명이 등록되어 있지 않습니다.';
  const safeLang = language ? escapeHtml(language) : 'ETC';
  const safeUrl = escapeHtml(htmlUrl);

  return `
    <article class="project-card">
      <div>
        <div class="project-card-header">
          <h3 class="project-title">${safeName}</h3>
          <span class="project-badge">${safeLang}</span>
        </div>
        <p class="project-description">${safeDesc}</p>
      </div>
      <div class="project-meta">
        <div class="project-stats">
          <span title="Stars">
            <i class="fa-regular fa-star" aria-hidden="true"></i>
            ${stars}
          </span>
          <span title="Forks">
            <i class="fa-solid fa-code-fork" aria-hidden="true"></i>
            ${forks}
          </span>
          <span title="최근 업데이트">${formatDate(updatedAt)}</span>
        </div>
        <a
          href="${safeUrl}"
          class="project-link"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="${safeName} GitHub 저장소 열기"
        >
          보기 <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
        </a>
      </div>
    </article>
  `;
};

const renderProjects = () => {
  if (state.projectsStatus === 'loading') {
    projectsContainerEl.innerHTML = `
      <div class="state-box" role="status">
        <div class="spinner" aria-hidden="true"></div>
        <p class="state-message">로딩 중...</p>
        <p class="state-detail">GitHub 저장소 정보를 불러오고 있습니다.</p>
      </div>
    `;
    return;
  }

  if (state.projectsStatus === 'error') {
    const safeErrorDetail = escapeHtml(state.errorMessage);
    projectsContainerEl.innerHTML = `
      <div class="state-box state-error" role="alert">
        <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
        <p class="state-message">프로젝트를 불러올 수 없습니다</p>
        <p class="state-detail">${safeErrorDetail}</p>
        <button type="button" class="btn btn-primary" id="retry-projects-btn">
          <i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
          다시 시도
        </button>
      </div>
    `;
    return;
  }

  const filteredProjects =
    state.selectedLanguage === 'All'
      ? state.projects
      : state.projects.filter(({ language }) => language === state.selectedLanguage);

  if (state.projectsStatus === 'empty' || filteredProjects.length === 0) {
    projectsContainerEl.innerHTML = `
      <div class="state-box">
        <i class="fa-regular fa-folder-open" aria-hidden="true"></i>
        <p class="state-message">표시할 프로젝트가 없습니다</p>
        <p class="state-detail">조건에 맞는 공개 저장소가 없습니다.</p>
      </div>
    `;
    return;
  }

  const cardsHtml = filteredProjects.map(createProjectCardHtml).join('');
  projectsContainerEl.innerHTML = `<div class="projects-grid">${cardsHtml}</div>`;
};

/**
 * 이벤트 위임: 동적으로 생성되는 재시도 버튼(#retry-projects-btn) 클릭을 컨테이너에서 처리합니다.
 */
const handleProjectsContainerClick = (event) => {
  const retryBtn = event.target.closest('#retry-projects-btn');
  if (!retryBtn || !projectsContainerEl.contains(retryBtn)) return;

  fetchProjects();
};

const fetchProjects = async () => {
  state.projectsStatus = 'loading';
  state.errorMessage = '';
  renderProjectFilters();
  renderProjects();

  const endpoint = `https://api.github.com/users/${CONFIG.githubUsername}/repos?sort=updated&per_page=100`;

  try {
    const response = await fetch(endpoint);

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('GitHub API 요청 제한(시간당 60회)에 도달했습니다. 잠시 후 다시 시도해 주세요.');
      }
      throw new Error(`HTTP 오류 (${response.status}): 데이터를 가져오지 못했습니다.`);
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      state.projects = [];
      state.projectsStatus = 'empty';
    } else {
      state.projects = data;
      state.selectedLanguage = 'All';
      state.projectsStatus = 'success';
    }
  } catch (error) {
    state.projects = [];
    state.projectsStatus = 'error';
    state.errorMessage = error.message || '네트워크 연결을 확인해 주세요.';
  }

  renderProjectFilters();
  renderProjects();
};

// ============================================================================
// 9. 문의 폼 유효성 검사 (이벤트 -> 상태 -> DOM 업데이트)
// ============================================================================
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateField = (fieldName, value) => {
  const trimmed = value.trim();

  if (fieldName === 'name') {
    if (!trimmed) return '이름을 입력해 주세요.';
    if (trimmed.length < 2) return '이름은 2자 이상 입력해 주세요.';
    return '';
  }

  if (fieldName === 'email') {
    if (!trimmed) return '이메일을 입력해 주세요.';
    if (!EMAIL_REGEX.test(trimmed)) return '올바른 이메일 형식(example@email.com)으로 입력해 주세요.';
    return '';
  }

  if (fieldName === 'message') {
    if (!trimmed) return '메시지를 입력해 주세요.';
    if (trimmed.length < 10) return '메시지는 10자 이상 입력해 주세요.';
    return '';
  }

  return '';
};

const renderFieldValidation = (inputEl, errorEl, errorText, showValidState) => {
  errorEl.textContent = errorText;
  errorEl.classList.toggle('visible', Boolean(errorText));
  inputEl.classList.toggle('is-invalid', Boolean(errorText));
  inputEl.classList.toggle('is-valid', showValidState && !errorText);
};

const handleFieldInput = (fieldName, inputEl, errorEl) => {
  state.formTouched[fieldName] = true;
  const errorText = validateField(fieldName, inputEl.value);
  renderFieldValidation(inputEl, errorEl, errorText, true);

  if (formStatusEl.classList.contains('success') || formStatusEl.classList.contains('error')) {
    formStatusEl.textContent = '';
    formStatusEl.classList.remove('success', 'error');
  }
};

const handleFormSubmit = (event) => {
  event.preventDefault();

  const fields = [
    { name: 'name', input: nameInput, errorEl: nameErrorEl },
    { name: 'email', input: emailInput, errorEl: emailErrorEl },
    { name: 'message', input: messageInput, errorEl: messageErrorEl }
  ];

  let hasError = false;

  fields.forEach(({ name, input, errorEl }) => {
    state.formTouched[name] = true;
    const errorText = validateField(name, input.value);
    renderFieldValidation(input, errorEl, errorText, true);
    if (errorText) hasError = true;
  });

  if (hasError) {
    formStatusEl.textContent = '입력 항목을 확인한 뒤 다시 제출해 주세요.';
    formStatusEl.classList.remove('success');
    formStatusEl.classList.add('error');
    return;
  }

  const senderName = nameInput.value.trim();
  formStatusEl.textContent = `${senderName}님, 문의가 성공적으로 접수되었습니다! 빠른 시일 내에 답변드리겠습니다.`;
  formStatusEl.classList.remove('error');
  formStatusEl.classList.add('success');

  contactForm.reset();
  fields.forEach(({ name, input, errorEl }) => {
    state.formTouched[name] = false;
    renderFieldValidation(input, errorEl, '', false);
  });
};

const FORM_FIELD_ERRORS = {
  name: nameErrorEl,
  email: emailErrorEl,
  message: messageErrorEl
};

const handleFormInputDelegation = (event) => {
  const inputEl = event.target.closest('.form-input');
  if (!inputEl || !contactForm.contains(inputEl)) return;

  const fieldName = inputEl.name;
  const errorEl = FORM_FIELD_ERRORS[fieldName];
  if (!errorEl) return;

  handleFieldInput(fieldName, inputEl, errorEl);
};

// ============================================================================
// 10. 초기화 및 이벤트 바인딩 (이벤트 위임 패턴 적용)
// ============================================================================
const bindEvents = () => {
  themeToggleBtn.addEventListener('click', toggleTheme);
  hamburgerBtn.addEventListener('click', handleToggleMenu);
  window.addEventListener('scroll', handleScroll, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 시스템 테마 변경 실시간 반영 (사용자가 직접 저장하지 않은 경우)
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    if (!localStorage.getItem(CONFIG.themeStorageKey)) {
      state.theme = event.matches ? 'dark' : 'light';
      renderTheme();
    }
  });

  // 이벤트 위임(Event Delegation): 상위 컨테이너에 단일 리스너 등록
  document.addEventListener('click', handleDocumentClick);
  projectFiltersEl.addEventListener('click', handleProjectFilterClick);
  projectsContainerEl.addEventListener('click', handleProjectsContainerClick);
  contactForm.addEventListener('input', handleFormInputDelegation);
  contactForm.addEventListener('submit', handleFormSubmit);
};

const initApp = () => {
  initTheme();
  bindEvents();
  setupScrollReveal();
  handleScroll();
  startTypingEffect();
  fetchProjects();
};

initApp();
