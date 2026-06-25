import { useCallback, useMemo, useReducer } from 'react';
import { DetailAction } from './detailAction';
import { detailReducer } from './detailReducer';
import { initialDetailState } from './detailState';
import { useBookmark } from '../../hooks/useBookmark';
import { KOKOR_CLIENT_ID } from '@env';
import { usePerformanceDetail } from '../../hooks/usePerformanceDetail';
import { usePlaceDetail } from '../../hooks/usePlaceDetail';

export const useDetailViewModel = () => {
  const [state, dispatch] = useReducer(detailReducer, initialDetailState);

  const performaceDetailProps = useMemo(() => {
    return {
      servicekey: KOKOR_CLIENT_ID,
      id: state.id,
    };
  }, [state.id]);

  const performanceDetailQuery = usePerformanceDetail({
    props: performaceDetailProps,
  });

  const placeDetailProps = useMemo(() => {
    const name = performanceDetailQuery.data?.facilityName?.split(' ')?.[0];
    return {
      servicekey: KOKOR_CLIENT_ID,
      currentPage: '1',
      rowsPerPage: '10',
      keyword: name ?? '',
    };
  }, [performanceDetailQuery.data?.facilityName]);

  const placeDetailQuery = usePlaceDetail({ props: placeDetailProps });

  const { isBookmarked, saveBookmark, removeBookmark } = useBookmark(
    performanceDetailQuery.data?.name,
  );

  // View → ViewModel 유일한 진입점
  // 순수 상태 변경은 reducer로, side effect(북마크 DB 작업)는 ViewModel이 직접 처리
  const onAction = useCallback(
    (action: DetailAction) => {
      switch (action.type) {
        case 'SAVE_BOOKMARK':
          if (!performanceDetailQuery.data) return;
          saveBookmark({
            id: performanceDetailQuery.data.id,
            name: performanceDetailQuery.data.name,
            posterUrl: performanceDetailQuery.data.posterUrl,
            startDate: performanceDetailQuery.data.startDate,
            endDate: performanceDetailQuery.data.endDate,
            facilityName: performanceDetailQuery.data.facilityName,
          });
          return;
        case 'REMOVE_BOOKMARK':
          if (!performanceDetailQuery.data) return;
          removeBookmark(performanceDetailQuery.data.id ?? '');
          return;
        default:
          dispatch(action);
      }
    },
    [performanceDetailQuery, saveBookmark, removeBookmark],
  );

  return {
    state,
    onAction,
    performanceDetailQuery,
    isBookmarked,
    placeDetailQuery,
  };
};
