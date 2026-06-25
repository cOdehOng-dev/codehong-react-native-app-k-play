import { CalendarUtils } from '../../../../src/presentation/components/calendar/calendarUtils';

describe('CalendarUtils.toPastColorHex', () => {
  it('6자리 hex를 과거 색상으로 변환한다', () => {
    expect(CalendarUtils.toPastColorHex('#FF322E')).toBe('#75FF322E');
  });

  it('8자리 hex는 앞 두 자리(투명도)를 75로 교체한다', () => {
    expect(CalendarUtils.toPastColorHex('#AAFF322E')).toBe('#75FF322E');
  });

  it('잘못된 형식이면 기본값을 반환한다', () => {
    expect(CalendarUtils.toPastColorHex('#FFF')).toBe('#75FF322E');
  });
});

describe('CalendarUtils.parseCalendarDate', () => {
  it('YYYYMMDD 문자열을 Date 객체로 변환한다', () => {
    const result = CalendarUtils.parseCalendarDate('20250101');
    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(0); // 0-indexed
    expect(result.getDate()).toBe(1);
  });

  it('파싱된 날짜의 시간은 00:00:00으로 초기화된다', () => {
    const result = CalendarUtils.parseCalendarDate('20250601');
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
  });
});

describe('CalendarUtils.dateToYYYYMMDD', () => {
  it('Date 객체를 YYYYMMDD 문자열로 변환한다', () => {
    const date = new Date(2025, 0, 1); // 2025-01-01
    expect(CalendarUtils.dateToYYYYMMDD(date)).toBe('20250101');
  });

  it('월과 일이 한 자리일 때 0으로 패딩한다', () => {
    const date = new Date(2025, 2, 5); // 2025-03-05
    expect(CalendarUtils.dateToYYYYMMDD(date)).toBe('20250305');
  });

  it('parseCalendarDate와 역방향으로 동작한다 (round-trip)', () => {
    const original = '20251231';
    const date = CalendarUtils.parseCalendarDate(original);
    expect(CalendarUtils.dateToYYYYMMDD(date)).toBe(original);
  });
});

describe('CalendarUtils.isPast', () => {
  it('이전 연도는 과거이다', () => {
    const past = new Date(2024, 0, 1);
    const today = new Date(2025, 0, 1);
    expect(CalendarUtils.isPast(past, today)).toBe(true);
  });

  it('같은 연도, 이전 월은 과거이다', () => {
    const past = new Date(2025, 0, 1);
    const today = new Date(2025, 5, 1);
    expect(CalendarUtils.isPast(past, today)).toBe(true);
  });

  it('같은 연도, 같은 월, 이전 날짜는 과거이다', () => {
    const past = new Date(2025, 5, 1);
    const today = new Date(2025, 5, 15);
    expect(CalendarUtils.isPast(past, today)).toBe(true);
  });

  it('오늘은 과거가 아니다', () => {
    const today = new Date(2025, 5, 15);
    expect(CalendarUtils.isPast(today, today)).toBe(false);
  });

  it('미래 날짜는 과거가 아니다', () => {
    const future = new Date(2025, 11, 31);
    const today = new Date(2025, 5, 15);
    expect(CalendarUtils.isPast(future, today)).toBe(false);
  });
});

describe('CalendarUtils.isSameDay', () => {
  it('같은 날짜는 true를 반환한다', () => {
    const a = new Date(2025, 5, 15, 10, 30);
    const b = new Date(2025, 5, 15, 23, 59);
    expect(CalendarUtils.isSameDay(a, b)).toBe(true);
  });

  it('다른 날짜는 false를 반환한다', () => {
    const a = new Date(2025, 5, 15);
    const b = new Date(2025, 5, 16);
    expect(CalendarUtils.isSameDay(a, b)).toBe(false);
  });
});

describe('CalendarUtils.formatYearMonth', () => {
  it('yyyy MM 패턴에 연도와 월을 채워 넣는다', () => {
    const date = new Date(2025, 0, 1);
    expect(CalendarUtils.formatYearMonth(date, 'yyyy년 MM월')).toBe('2025년 01월');
  });

  it('12월은 두 자리로 표시한다', () => {
    const date = new Date(2025, 11, 1);
    expect(CalendarUtils.formatYearMonth(date, 'yyyy-MM')).toBe('2025-12');
  });
});

describe('CalendarUtils.generateMonthDays', () => {
  it('2025년 1월은 31일이다', () => {
    const month = new Date(2025, 0, 1);
    const days = CalendarUtils.generateMonthDays(month);
    const nonNullDays = days.filter(d => d !== null);
    expect(nonNullDays).toHaveLength(31);
  });

  it('2025년 2월은 28일이다', () => {
    const month = new Date(2025, 1, 1);
    const days = CalendarUtils.generateMonthDays(month);
    const nonNullDays = days.filter(d => d !== null);
    expect(nonNullDays).toHaveLength(28);
  });

  it('2024년 2월(윤년)은 29일이다', () => {
    const month = new Date(2024, 1, 1);
    const days = CalendarUtils.generateMonthDays(month);
    const nonNullDays = days.filter(d => d !== null);
    expect(nonNullDays).toHaveLength(29);
  });

  it('결과 배열의 길이는 7의 배수이다', () => {
    const month = new Date(2025, 0, 1);
    const days = CalendarUtils.generateMonthDays(month);
    expect(days.length % 7).toBe(0);
  });

  it('첫 번째 요일 앞에 null 패딩이 있다 (2025년 1월 1일은 수요일)', () => {
    const month = new Date(2025, 0, 1); // 2025-01-01 = Wednesday (3)
    const days = CalendarUtils.generateMonthDays(month);
    const firstNullCount = days.indexOf(days.find(d => d !== null)!);
    expect(firstNullCount).toBe(3);
  });
});

describe('CalendarUtils.isDateBefore', () => {
  it('이전 날짜는 true를 반환한다', () => {
    const a = new Date(2025, 0, 1);
    const b = new Date(2025, 5, 15);
    expect(CalendarUtils.isDateBefore(a, b)).toBe(true);
  });

  it('같은 날짜는 false를 반환한다', () => {
    const a = new Date(2025, 5, 15);
    const b = new Date(2025, 5, 15);
    expect(CalendarUtils.isDateBefore(a, b)).toBe(false);
  });

  it('이후 날짜는 false를 반환한다', () => {
    const a = new Date(2025, 11, 31);
    const b = new Date(2025, 5, 15);
    expect(CalendarUtils.isDateBefore(a, b)).toBe(false);
  });
});
