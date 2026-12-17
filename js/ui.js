// 메인과 상세 페이지가 함께 쓰는 화면 요소 함수 모음
import { PLACEHOLDER } from './data.js';

/** 태그, 클래스, 글자를 받아 요소를 만든다. */
export function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

/** 작품 상세 페이지 주소를 만든다. */
export function getWorkUrl(work) {
  return `work.html?id=${encodeURIComponent(work.id)}`;
}

/** 썸네일 이미지를 만든다. 파일을 못 불러오면 placeholder로 바꾼다. */
export function createThumb(work, { lazy = true } = {}) {
  const image = createElement('img', 'card-thumb');
  image.alt = `${work.title} 썸네일`;
  image.width = 1280;
  image.height = 720;
  image.loading = lazy ? 'lazy' : 'eager';
  image.decoding = 'async';
  image.addEventListener(
    'error',
    () => {
      console.warn(`[썸네일] ${work.id}: ${work.thumb} 파일을 불러오지 못했습니다.`);
      image.src = PLACEHOLDER;
    },
    { once: true }
  );
  image.src = work.thumb;
  return image;
}
