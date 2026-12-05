import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <Layout>
      <div className="container max-w-xl py-16 sm:py-24"><div className="frost rounded-panel rounded-tl-blob p-10 text-center sm:p-14">
        <h1 className="text-3xl font-light">{t('common.notFoundTitle')}</h1>
        <p className="mt-2 text-muted-foreground">{t('common.notFoundBody')}</p>
        <Button asChild className="mt-6">
          <Link to="/">{t('common.goHome')}</Link>
        </Button>
      </div>
      </div>
    </Layout>
  );
}
