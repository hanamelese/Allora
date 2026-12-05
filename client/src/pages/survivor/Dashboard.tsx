import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Archive, ArchiveRestore, ChevronDown, EyeOff, FileText, FolderOpen, Info, Settings, UserRound, type LucideIcon, LayoutGrid, LogOut, Pencil, Plus, Send, Trash2, TriangleAlert } from 'lucide-react';
import { PROFILE_WITHHOLDABLE } from '@shared/fields';
import { Layout, PageHeader } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ProfileForm, profileDefaults } from '@/components/forms/ProfileForm';
import { IssueForm, issueDefaults } from '@/components/forms/IssueForm';
import { IssueSummary, ProfileSummary } from '@/components/Summaries';
import { FullPageLoader } from '@/components/Guards';
import { WithdrawButton } from '@/components/WithdrawDialog';
import { useToast } from '@/components/Toast';
import {
  useCreateIssue, useDeleteAccount, useDeleteIssue, useIssues, useLogout, useMe, useProfile, useReferrals,
  useSaveAnonymity, useSaveProfile, useUpdateIssue,
} from '@/lib/queries';
import type { AnonymityMap, CaseIssue } from '@/lib/types';
import { ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

const PROFILE_FIELD_LABEL_KEY: Record<(typeof PROFILE_WITHHOLDABLE)[number], string> = {
  city: 'city',
  fullName: 'fullName',
  ageRange: 'ageRange',
  safeContact: 'safeContactMethod',
  accessibilityNeeds: 'accessibilityNeeds',
};

type DashTab = 'profile' | 'anonymity' | 'issues' | 'reports' | 'referrals' | 'account';

function Section({ id, title, description, actions, children, corner = 'tl' }: { id: string; title: string; description?: string; actions?: React.ReactNode; children: React.ReactNode; corner?: 'tl' | 'br' }) {
  return (
    <section aria-labelledby={id}>
    <Card corner={corner}>
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <CardTitle id={id} className="text-xl">
            {title}
          </CardTitle>
          {description && <CardDescription className="mt-1">{description}</CardDescription>}
        </div>
        {actions}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
    </section>
  );
}

function AnonymityPanel({ value }: { value: AnonymityMap }) {
  const { t } = useTranslation();
  const toast = useToast();
  const save = useSaveAnonymity();
  const [local, setLocal] = useState<AnonymityMap>(value);
  useEffect(() => setLocal(value), [value]);
  const dirty = PROFILE_WITHHOLDABLE.some((k) => (local[k] ?? 'SHARE') !== (value[k] ?? 'SHARE'));

  const persist = (next: AnonymityMap) => {
    setLocal(next);
    save.mutate(next, { onSuccess: () => toast(t('dashboard.anonymitySaved')), onError: () => toast(t('common.errorGeneric'), 'error') });
  };
  const setAll = (v: 'SHARE' | 'WITHHOLD') => persist(Object.fromEntries(PROFILE_WITHHOLDABLE.map((k) => [k, v])));

  return (
    <Section
      id="anon-title"
      title={t('dashboard.anonymityTitle')}
      description={t('dashboard.anonymityIntro')}
      actions={
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setAll('SHARE')} disabled={save.isPending}>
            {t('dashboard.shareAll')}
          </Button>
          <Button size="sm" variant="rose" onClick={() => setAll('WITHHOLD')} disabled={save.isPending}>
            <EyeOff aria-hidden />
            {t('dashboard.withholdAll')}
          </Button>
        </div>
      }
    >
      <ul className="divide-y divide-border rounded-3xl border-[1.5px] border-border/80">
        {PROFILE_WITHHOLDABLE.map((k) => {
          const withheld = local[k] === 'WITHHOLD';
          const label = t(`fields.profile.${PROFILE_FIELD_LABEL_KEY[k]}.label`);
          return (
            <li key={k} className="flex items-center justify-between gap-4 px-4 py-3">
              <Label htmlFor={`anon-${k}`} className="font-medium">
                {label}
              </Label>
              <div className="flex items-center gap-3">
                <span className={cn('text-sm font-semibold', withheld ? 'text-rose-dark' : 'text-muted-foreground')}>
                  {withheld ? t('withhold.withhold') : t('withhold.share')}
                </span>
                <Switch
                  id={`anon-${k}`}
                  checked={withheld}
                  aria-label={t('withhold.aria', { field: label })}
                  onCheckedChange={(c) => setLocal((prev) => ({ ...prev, [k]: c ? 'WITHHOLD' : 'SHARE' }))}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex justify-end">
        <Button onClick={() => persist(local)} disabled={!dirty || save.isPending}>
          {save.isPending ? t('common.saving') : t('common.save')}
        </Button>
      </div>
    </Section>
  );
}

function IssueCard({ issue }: { issue: CaseIssue }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const update = useUpdateIssue();
  const del = useDeleteIssue();
  const [mode, setMode] = useState<'closed' | 'view' | 'edit'>('closed');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const archived = issue.status === 'ARCHIVED';

  return (
    <li className={cn('rounded-3xl border-[1.5px] border-border/80', archived ? 'bg-muted/50' : 'bg-surface')}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <button
          type="button"
          className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-2xl text-left"
          aria-expanded={mode !== 'closed'}
          onClick={() => setMode(mode === 'closed' ? 'view' : 'closed')}
        >
          <ChevronDown className={cn('size-5 shrink-0 transition-transform', mode !== 'closed' && 'rotate-180')} aria-hidden />
          <span className="min-w-0">
            <span className="block font-heading text-lg font-medium">{t(`options.issueType.${issue.issueType}`)}</span>
            <span className="block text-sm text-muted-foreground">{t('dashboard.recorded', { date: new Date(issue.createdAt).toLocaleDateString(i18n.language) })}</span>
          </span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          {issue.isOngoing && !archived && <Badge variant="rose">{t('dashboard.ongoing')}</Badge>}
          <Badge variant={archived ? 'muted' : 'success'}>{archived ? t('dashboard.archived') : t('dashboard.active')}</Badge>
        </div>
      </div>
      {mode !== 'closed' && (
        <div className="space-y-4 border-t border-border p-4">
          {mode === 'view' ? (
            <>
              <IssueSummary issue={issue} />
              <div className="flex flex-wrap gap-2">
                {!archived && (
                  <Button variant="outline" size="sm" onClick={() => setMode('edit')}>
                    <Pencil aria-hidden />
                    {t('common.edit')}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={update.isPending}
                  onClick={() =>
                    update.mutate(
                      { id: issue.id, status: archived ? 'ACTIVE' : 'ARCHIVED' },
                      { onSuccess: () => toast(archived ? t('dashboard.issueRestored') : t('dashboard.issueArchived')), onError: () => toast(t('common.errorGeneric'), 'error') },
                    )
                  }
                >
                  {archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
                  {archived ? t('common.restore') : t('common.archive')}
                </Button>
                <Button variant="dangerOutline" size="sm" onClick={() => setConfirmDelete(true)}>
                  <Trash2 aria-hidden />
                  {t('common.delete')}
                </Button>
              </div>
            </>
          ) : (
            <IssueForm
              defaults={issueDefaults(issue)}
              submitLabel={t('common.save')}
              saving={update.isPending}
              onCancel={() => setMode('view')}
              onSubmit={(v) =>
                update.mutate(
                  { id: issue.id, ...v },
                  {
                    onSuccess: () => {
                      toast(t('dashboard.issueSaved'));
                      setMode('view');
                    },
                    onError: () => toast(t('common.errorGeneric'), 'error'),
                  },
                )
              }
            />
          )}
        </div>
      )}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent closeLabel={t('common.close')}>
          <DialogHeader>
            <DialogTitle>{t('dashboard.deleteIssueTitle')}</DialogTitle>
            <DialogDescription>{t('dashboard.deleteIssueBody')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="danger"
              disabled={del.isPending}
              onClick={() =>
                del.mutate(issue.id, {
                  onSuccess: () => {
                    setConfirmDelete(false);
                    toast(t('dashboard.issueDeleted'));
                  },
                  onError: () => toast(t('common.errorGeneric'), 'error'),
                })
              }
            >
              <Trash2 aria-hidden />
              {t('dashboard.deleteIssueConfirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </li>
  );
}

function DeleteAccount() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const del = useDeleteAccount();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  return (
    <Section corner="br" id="acct-title" title={t('dashboard.accountTitle')} description={t('dashboard.accountBody')}>
      <Button variant="dangerOutline" onClick={() => setOpen(true)}>
        <Trash2 aria-hidden />
        {t('dashboard.deleteAccount')}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          setConfirmText('');
        }}
      >
        <DialogContent closeLabel={t('common.close')}>
          <DialogHeader>
            <span className="flex size-11 items-center justify-center rounded-full bg-danger-soft text-danger">
              <TriangleAlert className="size-6" aria-hidden />
            </span>
            <DialogTitle>{t('dashboard.deleteAccountTitle')}</DialogTitle>
            <DialogDescription>{t('dashboard.deleteAccountBody')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="confirm-delete">{t('dashboard.deleteAccountConfirmLabel')}</Label>
            <Input id="confirm-delete" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="danger"
              disabled={confirmText.trim() !== 'DELETE' || del.isPending}
              onClick={() =>
                del.mutate(undefined, {
                  onSuccess: () => {
                    try {
                      localStorage.clear();
                      sessionStorage.clear();
                    } catch {
                      /* ignore */
                    }
                    navigate('/', { replace: true });
                  },
                  onError: () => toast(t('common.errorGeneric'), 'error'),
                })
              }
            >
              {t('dashboard.deleteAccountConfirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Section>
  );
}

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: me } = useMe();
  const profileQ = useProfile();
  const issuesQ = useIssues();
  const referralsQ = useReferrals();
  const saveProfile = useSaveProfile();
  const createIssue = useCreateIssue();
  const logout = useLogout();
  const [editingProfile, setEditingProfile] = useState(false);
  const [addingIssue, setAddingIssue] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [aliasError, setAliasError] = useState<string | null>(null);
  const [params, setParams] = useSearchParams();

  if (!me || !profileQ.data || !issuesQ.data) return <FullPageLoader />;
  const profile = profileQ.data;
  const issues = issuesQ.data.filter((i) => showArchived || i.status === 'ACTIVE');
  const archivedCount = issuesQ.data.filter((i) => i.status === 'ARCHIVED').length;
  const reports = issuesQ.data.flatMap((i) => i.reports.map((r) => ({ ...r, issueType: i.issueType })));
  const referrals = referralsQ.data ?? [];
  const date = (s: string) => new Date(s).toLocaleDateString(i18n.language);
  const MENU: { value: DashTab; label: string; icon: LucideIcon; count?: number }[] = [
    { value: 'profile', label: 'dashboard.profileTitle', icon: UserRound },
    { value: 'anonymity', label: 'dashboard.anonymityTitle', icon: EyeOff },
    { value: 'issues', label: 'dashboard.issuesTitle', icon: FolderOpen, count: issuesQ.data.length - archivedCount },
    { value: 'reports', label: 'dashboard.reportsTitle', icon: FileText, count: reports.length },
    { value: 'referrals', label: 'dashboard.referralsTitle', icon: Send, count: referrals.length },
    { value: 'account', label: 'dashboard.accountTitle', icon: Settings },
  ];
  const requested = params.get('tab') as DashTab | null;
  const tab: DashTab = requested && MENU.some((m) => m.value === requested) ? requested : 'profile';

  return (
    <Layout dataEntry>
      <PageHeader
        title={t('dashboard.greeting', { alias: me.alias })}
        subtitle={t('dashboard.intro')}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/services">
                <LayoutGrid aria-hidden />
                {t('dashboard.goServices')}
              </Link>
            </Button>
            <Button variant="outline" onClick={() => logout.mutate(undefined, { onSettled: () => navigate('/', { replace: true }) })}>
              <LogOut aria-hidden />
              {t('common.signOut')}
            </Button>
          </div>
        }
      />
      <div className="container">
        <Tabs
          value={tab}
          onValueChange={(v) => setParams({ tab: v }, { replace: true })}
          orientation="vertical"
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8"
        >
          <aside className="min-w-0 lg:sticky lg:top-28">
            <TabsList
              aria-label={t('dashboard.title')}
              className="flex w-full flex-nowrap justify-start gap-1.5 overflow-x-auto rounded-[2rem] p-2 lg:flex-col lg:items-stretch lg:rounded-card lg:rounded-tl-blob lg:p-3 lg:pt-6"
            >
              {MENU.map((m) => (
                <TabsTrigger
                  key={m.value}
                  value={m.value}
                  className="min-h-12 shrink-0 justify-start gap-3 px-4 text-left lg:w-full lg:rounded-2xl lg:px-4 lg:py-3 [&_svg]:size-5"
                >
                  <m.icon aria-hidden />
                  <span className="whitespace-nowrap lg:flex-1">{t(m.label)}</span>
                  {m.count !== undefined && m.count > 0 && (
                    <span className="hidden min-w-6 rounded-full bg-primary px-2 text-center text-xs font-semibold leading-6 text-white lg:inline-block">
                      {m.count}
                    </span>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="mt-4 hidden lg:block">
              <div className="flex gap-3 rounded-3xl border-[1.5px] border-white/70 bg-panel-light/80 p-5 text-sm">
                <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <h2 className="mb-1 font-medium leading-snug">{t('dashboard.privacyTitle')}</h2>
                  <p className="text-muted-foreground">{t('dashboard.privacyBody')}</p>
                </div>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <TabsContent value="profile" className="mt-0">
            <Section
              id="profile-title"
              title={t('dashboard.profileTitle')}
              actions={
                !editingProfile && (
                  <Button variant="outline" size="sm" onClick={() => setEditingProfile(true)}>
                    <Pencil aria-hidden />
                    {t('common.edit')}
                  </Button>
                )
              }
            >
              {editingProfile ? (
                <ProfileForm
                  defaults={profileDefaults(profile, me.alias, me.preferredLanguage)}
                  showWithhold={false}
                  anonymityOverride={profile.anonymity}
                  submitLabel={t('common.save')}
                  saving={saveProfile.isPending}
                  serverError={aliasError}
                  onSubmit={(v) => {
                    setAliasError(null);
                    saveProfile.mutate(v, {
                      onSuccess: (p) => {
                        i18n.changeLanguage(p.preferredLanguage);
                        setEditingProfile(false);
                        toast(t('dashboard.profileSaved'));
                      },
                      onError: (err) =>
                        err instanceof ApiError && err.code === 'ALIAS_TAKEN' ? setAliasError(t('auth.aliasTaken')) : toast(t('common.errorGeneric'), 'error'),
                    });
                  }}
                />
              ) : (
                <ProfileSummary profile={profile} />
              )}
              {editingProfile && (
                <Button variant="ghost" className="mt-2" onClick={() => setEditingProfile(false)}>
                  {t('common.cancel')}
                </Button>
              )}
            </Section>
            </TabsContent>
            <TabsContent value="anonymity" className="mt-0">
              <AnonymityPanel value={profile.anonymity ?? {}} />
            </TabsContent>
            <TabsContent value="issues" className="mt-0">
            <Section
              corner="br"
              id="issues-title"
              title={t('dashboard.issuesTitle')}
              actions={
                <div className="flex flex-wrap items-center gap-3">
                  {archivedCount > 0 && (
                    <div className="flex items-center gap-2">
                      <Switch id="show-archived" checked={showArchived} onCheckedChange={setShowArchived} className="data-[state=checked]:bg-primary" />
                      <Label htmlFor="show-archived" className="text-sm font-medium">
                        {t('dashboard.showArchived')} ({archivedCount})
                      </Label>
                    </div>
                  )}
                  {!addingIssue && (
                    <Button size="sm" onClick={() => setAddingIssue(true)}>
                      <Plus aria-hidden />
                      {t('dashboard.addIssue')}
                    </Button>
                  )}
                </div>
              }
            >
              {addingIssue && (
                <div className="mb-6 rounded-3xl border-[1.5px] border-primary/30 p-4 sm:p-6">
                  <h3 className="mb-4 text-lg font-medium">{t('dashboard.newIssue')}</h3>
                  <IssueForm
                    defaults={issueDefaults()}
                    submitLabel={t('common.save')}
                    saving={createIssue.isPending}
                    onCancel={() => setAddingIssue(false)}
                    onSubmit={(v) =>
                      createIssue.mutate(v, {
                        onSuccess: () => {
                          toast(t('dashboard.issueSaved'));
                          setAddingIssue(false);
                        },
                        onError: () => toast(t('common.errorGeneric'), 'error'),
                      })
                    }
                  />
                </div>
              )}
              {issues.length === 0 ? (
                <p className="text-muted-foreground">{t('dashboard.noIssues')}</p>
              ) : (
                <ul className="space-y-3">
                  {issues.map((i) => (
                    <IssueCard key={i.id} issue={i} />
                  ))}
                </ul>
              )}
            </Section>
            </TabsContent>
            <TabsContent value="reports" className="mt-0">
            <Section id="reports-title" title={t('dashboard.reportsTitle')}>
              {reports.length === 0 ? (
                <div className="flex items-start gap-3 rounded-2xl bg-muted/60 p-4 text-muted-foreground">
                  <FileText className="size-5 shrink-0" aria-hidden />
                  <p>{t('dashboard.noReports')}</p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {reports.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-[1.5px] border-border/80 px-4 py-3">
                      <span>
                        <span className="font-semibold">{t(`options.issueType.${r.issueType}`)}</span>
                        <span className="ml-2 text-sm text-muted-foreground">{date(r.createdAt)}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <Badge variant={r.status === 'DRAFT' ? 'muted' : 'default'}>{t(`reportStatus.${r.status}`)}</Badge>
                        {r.status !== 'REFERRED' && (
                          <Button asChild size="sm" variant="outline">
                            <Link to={`/report?reportId=${r.id}`}>{t('dashboard.continueReport')}</Link>
                          </Button>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
            </TabsContent>
            <TabsContent value="referrals" className="mt-0">
            <Section corner="br" id="referrals-title" title={t('dashboard.referralsTitle')}>
              {referrals.length === 0 ? (
                <div className="flex items-start gap-3 rounded-2xl bg-muted/60 p-4 text-muted-foreground">
                  <Send className="size-5 shrink-0" aria-hidden />
                  <p>{t('dashboard.noReferrals')}</p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {referrals.map((r) => (
                    <li key={r.id} className="space-y-2 rounded-2xl border-[1.5px] border-border/80 px-4 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold">{r.provider.name}</span>
                        <Badge variant={r.status === 'WITHDRAWN' ? 'muted' : 'default'}>{t(`referralStatus.${r.status}`)}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {t(`options.serviceCategory.${r.category}`)} · {date(r.createdAt)}
                      </p>
                      {r.latestUpdate?.messageToSurvivor && (
                        <p className="rounded-2xl bg-muted/60 px-3 py-2 text-sm">
                          <span className="font-semibold">{t('dashboard.latestResponse')}:</span> {r.latestUpdate.messageToSurvivor}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-3">
                        <Button asChild variant="link" size="sm" className="px-0">
                          <Link to={`/referrals/${r.id}`}>{t('dashboard.view')}</Link>
                        </Button>
                        {r.status !== 'WITHDRAWN' && <WithdrawButton referralId={r.id} providerName={r.provider.name} size="sm" />}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
            </TabsContent>
            <TabsContent value="account" className="mt-0">
              <DeleteAccount />
            </TabsContent>
            <div className="mt-6 lg:hidden">
              <div className="flex gap-3 rounded-full rounded-bl-3xl border-[1.5px] border-white/70 bg-panel-light/80 px-6 py-5 sm:rounded-[2.5rem]">
                <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <h2 className="mb-1 font-medium leading-snug">{t('dashboard.privacyTitle')}</h2>
                  <p className="text-muted-foreground">{t('dashboard.privacyBody')}</p>
                </div>
              </div>
            </div>
          </div>
        </Tabs>
      </div>
    </Layout>
  );
}
