import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createNewsLetter,
  deleteNewsletter,
  getNewsLetters,
  publishNewsletter,
  sendNewsletter,
  updateNewsletter,
} from './newsletters.service';
import {
  CreateNewsLetterPayload,
  GetNewsLettersRequestParams,
  UpdateNewsletterPayload,
} from '../../../../types/newsletter';

const keys = {
  all: ['newsletters'] as const,
  list: (params?: GetNewsLettersRequestParams) =>
    [...keys.all, params] as const,
  detail: (id: string) => [...keys.all, id] as const,
};

export const useNewsLetters = (params?: GetNewsLettersRequestParams) =>
  useQuery({
    queryKey: keys.list(params),
    queryFn: () => getNewsLetters(params),
  });

export const useCreateNewsLetter = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateNewsLetterPayload) => createNewsLetter(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useUpdateNewsletter = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateNewsletterPayload;
    }) => updateNewsletter(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useDeleteNewsletter = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteNewsletter(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const usePublishNewsletter = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => publishNewsletter(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useSendNewsletter = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sendNewsletter(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};
