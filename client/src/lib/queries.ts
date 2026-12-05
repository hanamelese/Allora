import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from './api';
import type { CaseIssue, Me, Profile, ReferralSummary } from './types';
import type { IssueInput, ProfileInput } from '@shared/fields';

export const keys = {
  me: ['me'] as const,
  profile: ['profile'] as const,
  issues: ['issues'] as const,
  referrals: ['referrals'] as const,
};

export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: async () => {
      try {
        return await api.get<Me>('/auth/me');
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }
    },
    staleTime: 60_000,
  });
}

export function useProfile(enabled = true) {
  return useQuery({ queryKey: keys.profile, queryFn: () => api.get<Profile>('/profile'), enabled });
}

export function useIssues(enabled = true) {
  return useQuery({ queryKey: keys.issues, queryFn: () => api.get<CaseIssue[]>('/issues'), enabled });
}

export function useReferrals(enabled = true) {
  return useQuery({ queryKey: keys.referrals, queryFn: () => api.get<ReferralSummary[]>('/referrals'), enabled });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { alias: string; passcode: string; preferredLanguage: 'am' | 'en' }) =>
      api.post<Me>('/auth/register', body),
    onSuccess: (me) => {
      qc.clear();
      qc.setQueryData(keys.me, me);
    },
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { alias: string; passcode: string } | { email: string; password: string }) =>
      api.post<Me>('/auth/login', body),
    onSuccess: (me) => {
      qc.clear();
      qc.setQueryData(keys.me, me);
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<void>('/auth/logout'),
    onSettled: () => {
      qc.clear();
      qc.setQueryData(keys.me, null);
    },
  });
}

export function useSaveProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProfileInput) => api.put<Profile>('/profile', body),
    onSuccess: (p) => {
      qc.setQueryData(keys.profile, p);
      qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

export function useSaveAnonymity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (anonymity: Record<string, 'SHARE' | 'WITHHOLD'>) => api.put<Profile>('/profile/anonymity', { anonymity }),
    onSuccess: (p) => qc.setQueryData(keys.profile, p),
  });
}

export function useCreateIssue() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: IssueInput) => api.post<CaseIssue>('/issues', body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.issues });
      qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

export function useUpdateIssue() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: Partial<IssueInput> & { id: string; status?: 'ACTIVE' | 'ARCHIVED' }) =>
      api.put<CaseIssue>(`/issues/${id}`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.issues }),
  });
}

export function useDeleteIssue() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.del(`/issues/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.issues });
      qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

export function useDeleteAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.del('/account'),
    onSuccess: () => {
      qc.clear();
      qc.setQueryData(keys.me, null);
    },
  });
}
