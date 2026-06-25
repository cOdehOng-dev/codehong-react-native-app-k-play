import { useQuery } from '@tanstack/react-query';
import { useDI } from '../../di/DIContext';
import { PerformanceListProps } from '../../domain/model/apiprops/performanceListProps';
import { PerformanceInfoItem } from '../../domain/model/performanceInfoItem';
import { toRegionCode } from '../../domain/type/regionCode';

type Props = {
  props: PerformanceListProps;
  enabled?: boolean;
  staleTime?: number;
};

export const useLocalList = ({
  props,
  enabled = true,
  staleTime = 1000 * 60 * 5,
}: Props) => {
  const { performanceUseCase } = useDI();
  const code = toRegionCode(props.signGuCode);

  const resultQuery = useQuery({
    queryKey: [
      'localList',
      code,
      props.currentPage,
      props.genreCode,
      props.startDate,
      props.endDate,
    ],
    queryFn: () => performanceUseCase.getPerformanceList(props),
    enabled,
    staleTime,
  });

  return resultQuery;
};
