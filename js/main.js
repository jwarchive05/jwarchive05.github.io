// 메인 페이지: 릴(또는 대표작), 필터, 그리드/목록/색 보기, 호버 미리보기
import { loadExtras, loadWorks } from './data.js';
import { createElement, createThumb, getWorkUrl } from './ui.js';
import { createReel } from './reel.js';
import { createSpectrum } from './spectrum.js';

// 필터 버튼이 나오는 순서. 여기에 없는 항목은 뒤에 이어 붙는다.
const CATEGORY_ORDER = ['단편영화', '뮤직비디오', '광고', '유튜브 콘텐츠', '기타'];
const ROLE_ORDER = ['촬영감독', '조명감독', '촬영부', '조명부', '연출', '조연출', '제작', 'PD'];

const hero = document.querySelector('#hero');
const toolbar = document.querySelector('#toolbar');
const grid = document.querySelector('#work-grid');
const statusText = document.querySelector('#work-status');
const resetButton = document.querySelector('#filter-reset');
const emptyBox = document.querySelector('#work-empty');

const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// 현재 화면 상태. category와 role은 빈 문자열이면 "전체"를 뜻한다.
const state = { category: '', role: '', view: 'grid' };

let works = [];
let heroWork = null;
let reel = null; // 릴이 있으면 대표작 자리에 들어간다
let spectrum = null; // 색으로 보기
const cardItems = new Map(); // 작품 id → 그리드의 li

/* ---------- 카드 ---------- */

/** 마우스를 올린 순간에만 미리보기 클립을 불러와 재생하고, 벗어나면 치운다. */
function attachPreview(card, media, work) {
  if (!work.preview) return;
  card.classList.add('has-preview');
  let video = null;

  const stop = () => {
    if (!video) return;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
    video = null;
  };

  card.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || !canHover.matches || reducedMotion.matches) return;
    stop();
    const clip = createElement('video', 'card-preview');
    video = clip;
    clip.muted = true;
    clip.loop = true;
    clip.playsInline = true;
    clip.setAttribute('aria-hidden', 'true');
    clip.addEventListener('playing', () => clip.classList.add('is-playing'), { once: true });
    clip.addEventListener('error', () => {
      if (video !== clip) return; // 정지하면서 생긴 오류는 무시한다
      console.warn(`[미리보기] ${work.id}: ${work.preview} 파일을 재생하지 못했습니다.`);
      card.classList.remove('has-preview');
      stop();
    });
    clip.src = work.preview;
    media.append(clip);
    clip.play().catch(() => {}); // 재생 전에 마우스가 벗어난 경우
  });
  card.addEventListener('pointerleave', stop);
}

/** 작품 하나를 상세 페이지로 가는 카드 링크로 만든다. */
function createCard(work, { className = '', lazy = true } = {}) {
  const card = createElement('a', `card ${className}`.trim());
  card.href = getWorkUrl(work);

  const media = createElement('div', 'card-media');
  media.append(createThumb(work, { lazy }));

  const info = createElement('div', 'card-info');
  info.append(
    createElement('h2', 'card-title', work.title),
    createElement('span', 'card-year', work.year),
    createElement('span', 'card-category', work.category),
    createElement('span', 'card-role', work.role.join(', '))
  );

  card.append(media, info);
  attachPreview(card, media, work);
  return card;
}

/** 대표작과 전체 카드를 한 번만 만들어 둔다. 이후에는 보이고 숨기기만 한다. */
function buildCards() {
  heroWork = works.find((work) => work.featured === true) ?? null;
  if (reel) hero.append(reel);
  else if (heroWork) hero.append(createCard(heroWork, { className: 'card-hero', lazy: false }));

  works.forEach((work, index) => {
    const item = createElement('li', 'work-item');
    item.style.viewTransitionName = `work-${index}`;
    item.append(createCard(work));
    cardItems.set(work.id, item);
    grid.append(item);
  });
}

/* ---------- 스크롤 등장 효과 ---------- */

/** 카드가 화면에 들어오면 부드럽게 나타나게 한다. */
function setupReveal() {
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, order) => {
          entry.target.style.transitionDelay = `${order * 70}ms`;
          entry.target.classList.remove('is-waiting');
          observer.unobserve(entry.target);
        });
    },
    { rootMargin: '0px 0px -8% 0px' }
  );
  cardItems.forEach((item) => {
    item.classList.add('is-waiting');
    observer.observe(item);
  });
}

/* ---------- 필터와 보기 방식 ---------- */

/** 버튼 묶음을 만든다. options는 [값, 표시 이름] 배열이다. */
function createButtonGroup(key, label, options) {
  const group = createElement('div', 'button-group');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  options.forEach(([value, text]) => {
    const button = createElement('button', 'option-button', text);
    button.type = 'button';
    button.dataset.key = key;
    button.dataset.value = value;
    button.addEventListener('click', () => changeState({ [key]: value }));
    group.append(button);
  });
  return group;
}

