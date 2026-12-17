// 스틸컷 라이트박스: 크게 보기, 좌우 이동, ESC로 닫기
import { createElement } from './ui.js';

const ICONS = {
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  close: 'M6 6l12 12M18 6L6 18',
};

/** 아이콘 버튼을 만든다. */
function createIconButton(name, label, onClick) {
  const button = createElement('button', `lightbox-button lightbox-${name}`);
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.innerHTML = `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
  button.addEventListener('click', onClick);
  return button;
}

/** 이미지 목록으로 라이트박스를 만든다. ESC 닫기와 포커스 관리는 dialog가 맡는다. */
export function createLightbox(images) {
  const dialog = createElement('dialog', 'lightbox');
  dialog.setAttribute('aria-label', '스틸컷 크게 보기');
  const image = createElement('img', 'lightbox-image');
  const counter = createElement('p', 'lightbox-counter');
  counter.setAttribute('aria-live', 'polite');
  let current = 0;
  let touchStartX = null;

  const show = (index) => {
    current = (index + images.length) % images.length;
    image.src = images[current].src;
    image.alt = images[current].alt;
    counter.textContent = `${current + 1} / ${images.length}`;
  };
  const move = (step) => images.length > 1 && show(current + step);

  dialog.append(image, counter, createIconButton('close', '닫기', () => dialog.close()));
  if (images.length > 1) {
    dialog.append(
      createIconButton('prev', '이전 스틸컷', () => move(-1)),
      createIconButton('next', '다음 스틸컷', () => move(1))
    );
  }

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  });
  // 이미지 바깥의 빈 곳을 누르면 닫는다
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  // 모바일: 좌우로 밀어서 이동
  dialog.addEventListener('touchstart', (event) => {
    touchStartX = event.touches.length === 1 ? event.touches[0].clientX : null;
  }, { passive: true });
  dialog.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 50) move(distance > 0 ? -1 : 1);
    touchStartX = null;
  });

  return {
    element: dialog,
    open(index) {
      show(index);
      dialog.showModal();
    },
  };
}
