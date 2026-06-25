import { useQuery } from '@tanstack/react-query';
import { useDI } from '../../di/DIContext';
import { PerformanceListProps } from '../../domain/model/apiprops/performanceListProps';

type Props = {
  props: PerformanceListProps;
};

export const useMyAreaList = ({ props }: Props) => {
  const { performanceUseCase } = useDI();

  const resultQuery = useQuery({
    queryKey: ['myAreaList', props.signGuCode],
    queryFn: () => performanceUseCase.getPerformanceList(props),
    staleTime: 0,
  });

  return resultQuery;
};
