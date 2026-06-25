import { genreRankListReducer } from '../../../../src/presentation/mvi/genre-rank-list/genreRankListReducer';
import {
  GenreRankListState,
  initialGenreRankListState,
} from '../../../../src/presentation/mvi/genre-rank-list/genreRankListState';
import { RegionCode } from '../../../../src/domain/type/regionCode';
import { GenreCode } from '../../../../src/domain/type/genreCode';
import { PerformanceInfoItem } from '../../../../src/domain/model/performanceInfoItem';

describe('genreRankListReducer', () => {
  const state: GenreRankListState = {
    ...initialGenreRankListState,
    genreCode: GenreCode.THEATER,
    genreRankList: [],
  };

  it('GENRE_CODE: 장르 코드를 변경한다', () => {
    const result = genreRankListReducer(state, {
      type: 'GENRE_CODE',
      payload: GenreCode.MUSICAL,
    });
    expect(result.genreCode).toEqual(GenreCode.MUSICAL);
    expect(result.selectedRegionCode).toEqual(state.selectedRegionCode); // 나머지 유지
  });

  it('SELECTED_REGION_CODE: 지역 코드를 변경한다', () => {
    const result = genreRankListReducer(state, {
      type: 'SELECTED_REGION_CODE',
      payload: RegionCode.BUSAN,
    });
    expect(result.selectedRegionCode).toEqual(RegionCode.BUSAN);
  });

  it('SELECTED_START_DATE: 시작일을 변경한다', () => {
    const result = genreRankListReducer(state, {
      type: 'SELECTED_START_DATE',
      payload: '20250101',
    });
    expect(result.startDate).toBe('20250101');
  });

  it('SELECTED_END_DATE: 종료일을 변경한다', () => {
    const result = genreRankListReducer(state, {
      type: 'SELECTED_END_DATE',
      payload: '20251231',
    });
    expect(result.endDate).toBe('20251231');
  });

  it('SET_VISIBLE_CALENDAR: 달력 표시 여부를 토글한다', () => {
    const visible = genreRankListReducer(state, {
      type: 'SET_VISIBLE_CALENDAR',
      payload: true,
    });
    expect(visible.isVisibleCalendar).toBe(true);

    const hidden = genreRankListReducer(visible, {
      type: 'SET_VISIBLE_CALENDAR',
      payload: false,
    });
    expect(hidden.isVisibleCalendar).toBe(false);
  });

  it('SET_GENRE_RANK_LIST: 리스트를 교체한다', () => {
    const items: PerformanceInfoItem[] = [
      { id: '1', name: '공연1' },
      { id: '2', name: '공연2' },
    ];
    const result = genreRankListReducer(state, {
      type: 'SET_GENRE_RANK_LIST',
      payload: items,
    });
    expect(result.genreRankList).toEqual(items);
  });

  it('APPEND_GENRE_RANK_LIST: 기존 리스트에 새 항목을 추가한다', () => {
    const stateWithItems: GenreRankListState = {
      ...state,
      genreRankList: [{ id: '1', name: '공연1' }],
    };
    const newItems: PerformanceInfoItem[] = [{ id: '2', name: '공연2' }];
    const result = genreRankListReducer(stateWithItems, {
      type: 'APPEND_GENRE_RANK_LIST',
      payload: newItems,
    });
    expect(result.genreRankList).toHaveLength(2);
    expect(result.genreRankList[0].id).toBe('1');
    expect(result.genreRankList[1].id).toBe('2');
  });

  it('SET_CURRENT_PAGE: 현재 페이지를 설정한다', () => {
    const result = genreRankListReducer(state, {
      type: 'SET_CURRENT_PAGE',
      payload: 3,
    });
    expect(result.currentPage).toBe(3);
  });

  it('SET_INITIAL_INIT: 초기화 상태를 설정한다', () => {
    const result = genreRankListReducer(state, {
      type: 'SET_INITIAL_INIT',
      payload: false,
    });
    expect(result.isInitialInit).toBe(false);
  });

  it('SET_LOAD_MORE: 더 불러오기 상태를 설정한다', () => {
    const result = genreRankListReducer(state, {
      type: 'SET_LOAD_MORE',
      payload: true,
    });
    expect(result.isLoadMore).toBe(true);
  });

  it('NO_MORE_DATA: 더 이상 데이터 없음 상태를 설정한다', () => {
    const result = genreRankListReducer(state, {
      type: 'NO_MORE_DATA',
      payload: true,
    });
    expect(result.noMoreData).toBe(true);
  });

  it('SET_FETCHED: 페치 완료 상태를 설정한다', () => {
    const result = genreRankListReducer(state, {
      type: 'SET_FETCHED',
      payload: true,
    });
    expect(result.isFetched).toBe(true);
  });

  it('알 수 없는 액션은 기존 상태를 그대로 반환한다', () => {
    const result = genreRankListReducer(state, { type: 'UNKNOWN' } as any);
    expect(result).toEqual(state);
  });

  it('APPEND는 기존 배열을 변경하지 않는다 (불변성)', () => {
    const original = [{ id: '1', name: '공연1' }];
    const stateWithItems: GenreRankListState = {
      ...state,
      genreRankList: original,
    };
    genreRankListReducer(stateWithItems, {
      type: 'APPEND_GENRE_RANK_LIST',
      payload: [{ id: '2', name: '공연2' }],
    });
    expect(original).toHaveLength(1); // 원본 배열 불변
  });
});
