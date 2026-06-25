import { homeReducer } from '../../../../src/presentation/mvi/home/homeReducer';
import { HomeState, initialHomeState } from '../../../../src/presentation/mvi/home/homeState';
import { RankTab } from '../../../../src/domain/type/rankTab';
import { RegionCode } from '../../../../src/domain/type/regionCode';
import { GenreCode } from '../../../../src/domain/type/genreCode';

describe('homeReducer', () => {
  const state: HomeState = initialHomeState;

  it('SELECT_MONTH_RANK_TAB: 월간 순위 탭을 변경한다', () => {
    const result = homeReducer(state, {
      type: 'SELECT_MONTH_RANK_TAB',
      tab: RankTab.TOP_11_20,
    });
    expect(result.selectedMonthRankTab).toEqual(RankTab.TOP_11_20);
    expect(result.selectedLocalTab).toEqual(state.selectedLocalTab); // 나머지 상태 유지
  });

  it('SELECT_LOCAL_REGION: 지역별 공연 지역을 변경한다', () => {
    const result = homeReducer(state, {
      type: 'SELECT_LOCAL_REGION',
      region: RegionCode.BUSAN,
    });
    expect(result.selectedLocalTab).toEqual(RegionCode.BUSAN);
    expect(result.selectedFestivalTab).toEqual(state.selectedFestivalTab);
  });

  it('SELECT_FESTIVAL_REGION: 축제 지역을 변경한다', () => {
    const result = homeReducer(state, {
      type: 'SELECT_FESTIVAL_REGION',
      region: RegionCode.DAEGU,
    });
    expect(result.selectedFestivalTab).toEqual(RegionCode.DAEGU);
    expect(result.selectedLocalTab).toEqual(state.selectedLocalTab);
  });

  it('SELECT_GENRE_RANK_TAB: 장르 순위 탭을 변경한다', () => {
    const result = homeReducer(state, {
      type: 'SELECT_GENRE_RANK_TAB',
      genre: GenreCode.MUSICAL,
    });
    expect(result.selectedGenreRankTab).toEqual(GenreCode.MUSICAL);
  });

  it('SET_MY_AREA_SIGN_GU_CODE: 내 지역 코드를 설정한다', () => {
    const result = homeReducer(state, {
      type: 'SET_MY_AREA_SIGN_GU_CODE',
      code: '1111',
    });
    expect(result.myAreaSignGuCode).toBe('1111');
  });

  it('SET_MY_AREA_LOADING: 로딩 상태를 변경한다', () => {
    const resultLoading = homeReducer(state, {
      type: 'SET_MY_AREA_LOADING',
      loading: true,
    });
    expect(resultLoading.isMyAreaLoading).toBe(true);

    const resultDone = homeReducer(resultLoading, {
      type: 'SET_MY_AREA_LOADING',
      loading: false,
    });
    expect(resultDone.isMyAreaLoading).toBe(false);
  });

  it('알 수 없는 액션은 기존 상태를 그대로 반환한다', () => {
    const result = homeReducer(state, { type: 'UNKNOWN' } as any);
    expect(result).toEqual(state);
  });

  it('상태를 직접 변경하지 않고 새 객체를 반환한다 (불변성)', () => {
    const result = homeReducer(state, {
      type: 'SET_MY_AREA_LOADING',
      loading: true,
    });
    expect(result).not.toBe(state);
    expect(state.isMyAreaLoading).toBe(false);
  });
});
