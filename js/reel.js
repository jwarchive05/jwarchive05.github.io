// 릴: 첫 화면에서 대표 장면을 소리 없이 이어서 보여준다
import { createElement, getWorkUrl } from './ui.js';

/** 릴과 지금 나오는 작품 정보를 만든다. 자료가 없으면 null. */
export function createReel(reel, works) {
  const segments = (reel?.segments ?? [])
    .map(({ start, id }) => ({ start, work: works.find((work) => work.id === id) }))
    .filter(({ work }) => work);
  if (segments.length === 0) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = createElement('div', 'card-hero reel');

  const video = createElement('video', 'reel-video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.autoplay = !reducedMotion;
  video.preload = reducedMotion ? 'none' : 'auto';
  video.poster = reel.poster;
  video.width = 1440;
  video.height = 602;
  video.setAttribute('aria-label', '대표 장면 모음');
  video.src = reel.video;

  // 제목 길이가 달라도 화면이 밀리지 않게, 모든 작품 정보를 같은 자리에 겹쳐 두고 하나만 보여준다
  const titles = createElement('div', 'reel-titles');
  const infos = new Map(); // 작품 id → 정보 링크. 같은 작품이 여러 번 나와도 하나만 만든다
  segments.forEach(({ work }) => {
    if (infos.has(work.id)) return;
    const link = createElement('a', 'card-info reel-info');
    link.href = getWorkUrl(work);
    link.append(
      createElement('h2', 'card-title', work.title),
      createElement('span', 'card-year', work.year),
      createElement('span', 'card-role', work.role.join(', '))
    );
    infos.set(work.id, link);
    titles.append(link);
  });

  let current = '';
  const showCurrent = () => {
    // 지금 시각까지 시작한 구간 가운데 마지막 것이 현재 작품이다
    const played = segments.filter(({ start }) => video.currentTime >= start - 0.05);
    const { id } = (played.at(-1) ?? segments[0]).work;
    if (id === current) return;
    current = id;
    infos.forEach((info, workId) => info.classList.toggle('is-current', workId === id));
  };
  video.addEventListener('timeupdate', showCurrent);
  video.addEventListener('seeked', showCurrent);

  const button = createElement('button', 'option-button reel-button');
  button.type = 'button';
  const updateButton = () => {
    button.textContent = video.paused ? '재생' : '일시정지';
  };
  button.addEventListener('click', () => (video.paused ? video.play().catch(() => {}) : video.pause()));
  video.addEventListener('play', updateButton);
  video.addEventListener('pause', updateButton);

  // 화면 밖으로 나가면 멈추고 돌아오면 이어서 재생한다. 직접 멈춘 경우에는 그대로 둔다.
  let pausedByScroll = false;
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && !video.paused) {
      pausedByScroll = true;
      video.pause();
    } else if (entry.isIntersecting && pausedByScroll) {
      pausedByScroll = false;
      video.play().catch(() => {});
    }
  }).observe(video);

  const bottom = createElement('div', 'reel-bottom');
  bottom.append(titles, button);
  box.append(video, bottom);
  showCurrent();
  updateButton();
  return box;
}
