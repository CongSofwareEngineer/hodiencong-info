import { useQuery } from '@tanstack/react-query'

import { QUERY_KEY } from '@/constants/reactQuery'
import EconomyAPI from '@/services/API/Economy'

export const useEconomyDiscussions = () => {
  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: [QUERY_KEY.EconomyDiscussion],
    queryFn: EconomyAPI.getDiscussions,
    staleTime: 30_000,
    retry: 1,
  })

  return { data, isLoading, isFetching, isError, error, refetch }
}

export const useEconomyKnowledge = () => {
  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: [QUERY_KEY.EconomyKnowledge],
    queryFn: EconomyAPI.getKnowledge,
    staleTime: 30_000,
    retry: 1,
  })

  return { data, isLoading, isFetching, isError, error, refetch }
}
