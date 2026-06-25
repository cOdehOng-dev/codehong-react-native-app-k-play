import { useQuery } from '@tanstack/react-query';
import { useDI } from '../../di/DIContext';
import { PerformanceListProps } from '../../domain/model/apiprops/performanceListProps';

type Props = {
  props: PerformanceListProps;
};

export const useSearch = ({ props }: Props) => {
  const { performanceUseCase } = useDI();
  const resultQuery = useQuery({
    queryKey: ['search', props.keyword],
    queryFn: () => performanceUseCase.getPerformanceList(props),
  });

  return resultQuery;
  // if (!props.keyword || props.keyword.length === 0)
  //   return resultQuery;
};
