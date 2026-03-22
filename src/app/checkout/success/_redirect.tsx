'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

export default function AutoRedirect() {
  const router  = useRouter();
  const t = useTranslations('checkout');
  const [secs, setSecs] = useState(10);

  useEffect(() => {
    const id = setInterval(() => {
      setSecs((s) => {
        if (s <= 1) {
          clearInterval(id);
          router.push('/dashboard');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [router]);

  return (
    <p className="mt-6 text-xs text-gray-400">
      {t('redirecting', { seconds: secs })}
    </p>
  );
}
