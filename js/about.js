// 소개 페이지: works.json으로 연도별 참여 작품을 만든다. 작품을 추가하면 자동으로 늘어난다
import { loadWorks } from './data.js';
import { createElement, getWorkUrl } from './ui.js';

/** 작품 한 줄을 상세 페이지로 가는 링크로 만든다. */
function createRow(work) {
  const item = createElement('li');
  const link = createElement('a', 'history-link');
  link.href = getWorkUrl(work);
  link.append(
    createElement('span', 'history-title', work.title),
    createElement('span', 'history-role', work.role.join(', '))
  );
  item.append(link);
  return item;
}

/** 연도별 참여 작품 목록을 만든다. */
function createHistory(works) {
  const section = createElement('section', 'history');
  section.append(createElement('h2', 'section-title', '참여 작품'));
  const years = [...new Set(works.map((work) => work.year))].sort((a, b) => b - a);
  years.forEach((year) => {
    const row = createElement('div', 'history-year');
    const list = createElement('ul');
    list.append(...works.filter((work) => work.year === year).map(createRow));
    row.append(createElement('h3', 'history-label', year), list);
    section.append(row);
  });
  return section;
}

loadWorks()
  .then((works) => {
    if (works.length > 0) document.querySelector('main.about').append(createHistory(works));
  })
  .catch((error) => console.error(error)); // 목록을 못 불러와도 소개와 연락처는 그대로 보인다