/** 중복을 없애고 정해둔 순서대로 정렬한다. */
function sortByOrder(names, order) {
  const rank = (name) => (order.includes(name) ? order.indexOf(name) : order.length);
  return [...new Set(names)].sort((a, b) => rank(a) - rank(b));
}

/** 실제 작품에 있는 카테고리와 역할로 필터를 만든다. */
function buildToolbar() {
  const categories = sortByOrder(works.map((work) => work.category), CATEGORY_ORDER);
  const roles = sortByOrder(works.flatMap((work) => work.role), ROLE_ORDER);
  const toOptions = (names, all) => [['', all], ...names.map((name) => [name, name])];

  toolbar.append(
    createButtonGroup('category', '카테고리', toOptions(categories, '전체')),
    createButtonGroup('role', '역할', toOptions(roles, '모든 역할')),
    createButtonGroup('view', '보기 방식', [
      ['grid', '그리드'],
      ['list', '목록'],
      ['color', '색'],
    ])
  );
  return { categories, roles };
}

/** 주소창의 값으로 처음 상태를 정한다. 상세에서 뒤로 왔을 때 필터가 유지된다. */
function readStateFromUrl({ categories, roles }) {
  const params = new URLSearchParams(location.search);
  if (categories.includes(params.get('category'))) state.category = params.get('category');
  if (roles.includes(params.get('role'))) state.role = params.get('role');
  if (['list', 'color'].includes(params.get('view'))) state.view = params.get('view');
}

/** 현재 상태를 주소창에 남긴다. */
function writeStateToUrl() {
  const params = new URLSearchParams();
  if (state.category) params.set('category', state.category);
  if (state.role) params.set('role', state.role);
  if (state.view !== 'grid') params.set('view', state.view);
  const query = params.toString();
  history.replaceState(null, '', query ? `?${query}` : location.pathname);
}

/** 현재 상태에 맞춰 화면을 바꾼다. */
function render() {
  const isFiltered = Boolean(state.category || state.role);
  // 릴이나 대표작은 전체 그리드에서만 크게 보여주고, 그 외에는 다른 작품과 같은 크기로 섞는다.
  const showHero = Boolean(reel || heroWork) && !isFiltered && state.view === 'grid';
  let count = 0;

  const isMatch = (work) =>
    (!state.category || work.category === state.category) &&
    (!state.role || work.role.includes(state.role));
  works.forEach((work) => {
    const matches = isMatch(work);
    if (matches) count += 1;
    // 릴이 첫 자리를 쓰면 대표작은 다른 작품과 함께 그리드에 둔다
    cardItems.get(work.id).hidden = !matches || (showHero && !reel && work === heroWork);
  });
  spectrum.show(isMatch);
  spectrum.element.hidden = state.view !== 'color' || count === 0;
  grid.hidden = state.view === 'color';

  hero.hidden = !showHero;
  grid.classList.toggle('is-list', state.view === 'list');
  toolbar.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(state[button.dataset.key] === button.dataset.value));
  });

  resetButton.hidden = count > 0 || !isFiltered;
  emptyBox.hidden = works.length > 0;
  statusText.textContent = count === 0 && works.length > 0 ? '두 조건에 모두 맞는 작품이 없습니다.' : '';
}

/** 상태를 바꾸고, 지원하는 브라우저에서는 카드가 부드럽게 자리를 옮기게 한다. */
function changeState(next) {
  Object.assign(state, next);
  writeStateToUrl();

  const update = () => {
    // 대표작이 나타나거나 사라져도 필터 버튼이 손에서 벗어나지 않게 위치를 맞춘다.
    const before = toolbar.getBoundingClientRect().top;
    cardItems.forEach((item) => item.classList.remove('is-waiting'));
    render();
    window.scrollBy({ top: toolbar.getBoundingClientRect().top - before, behavior: 'instant' });
  };

  if (!document.startViewTransition || reducedMotion.matches) {
    update();
    return;
  }
  const transition = document.startViewTransition(update);
  transition.ready.catch(() => {}); // 연속 클릭으로 앞 전환이 취소된 경우
}

/* ---------- 시작 ---------- */

async function init() {
  try {
    works = await loadWorks();
  } catch (error) {
    console.error(error);
    statusText.textContent = '작품 목록을 불러오지 못했습니다. 페이지를 새로고침해 주세요.';
    return;
  }
  const extras = await loadExtras();
  reel = createReel(extras.reel, works);
  spectrum = createSpectrum(extras.spectrum, works);
  grid.after(spectrum.element);
  buildCards();
  if (works.length > 0) readStateFromUrl(buildToolbar());
  resetButton.addEventListener('click', () => changeState({ category: '', role: '' }));
  render();
  setupReveal();
}

init();
