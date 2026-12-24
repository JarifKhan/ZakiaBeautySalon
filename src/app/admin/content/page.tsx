import { Suspense } from 'react';
import { connection } from 'next/server';
import { getStorefrontContent } from '@/lib/services/content';
import { ContentAdminView } from '@/components/admin/ContentAdminView';

async function ContentManagerBody() {
  await connection();
  const content = await getStorefrontContent();
  return <ContentAdminView initialContent={content} />;
}

export default function AdminContentPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-zinc-500">
          Loading storefront content manager...
        </div>
      }
    >
      <ContentManagerBody />
    </Suspense>
  );
}
