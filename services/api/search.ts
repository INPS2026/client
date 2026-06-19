import { request } from '@/lib/axios';
import { ApiResponse } from '@/types/api';
import { Class } from '@/types/class';
import { Staff } from '@/types/staff';
import { Student } from '@/types/student';
import { Subject } from '@/types/subject';
import { useQuery } from '@tanstack/react-query';

export type SearchType = 'staff' | 'students' | 'classes' | 'subjects';

type SearchResponse = ApiResponse<{
  staff: Staff[];
  students: Student[];
  classes: Class[];
  subjects: Subject[];
}>;

const search = async (
  query: string,
  type?: SearchType[],
): Promise<SearchResponse> => {
  const res = await request({
    url: '/search',
    method: 'GET',
    params: { q: query, type: type?.join(',') ?? undefined },
  });
  return res;
};

export const useSearch = (query: string, type?: SearchType[]) => {
  return useQuery({
    queryKey: ['search', query, type],
    queryFn: () => search(query, type),
    enabled: !!query,
  });
};
