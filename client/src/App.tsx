import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ToastProvider } from '@/components/Toast';
import { AssistantProvider } from '@/components/assistantContext';
import { FullPageLoader, RequireRole } from '@/components/Guards';
import Landing from '@/pages/Landing';
const GetStarted = lazy(() => import('@/pages/GetStarted'));
const StaffLogin = lazy(() => import('@/pages/StaffLogin'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const Onboarding = lazy(() => import('@/pages/survivor/Onboarding'));
const ServiceHub = lazy(() => import('@/pages/survivor/ServiceHub'));
const Dashboard = lazy(() => import('@/pages/survivor/Dashboard'));
const ReportWizard = lazy(() => import('@/pages/survivor/ReportWizard'));
const Connect = lazy(() => import('@/pages/survivor/Connect'));
const ReferralDetail = lazy(() => import('@/pages/survivor/ReferralDetail'));
const PartnerRegister = lazy(() => import('@/pages/partner/PartnerRegister'));
const PartnerInbox = lazy(() => import('@/pages/partner/PartnerInbox'));
const PartnerReferralDetail = lazy(() => import('@/pages/partner/PartnerReferralDetail'));
const PartnerListing = lazy(() => import('@/pages/partner/PartnerListing'));
const AdminQueue = lazy(() => import('@/pages/admin/AdminQueue'));
const AdminManualReferrals = lazy(() => import('@/pages/admin/AdminManualReferrals'));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

const survivor = (el: JSX.Element, requireOnboarded = true) => (
  <RequireRole role="SURVIVOR" requireOnboarded={requireOnboarded}>
    {el}
  </RequireRole>
);
const partner = (el: JSX.Element) => <RequireRole role="PROVIDER_STAFF">{el}</RequireRole>;
const admin = (el: JSX.Element) => <RequireRole role="ADMIN">{el}</RequireRole>;

/** Routes (SDS §11.1). */
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={300}>
          <ToastProvider>
            <AssistantProvider>
              <BrowserRouter>
                <Suspense fallback={<FullPageLoader />}>
                <Routes>
                  {/* Public */}
                  <Route path="/" element={<Landing />} />
                  <Route path="/get-started" element={<GetStarted />} />
                  <Route path="/partner/register" element={<PartnerRegister />} />
                  {/* Survivor */}
                  <Route path="/onboarding" element={survivor(<Onboarding />, false)} />
                  <Route path="/services" element={survivor(<ServiceHub />)} />
                  <Route path="/dashboard" element={survivor(<Dashboard />)} />
                  <Route path="/report" element={survivor(<ReportWizard />)} />
                  <Route path="/connect/:category" element={survivor(<Connect />)} />
                  <Route path="/referrals/:id" element={survivor(<ReferralDetail />)} />
                  {/* Partner */}
                  <Route path="/partner/login" element={<StaffLogin role="PROVIDER_STAFF" />} />
                  <Route path="/partner" element={partner(<PartnerInbox />)} />
                  <Route path="/partner/referrals/:id" element={partner(<PartnerReferralDetail />)} />
                  <Route path="/partner/listing" element={partner(<PartnerListing />)} />
                  {/* Admin */}
                  <Route path="/admin/login" element={<StaffLogin role="ADMIN" />} />
                  <Route path="/admin" element={admin(<AdminQueue />)} />
                  <Route path="/admin/manual-referrals" element={admin(<AdminManualReferrals />)} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
                </Suspense>
              </BrowserRouter>
            </AssistantProvider>
          </ToastProvider>
        </TooltipProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}
