import {
  extractParenthesesContent,
  splitAndParseWithParentheses,
  toPeriod,
  toShortAreaName,
} from '../../../src/domain/util/util';

describe('extractParenthesesContent', () => {
  it('괄호 안의 내용을 추출한다', () => {
    expect(extractParenthesesContent('홍길동(테너)')).toBe('테너');
  });

  it('괄호가 없으면 원본 문자열을 반환한다', () => {
    expect(extractParenthesesContent('홍길동')).toBe('홍길동');
  });

  it('null이면 빈 문자열을 반환한다', () => {
    expect(extractParenthesesContent(null)).toBe('');
  });

  it('undefined이면 빈 문자열을 반환한다', () => {
    expect(extractParenthesesContent(undefined)).toBe('');
  });

  it('빈 문자열이면 빈 문자열을 반환한다', () => {
    expect(extractParenthesesContent('')).toBe('');
  });

  it('닫는 괄호가 열는 괄호보다 앞에 있으면 원본을 반환한다', () => {
    expect(extractParenthesesContent(')홍길동(')).toBe(')홍길동(');
  });
});

describe('splitAndParseWithParentheses', () => {
  it('쉼표로 분리하고 괄호 내용을 파싱한다', () => {
    const result = splitAndParseWithParentheses('홍길동(테너),김철수(바리톤)');
    expect(result).toEqual([
      ['홍길동', '테너'],
      ['김철수', '바리톤'],
    ]);
  });

  it('괄호가 없는 항목은 두 번째 요소를 빈 문자열로 반환한다', () => {
    const result = splitAndParseWithParentheses('홍길동');
    expect(result).toEqual([['홍길동', '']]);
  });

  it('null이면 빈 배열을 반환한다', () => {
    expect(splitAndParseWithParentheses(null)).toEqual([]);
  });

  it('undefined이면 빈 배열을 반환한다', () => {
    expect(splitAndParseWithParentheses(undefined)).toEqual([]);
  });

  it('괄호 안에 쉼표가 있어도 분리하지 않는다', () => {
    const result = splitAndParseWithParentheses('홍길동(테너,소프라노),김철수(바리톤)');
    expect(result).toEqual([
      ['홍길동', '테너,소프라노'],
      ['김철수', '바리톤'],
    ]);
  });

  it('앞뒤 공백을 제거한다', () => {
    const result = splitAndParseWithParentheses(' 홍길동(테너) , 김철수(바리톤) ');
    expect(result).toEqual([
      ['홍길동', '테너'],
      ['김철수', '바리톤'],
    ]);
  });
});

describe('toPeriod', () => {
  it('시작일과 종료일이 모두 있으면 "시작 ~ 종료" 형태를 반환한다', () => {
    expect(toPeriod('2025.01.01', '2025.12.31')).toBe('2025.01.01 ~ 2025.12.31');
  });

  it('시작일만 있으면 "시작 ~ " 형태를 반환한다', () => {
    expect(toPeriod('2025.01.01', null)).toBe('2025.01.01 ~ ');
  });

  it('종료일만 있으면 " ~ 종료" 형태를 반환한다', () => {
    expect(toPeriod(null, '2025.12.31')).toBe(' ~ 2025.12.31');
  });

  it('둘 다 없으면 빈 문자열을 반환한다', () => {
    expect(toPeriod(null, null)).toBe('');
    expect(toPeriod(undefined, undefined)).toBe('');
  });
});

describe('toShortAreaName', () => {
  it('서울특별시를 서울로 축약한다', () => {
    expect(toShortAreaName('서울특별시 종로구')).toBe('서울');
  });

  it('경기도를 경기로 축약한다', () => {
    expect(toShortAreaName('경기도 수원시')).toBe('경기');
  });

  it('제주특별자치도를 제주로 축약한다', () => {
    expect(toShortAreaName('제주특별자치도')).toBe('제주');
  });

  it('충청북도를 충북으로 축약한다', () => {
    expect(toShortAreaName('충청북도 청주시')).toBe('충북');
  });

  it('충청남도를 충남으로 축약한다', () => {
    expect(toShortAreaName('충청남도 천안시')).toBe('충남');
  });

  it('undefined이면 undefined를 반환한다', () => {
    expect(toShortAreaName(undefined)).toBeUndefined();
  });

  it('빈 문자열이면 빈 문자열을 반환한다', () => {
    expect(toShortAreaName('')).toBe('');
  });

  it('매핑되지 않는 지역은 원본을 반환한다', () => {
    expect(toShortAreaName('해외 뉴욕')).toBe('해외 뉴욕');
  });
});
