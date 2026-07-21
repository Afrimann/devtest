'use client'

import { useQuery } from '@tanstack/react-query'
import { reverseGeocode } from '@/lib/utils/geocoding'

export function useReverseGeocode(lat?: number, lng?: number) {
  return useQuery({
    queryKey: ['reverse-geocode', lat, lng],
    queryFn: () => reverseGeocode(lat!, lng!),
    enabled: lat !== undefined && lng !== undefined,
    staleTime: Infinity,
    gcTime: Infinity,
  })
}
