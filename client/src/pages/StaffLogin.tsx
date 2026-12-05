import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, ShieldHalf } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { VoiceField, fieldAria } from '@/components/VoiceField';
import { errorText } from '@/components/form';
import { FullPageLoader } from '@/components/Guards';
import { useLogin, useLogout, useMe } from '@/lib/queries';
import { ApiError } from '@/lib/api';

const schema = z.object({ email: z.string().trim().email(), password: z.string().min(1) });

/** Staff sign-in for PROVIDER_STAFF (/partner/login) and ADMIN (/admin/login). */
export default function StaffLogin({ role }: { role: 'PROVIDER_STAFF' | 'ADMIN' }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: me, isLoading } = useMe();
  const login = useLogin();
  const logout = useLogout();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });
  const e = form.formState.errors;
  const isAdmin = role === 'ADMIN';
  const home = isAdmin ? '/admin' : '/partner';

  if (isLoading) return <FullPageLoader />;
  if (me?.role === role) return <Navigate to={home} replace />;

  return (
    <Layout>
      <div className="container max-w-lg py-12">
        <Card>
          <CardHeader className="items-center text-center">
            <span className="mb-2 flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-dark">
              {isAdmin ? <ShieldHalf className="size-7" aria-hidden /> : <Building2 className="size-7" aria-hidden />}
            </span>
            <h1 className="text-3xl font-light">{isAdmin ? t('staffLogin.adminTitle') : t('staffLogin.partnerTitle')}</h1>
            <p className="text-muted-foreground">{isAdmin ? t('staffLogin.adminSubtitle') : t('staffLogin.partnerSubtitle')}</p>
          </CardHeader>
          <CardContent>
            <form
              noValidate
              className="space-y-6"
              onSubmit={form.handleSubmit((body) => {
                setServerError(null);
                login.mutate(body, {
                  onSuccess: (user) => {
                    if (user.role !== role) {
                      setServerError(t('staffLogin.wrongRole'));
                      logout.mutate();
                      return;
                    }
                    navigate(home, { replace: true });
                  },
                  onError: (err) => setServerError(err instanceof ApiError && err.status === 401 ? t('staffLogin.invalid') : t('common.errorGeneric')),
                });
              })}
            >
              <VoiceField id="st-email" label={t('staffLogin.email')} help={t('staffLogin.emailHelp')} required error={errorText(t, e.email)}>
                <Input type="email" {...fieldAria('st-email', t('staffLogin.emailHelp'), e.email?.message)} autoComplete="username" {...form.register('email')} />
              </VoiceField>
              <VoiceField id="st-pass" kind="choice" label={t('staffLogin.password')} help={t('staffLogin.passwordHelp')} required error={errorText(t, e.password)}>
                <Input type="password" {...fieldAria('st-pass', t('staffLogin.passwordHelp'), e.password?.message)} autoComplete="current-password" {...form.register('password')} />
              </VoiceField>
              {serverError && (
                <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 font-medium text-danger">
                  {serverError}
                </p>
              )}
              <Button type="submit" size="lg" className="w-full" disabled={login.isPending}>
                {login.isPending ? t('common.loading') : t('staffLogin.signIn')}
              </Button>
            </form>
            {!isAdmin && (
              <p className="mt-6 text-center text-muted-foreground">
                {t('staffLogin.registerPrompt')}{' '}
                <Link to="/partner/register" className="font-semibold text-primary underline-offset-2 hover:underline">
                  {t('landing.partnerCta')}
                </Link>
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
