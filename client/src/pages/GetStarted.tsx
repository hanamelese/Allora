import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { KeyRound, Lock } from 'lucide-react';
import { aliasSchema, passcodeSchema, LANGUAGES } from '@shared/fields';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { VoiceField, fieldAria } from '@/components/VoiceField';
import { ChoiceRadios, errorText } from '@/components/form';
import { FullPageLoader } from '@/components/Guards';
import { useLogin, useMe, useRegister } from '@/lib/queries';
import { ApiError } from '@/lib/api';

const createSchema = z
  .object({ alias: aliasSchema, passcode: passcodeSchema, passcodeConfirm: z.string(), preferredLanguage: z.enum(LANGUAGES) })
  .refine((v) => v.passcode === v.passcodeConfirm, { path: ['passcodeConfirm'], message: 'mismatch' });
const signInSchema = z.object({ alias: z.string().trim().min(1), passcode: z.string().min(1) });

function CreateForm() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const register = useRegister();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof createSchema>>({
    resolver: zodResolver(createSchema),
    defaultValues: { alias: '', passcode: '', passcodeConfirm: '', preferredLanguage: i18n.language === 'am' ? 'am' : 'en' },
  });
  const e = form.formState.errors;

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={form.handleSubmit(({ passcodeConfirm: _c, ...body }) => {
        setServerError(null);
        register.mutate(body, {
          onSuccess: () => {
            i18n.changeLanguage(body.preferredLanguage);
            navigate('/onboarding');
          },
          onError: (err) => setServerError(err instanceof ApiError && err.code === 'ALIAS_TAKEN' ? t('auth.aliasTaken') : t('common.errorGeneric')),
        });
      })}
    >
      <VoiceField id="c-alias" label={t('auth.alias')} help={t('auth.aliasHelp')} required error={errorText(t, e.alias)}>
        <Input {...fieldAria('c-alias', t('auth.aliasHelp'), e.alias?.message)} autoComplete="off" autoCapitalize="off" {...form.register('alias')} />
      </VoiceField>
      <VoiceField id="c-pass" kind="choice" label={t('auth.passcode')} help={t('auth.passcodeHelp')} required error={errorText(t, e.passcode)}>
        <Input type="password" {...fieldAria('c-pass', t('auth.passcodeHelp'), e.passcode?.message)} autoComplete="new-password" {...form.register('passcode')} />
      </VoiceField>
      <VoiceField id="c-pass2" kind="choice" label={t('auth.passcodeConfirm')} help={t('auth.passcodeConfirmHelp')} required error={e.passcodeConfirm ? t('auth.passcodeMismatch') : undefined}>
        <Input type="password" {...fieldAria('c-pass2', t('auth.passcodeConfirmHelp'), e.passcodeConfirm?.message)} autoComplete="new-password" {...form.register('passcodeConfirm')} />
      </VoiceField>
      <VoiceField id="c-lang" group kind="choice" label={t('auth.language')} help={t('auth.languageHelp')} required>
        <Controller
          control={form.control}
          name="preferredLanguage"
          render={({ field }) => (
            <ChoiceRadios
              idPrefix="c-lang"
              value={field.value}
              onChange={(v) => {
                field.onChange(v);
                i18n.changeLanguage(v);
              }}
              options={LANGUAGES.map((l) => ({ value: l, label: t(`options.language.${l}`) }))}
            />
          )}
        />
      </VoiceField>
      {serverError && (
        <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 font-medium text-danger">
          {serverError}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={register.isPending}>
        <KeyRound aria-hidden />
        {register.isPending ? t('common.loading') : t('auth.create')}
      </Button>
    </form>
  );
}

function SignInForm() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const login = useLogin();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof signInSchema>>({ resolver: zodResolver(signInSchema), defaultValues: { alias: '', passcode: '' } });
  const e = form.formState.errors;
  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={form.handleSubmit((body) => {
        setServerError(null);
        login.mutate(body, {
          onSuccess: (me) => {
            i18n.changeLanguage(me.preferredLanguage);
            navigate(me.onboarded ? '/services' : '/onboarding');
          },
          onError: (err) => setServerError(err instanceof ApiError && err.status === 401 ? t('auth.invalid') : t('common.errorGeneric')),
        });
      })}
    >
      <VoiceField id="s-alias" label={t('auth.alias')} help={t('auth.aliasHelp')} required error={errorText(t, e.alias)}>
        <Input {...fieldAria('s-alias', t('auth.aliasHelp'), e.alias?.message)} autoComplete="off" autoCapitalize="off" {...form.register('alias')} />
      </VoiceField>
      <VoiceField id="s-pass" kind="choice" label={t('auth.passcode')} required error={errorText(t, e.passcode)}>
        <Input type="password" {...fieldAria('s-pass', undefined, e.passcode?.message)} autoComplete="current-password" {...form.register('passcode')} />
      </VoiceField>
      {serverError && (
        <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 font-medium text-danger">
          {serverError}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={login.isPending}>
        {login.isPending ? t('common.loading') : t('auth.signIn')}
      </Button>
    </form>
  );
}

export default function GetStarted() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const { data: me, isLoading } = useMe();
  if (isLoading) return <FullPageLoader />;
  if (me?.role === 'SURVIVOR') return <Navigate to={me.onboarded ? '/services' : '/onboarding'} replace />;

  return (
    <Layout dataEntry>
      <div className="container max-w-xl py-10">
        <Card>
          <CardHeader className="items-center text-center">
            <span className="mb-2 flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Lock className="size-7" aria-hidden />
            </span>
            <h1 className="text-3xl font-light">{t('auth.title')}</h1>
            <p className="text-muted-foreground">{t('auth.subtitle')}</p>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={params.get('mode') === 'signin' ? 'signin' : 'create'}>
              <TabsList className="mb-2 grid w-full grid-cols-2">
                <TabsTrigger value="create">{t('auth.createTab')}</TabsTrigger>
                <TabsTrigger value="signin">{t('auth.signInTab')}</TabsTrigger>
              </TabsList>
              <TabsContent value="create">
                <CreateForm />
              </TabsContent>
              <TabsContent value="signin">
                <SignInForm />
              </TabsContent>
            </Tabs>
            <p className="mt-6 text-center text-sm text-muted-foreground">{t('auth.privacyNote')}</p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
