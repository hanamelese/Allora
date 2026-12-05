import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/Toast';
import { useWithdrawReferral } from '@/lib/queries';

/** Withdraw consent for one referral (SDS §7.7). States that withdrawal cannot undo what was already seen. */
export function WithdrawButton({ referralId, providerName, size }: { referralId: string; providerName: string; size?: 'sm' | 'default' }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const withdraw = useWithdrawReferral();
  return (
    <>
      <Button variant="dangerOutline" size={size} onClick={() => setOpen(true)}>
        <Undo2 aria-hidden />
        {t('referralDetail.withdraw')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent closeLabel={t('common.close')}>
          <DialogHeader>
            <DialogTitle>{t('referralDetail.withdrawTitle', { provider: providerName })}</DialogTitle>
            <DialogDescription>{t('referralDetail.withdrawNote')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="danger"
              disabled={withdraw.isPending}
              onClick={() =>
                withdraw.mutate(referralId, {
                  onSuccess: () => {
                    setOpen(false);
                    toast(t('referralDetail.withdrawn'), 'success');
                  },
                  onError: () => toast(t('common.errorGeneric'), 'error'),
                })
              }
            >
              {t('referralDetail.withdrawConfirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
