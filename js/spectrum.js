// 색으로 보기: 모든 스틸을 색 순서로 빈틈없이 이어 붙인다
import { createElement, getWorkUrl } from './ui.js';

/** 색 순서 스틸 목록을 만든다. show(조건)으로 필터에 맞는 스틸만 남긴다. */
export function createSpectrum(sorted = [], works) {
  // 색 순서를 아직 정하지 않은 새 스틸은 맨 뒤에 붙인다
  const known = new Set(sorted.map((still) => still.src));
  const added = works.flatMap((work) =>
    (work.stills ?? [])
      .filter((src) => src && !known.has(src))
      .map((src) => ({ id: work.id, small: src, ratio: 1.778, color: '#2e2e2e' }))
  );
  const stills = [...sorted, ...added];

  const section = createElement('section', 'spectrum');
  section.hidden = true;
  const guide = '스틸을 누르면 작품으로 이동합니다.';
  const caption = createElement('p', 'spectrum-caption', guide);
  const list = createElement('ul', 'spectrum-grid');

  const items = stills.flatMap((still) => {
    const work = works.find((candidate) => candidate.id === still.id);
    if (!work) return [];
    const item = createElement('li', 'spectrum-item');
    item.style.setProperty('--ratio', still.ratio);
    item.style.setProperty('--color-still', still.color);
    const link = createElement('a');
    link.href = getWorkUrl(work);
    const image = createElement('img');
    image.src = still.small;
    image.alt = work.title;
    image.loading = 'lazy';
    image.decoding = 'async';
    link.append(image);
    const showName = () => {
      caption.textContent = `${work.title}, ${work.year}`;
    };
    link.addEventListener('pointerenter', showName);
    link.addEventListener('focus', showName);
    item.append(link);
    list.append(item);
    return [{ item, work }];
  });
  list.addEventListener('pointerleave', () => {
    caption.textContent = guide;
  });

  section.append(caption, list);
  return {
    element: section,
    show(matches) {
      items.forEach(({ item, work }) => {
        item.hidden = !matches(work);
      });
    },
  };
}
