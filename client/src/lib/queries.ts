import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from './api';
import type {
  CaseIssue, Me, PartnerReferralDetail, PartnerReferralRow, Profile, ProviderListing, ReferralDetail, ReferralSummary, Report,
} from './types';
import type { IssueInput, ProfileInput, ReportInput } from '@shared/fields';
import type { AiBrief, BriefOptions, ReferralPackage } from '@shared/referral';

export const keys = {
  me: ['me'] as const,
  profile: ['profile'] as const,
  issues: ['issues'] as const,
  referrals: ['referrals'] as const,
  referral: (id: string) => ['referrals', id] as const,
  report: (id: string) => ['reports', id] as const,
  providers: (params: Record<string, string>) => ['providers', params] as const,
  partnerReferrals: ['partner', 'referrals'] as const,
  partnerReferral: (id: string) => ['partner', 'referrals', id] as const,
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

// ---------------------------------------------------------------------------
// Confidential GBV Reporting and referrals (Phase 2)
// ---------------------------------------------------------------------------

export function useReport(id: string | null) {
  return useQuery({ queryKey: keys.report(id ?? ''), queryFn: () => api.get<Report>(`/reports/${id}`), enabled: !!id });
}

export function useSaveReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: ReportInput & { id?: string | null }) =>
      id ? api.put<Report>(`/reports/${id}`, body) : api.post<Report>('/reports', body),
    onSuccess: (r) => {
      qc.setQueryData(keys.report(r.id), r);
      qc.invalidateQueries({ queryKey: keys.issues });
    },
  });
}

export function useProviders(params: Record<string, string>, enabled = true) {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
  return useQuery({
    queryKey: keys.providers(clean),
    queryFn: () => api.get<ProviderListing[]>(`/providers?${new URLSearchParams(clean).toString()}`),
    enabled,
  });
}

export function useGenerateBriefs() {
  return useMutation({
    mutationFn: ({ reportId, ...body }: { reportId: string; providerId: string; fieldsShared?: string[] }) =>
      api.post<BriefOptions>(`/reports/${reportId}/briefs`, body),
  });
}

export interface PreviewInput {
  providerId: string;
  category: string;
  issueId: string;
  reportId?: string;
  fieldsShared?: string[];
}

export function usePreviewReferral() {
  return useMutation({
    mutationFn: (body: PreviewInput) =>
      api.post<{ package: ReferralPackage; fieldsShared: string[]; wordingVersion: string }>('/referrals/preview', body),
  });
}

export function useCreateReferral() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (
      body: PreviewInput & {
        fieldsShared: string[];
        wordingVersion: string;
        consent: true;
        briefVersion: 'NONE' | 'AI_ENHANCED' | 'STRUCTURED_ORIGINAL';
        aiBrief?: AiBrief;
        briefToken?: string;
      },
    ) => api.post<{ id: string; status: string; submissionMode: string }>('/referrals', body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.referrals });
      qc.invalidateQueries({ queryKey: keys.issues });
    },
  });
}

export function useReferral(id: string | undefined) {
  return useQuery({ queryKey: keys.referral(id ?? ''), queryFn: () => api.get<ReferralDetail>(`/referrals/${id}`), enabled: !!id });
}

export function useWithdrawReferral() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post<{ id: string; status: string }>(`/referrals/${id}/withdraw`),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.referrals }),
  });
}

export function usePartnerReferrals(status: string) {
  return useQuery({
    queryKey: [...keys.partnerReferrals, status],
    queryFn: () => api.get<PartnerReferralRow[]>(`/partner/referrals${status ? `?status=${status}` : ''}`),
  });
}

export function usePartnerReferral(id: string | undefined) {
  return useQuery({
    queryKey: keys.partnerReferral(id ?? ''),
    queryFn: () => api.get<PartnerReferralDetail>(`/partner/referrals/${id}`),
    enabled: !!id,
  });
}

export function usePartnerStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; status: string; messageToSurvivor?: string | null }) =>
      api.post<{ id: string; status: string }>(`/partner/referrals/${id}/status`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.partnerReferrals }),
  });
}
