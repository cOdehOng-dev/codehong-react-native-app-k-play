import { useQuery } from '@tanstack/react-query';
import { useDI } from '../../di/DIContext';
import { BoxofficeProps } from '../../domain/model/apiprops/boxofficeProps';

type Props = {
  props: BoxofficeProps;
};

export const useMonthRankList = ({ props }: Props) => {
  const { boxofficeUseCase } = useDI();

  const resultQuery = useQuery({
    queryKey: ['monthRankList', [props.startDate, props.endDate]],
    queryFn: () => boxofficeUseCase.getRankList(props),
    staleTime: 1000 * 60 * 5,
  });

  return resultQuery;
};
