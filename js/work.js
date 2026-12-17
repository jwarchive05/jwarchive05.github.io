// 상세 페이지: 본편 영상, 작품 정보, 크레딧, 스틸컷, 이전/다음 작품
import { loadWorks } from './data.js';
import { createElement, createThumb, getWorkUrl } from './ui.js';
import { createLightbox } from './lightbox.js';

const root = document.querySelector('#work');

/* ---------- 영상 ---------- */

/** Vimeo/YouTube 주소를 embed 주소로 바꾼다. 알 수 없는 주소면 null. */
export function getEmbedUrl(address) {
  let url;
  try {
    url = new URL(address);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, '');
  const parts = url.pathname.split('/').filter(Boolean);

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const index = parts.findIndex((part) => /^\d+$/.test(part));
    if (index === -1) return null;
    // 일부 공개 영상은 vimeo.com/숫자/해시 또는 ?h=해시 형식이다
    const next = parts[index + 1];
    const hash = url.searchParams.get('h') || (/^[0-9a-z]+$/i.test(next ?? '') ? next : '');
    const embed = new URL(`https://player.vimeo.com/video/${parts[index]}`);
    if (hash) embed.searchParams.set('h', hash);
    embed.searchParams.set('dnt', '1');
    return embed.href;
  }

  if (['youtube.com', 'youtu.be', 'youtube-nocookie.com', 'music.youtube.com'].includes(host)) {
    let id = url.searchParams.get('v');
    if (host === 'youtu.be') id = parts[0];
    else if (['embed', 'shorts', 'live'].includes(parts[0])) id = parts[1];
    if (!/^[\w-]{11}$/.test(id ?? '')) return null;
    return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
  }
  return null;
}

/** 본편 영상 영역을 만든다. 영상이 없으면 null. */
function createPlayer(work) {
  if (!work.video) return null;
  const embedUrl = getEmbedUrl(work.video);
  if (!embedUrl) {
    console.warn(`[영상] ${work.id}: Vimeo/YouTube 주소가 아니어서 표시하지 않습니다: ${work.video}`);
    return null;
  }
  const band = createElement('div', 'player-band');
  const frame = createElement('iframe', 'player');
  frame.src = embedUrl;
  frame.title = `${work.title} 본편 영상`;
  frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  band.append(frame);
  return band;
}

/* ---------- 작품 정보 ---------- */

/** [이름, 값] 배열로 정의 목록을 만든다. */
function createDefinitionList(rows) {
  const list = createElement('dl', 'facts');
  rows.forEach(([term, value]) => {
    const row = createElement('div');
    row.append(createElement('dt', '', term), createElement('dd', '', value));
    list.append(row);
  });
  return list;
}

/** 제목, 설명, 기본 정보, 크레딧 영역을 만든다. 빈 항목은 건너뛴다. */
function createSummary(work) {
  const section = createElement('section', 'work-summary');

  const lead = createElement('div', 'work-lead');
  lead.append(createElement('h1', 'work-title', work.title));
  if (work.titleEn) {
    const titleEn = createElement('p', 'work-title-en', work.titleEn);
    titleEn.lang = 'en';
    lead.append(titleEn);
  }
  if (work.description) lead.append(createElement('p', 'work-description', work.description));

  const details = createElement('div', 'work-details');
  const facts = [
    ['연도', work.year],
    ['카테고리', work.category],
    ['역할', work.role.join(', ')],
  ];
  if (work.client) facts.push(['의뢰처', work.client]);
  details.append(createDefinitionList(facts));

  const credits = (work.credits ?? []).filter((credit) => credit?.role && credit?.name);
  if (credits.length > 0) {
    const block = createElement('div');
    block.append(
      createElement('h2', 'section-title', '크레딧'),
      createDefinitionList(credits.map((credit) => [credit.role, credit.name]))
    );
    details.append(block);
  }

  section.append(lead, details);
  return section;
}

/* ---------- 스틸컷 ---------- */

/** 스틸컷 갤러리를 만든다. 스틸이 없으면 null. */
function createStills(work) {
  const stills = (work.stills ?? []).filter(Boolean);
  if (stills.length === 0) return null;

  const images = stills.map((src, index) => ({ src, alt: `${work.title} 스틸컷 ${index + 1}` }));
  const lightbox = createLightbox(images);
  const section = createElement('section', 'stills');
  const list = createElement('ul', 'stills-grid');

  images.forEach(({ src, alt }, index) => {
    const item = createElement('li');
    const button = createElement('button', 'still-button');
    button.type = 'button';
    button.setAttribute('aria-label', `${alt} 크게 보기`);
    const image = createElement('img');
    image.src = src;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    button.append(image);
    button.addEventListener('click', () => lightbox.open(index));
    item.append(button);
    list.append(item);
  });

  section.append(createElement('h2', 'section-title', '스틸컷'), list, lightbox.element);
  return section;
}

/* ---------- 이전/다음 ---------- */

/** 목록 순서대로 이전/다음 작품 링크를 만든다. 양 끝은 서로 이어진다. */
function createPager(works, index) {
  if (works.length < 2) return null;
  const nav = createElement('nav', 'pager');
  nav.setAttribute('aria-label', '다른 작품');
  [
    ['이전 작품', works[(index - 1 + works.length) % works.length], 'prev'],
    ['다음 작품', works[(index + 1) % works.length], 'next'],
  ].forEach(([label, work, rel]) => {
    const link = createElement('a', 'pager-link');
    link.href = getWorkUrl(work);
    link.rel = rel;
    const thumb = createThumb(work);
    thumb.alt = '';
    const text = createElement('span', 'pager-text');
    text.append(
      createElement('span', 'pager-label', label),
      createElement('span', 'pager-title', work.title)
    );
    link.append(thumb, text);
    nav.append(link);
  });
  return nav;
}

/* ---------- 시작 ---------- */

/** 안내 문구와 메인으로 돌아가는 링크를 보여준다. */
function showNotice(message) {
  const box = createElement('div', 'notice-box');
  const link = createElement('a', 'text-link', '작품 목록으로 돌아가기');
  link.href = 'index.html';
  box.append(createElement('h1', 'notice', message), link);
  root.replaceChildren(box);
}

async function init() {
  let works;
  try {
    works = await loadWorks();
  } catch (error) {
    console.error(error);
    showNotice('작품 정보를 불러오지 못했습니다. 페이지를 새로고침해 주세요.');
    return;
  }

  const id = new URLSearchParams(location.search).get('id');
  const index = works.findIndex((work) => work.id === id);
  if (index === -1) {
    document.title = `작품을 찾을 수 없음 | ${document.body.dataset.siteName}`;
    showNotice('이 주소에 해당하는 작품이 없습니다.');
    return;
  }

  const work = works[index];
  document.title = `${work.title} | ${document.body.dataset.siteName}`;
  root.replaceChildren(
    ...[createPlayer(work), createSummary(work), createStills(work), createPager(works, index)].filter(Boolean)
  );
}

init();
