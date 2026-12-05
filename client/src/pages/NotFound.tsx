import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <Layout>
      <div className="container max-w-xl py-20 text-center">
        <h1 className="text-3xl font-bold">{t('common.notFoundTitle')}</h1>
        <p className="mt-2 text-muted-foreground">{t('common.notFoundBody')}</p>
        <Button asChild className="mt-6">
          <Link to="/">{t('common.goHome')}</Link>
        </Button>
      </div>
    </Layout>
  );
}
