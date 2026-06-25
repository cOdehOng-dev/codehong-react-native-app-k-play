import dayjs from 'dayjs';
import { DateUtil } from '../../../src/domain/util/dateUtil';

describe('DateUtil', () => {
  describe('getToday', () => {
    it('오늘 날짜를 지정 패턴으로 반환한다', () => {
      const result = DateUtil.getToday('YYYYMMDD');
      expect(result).toMatch(/^\d{8}$/);
      expect(result).toBe(dayjs().format('YYYYMMDD'));
    });
  });

  describe('getCurrentMonthLastDay', () => {
    it('현재 달의 마지막 날을 반환한다', () => {
      const result = DateUtil.getCurrentMonthLastDay('YYYYMMDD');
      const expected = dayjs().endOf('month').format('YYYYMMDD');
      expect(result).toBe(expected);
    });
  });

  describe('getOneMonthLater', () => {
    it('1개월 후 날짜를 반환한다', () => {
      const result = DateUtil.getOneMonthLater('YYYYMMDD');
      const expected = dayjs().add(1, 'month').format('YYYYMMDD');
      expect(result).toBe(expected);
    });
  });

  describe('getDefaultDateRange', () => {
    it('오늘부터 1개월 후까지의 날짜 범위를 반환한다', () => {
      const { startDate, endDate } = DateUtil.getDefaultDateRange();
      expect(startDate).toBe(dayjs().format('YYYYMMDD'));
      expect(endDate).toBe(dayjs().add(1, 'month').format('YYYYMMDD'));
    });

    it('startDate와 endDate 모두 YYYYMMDD 형식이다', () => {
      const { startDate, endDate } = DateUtil.getDefaultDateRange();
      expect(startDate).toMatch(/^\d{8}$/);
      expect(endDate).toMatch(/^\d{8}$/);
    });

    it('endDate가 startDate보다 늦다', () => {
      const { startDate, endDate } = DateUtil.getDefaultDateRange();
      expect(Number(endDate)).toBeGreaterThan(Number(startDate));
    });
  });

  describe('getPreviousMonthFirstDay', () => {
    it('이전 달의 첫 번째 날을 반환한다', () => {
      const result = DateUtil.getPreviousMonthFirstDay('YYYYMMDD');
      const expected = dayjs().subtract(1, 'month').startOf('month').format('YYYYMMDD');
      expect(result).toBe(expected);
      expect(result).toMatch(/\d{6}01$/); // 날짜가 01로 끝남
    });
  });

  describe('getPreviousMonthLastDay', () => {
    it('이전 달의 마지막 날을 반환한다', () => {
      const result = DateUtil.getPreviousMonthLastDay('YYYYMMDD');
      const expected = dayjs().subtract(1, 'month').endOf('month').format('YYYYMMDD');
      expect(result).toBe(expected);
    });

    it('반환값은 YYYYMMDD 형식이다', () => {
      const result = DateUtil.getPreviousMonthLastDay('YYYYMMDD');
      expect(result).toMatch(/^\d{8}$/);
    });
  });

  describe('getCurrentYearLastDay', () => {
    it('올해 마지막 날은 12월 31일이다', () => {
      const result = DateUtil.getCurrentYearLastDay();
      const year = new Date().getFullYear();
      expect(result).toBe(`${year}1231`);
    });
  });

  describe('getCurrentMonth', () => {
    it('현재 달을 반환한다', () => {
      const currentMonth = new Date().getMonth() + 1;
      const result = DateUtil.getCurrentMonth(false);
      expect(Number(result)).toBe(currentMonth);
    });

    it('isTwoDigits=true면 한 자리 달도 두 자리로 패딩한다', () => {
      const result = DateUtil.getCurrentMonth(true);
      expect(result.length).toBe(2);
      expect(result).toMatch(/^\d{2}$/);
    });
  });

  describe('getCurrentMonthRange', () => {
    it('현재 달의 시작일과 종료일을 반환한다', () => {
      const { startDate, endDate } = DateUtil.getCurrentMonthRange();
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');

      expect(startDate).toBe(`${year}${month}01`);
      expect(startDate).toMatch(/^\d{8}$/);
      expect(endDate).toMatch(/^\d{8}$/);
    });

    it('endDate가 startDate보다 늦거나 같다', () => {
      const { startDate, endDate } = DateUtil.getCurrentMonthRange();
      expect(Number(endDate)).toBeGreaterThanOrEqual(Number(startDate));
    });
  });
});
