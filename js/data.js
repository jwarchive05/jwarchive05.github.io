// works.json과 extras.json을 불러오고 검사하는 공통 함수 모음

export const PLACEHOLDER = 'assets/placeholder.webp';

// thumb은 스키마상 필수지만, 없으면 placeholder로 대체하므로 제외 조건에는 넣지 않는다.
const REQUIRED_FIELDS = ['id', 'title', 'year', 'category', 'role'];

/** 값이 비어 있는지 확인한다. */
function isEmpty(value) {
  if (Array.isArray(value)) return value.length === 0;
  return value === undefined || value === null || String(value).trim() === '';
}

/** 필수 필드가 모두 있으면 true. 빠졌으면 콘솔에 경고를 남기고 false. */
function isValidWork(work, index) {
  if (!work || typeof work !== 'object') {
    console.warn(`[works.json] ${index + 1}번째 항목이 작품 형식이 아니어서 표시하지 않습니다.`);
    return false;
  }
  const missing = REQUIRED_FIELDS.filter((field) => isEmpty(work[field]));
  if (missing.length > 0) {
    console.warn(
      `[works.json] ${index + 1}번째 항목(${work.id || work.title || '이름 없음'})에 ` +
        `필수 필드가 없어 표시하지 않습니다: ${missing.join(', ')}`
    );
    return false;
  }
  return true;
}

/** 화면에서 바로 쓸 수 있게 빈 썸네일과 역할 형식을 정리한다. */
function normalizeWork(work) {
  if (isEmpty(work.thumb)) {
    console.warn(`[works.json] ${work.id}: 썸네일이 없어 placeholder를 사용합니다.`);
  }
  return {
    ...work,
    thumb: isEmpty(work.thumb) ? PLACEHOLDER : work.thumb,
    role: Array.isArray(work.role) ? work.role : [work.role],
  };
}

/** featured 우선, 그다음 연도 최신순으로 정렬한 새 배열을 돌려준다. */
export function sortWorks(works) {
  return [...works].sort(
    (a, b) =>
      Number(b.featured === true) - Number(a.featured === true) ||
      Number(b.year) - Number(a.year)
  );
}

/** 릴과 색 순서 자료를 읽는다. 실패하면 빈 자료를 돌려주고, 릴 대신 대표작을 보여준다. */
export async function loadExtras() {
  try {
    const response = await fetch('data/extras.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`extras.json 응답 오류: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error(error);
    return {};
  }
}

/** works.json을 읽어 검사와 정렬을 마친 작품 목록을 돌려준다. */
export async function loadWorks() {
  // no-cache: 브라우저에 남은 예전 목록 대신, 열 때마다 최신인지 서버에 확인한다
  const response = await fetch('data/works.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error(`works.json 응답 오류: ${response.status}`);
  const works = await response.json();
  if (!Array.isArray(works)) throw new Error('works.json은 배열([ ])이어야 합니다.');
  return sortWorks(works.filter(isValidWork).map(normalizeWork));
}
