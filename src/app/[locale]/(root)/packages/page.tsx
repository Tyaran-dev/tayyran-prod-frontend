import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { MapPin, ArrowUpLeft } from 'lucide-react';
import { getDestinations } from '@/lib/packages';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'trips' });

  return {
    title: t('destinations.title'),
    description: t('destinations.description'),
  };
}

export default async function PackagesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [destinations, t] = await Promise.all([
    getDestinations(),
    getTranslations({ locale, namespace: 'trips' }),
  ]);
  const isRtl = locale === 'ar';

  return (
    <main className="min-h-screen bg-brand-bg" dir={isRtl ? 'rtl' : 'ltr'}>
      <section className="bg-gradient-to-br from-brand-navy via-brand-navy to-[#2a1f8f] px-4 py-16 text-white md:py-24">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-brand-amber">
            {t('destinations.eyebrow')}
          </p>
          <h1 className="mb-4 text-4xl font-extrabold md:text-6xl">
            {t('destinations.title')}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-white/75">
            {t('destinations.description')}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-sm font-semibold text-brand-green">
              {t('destinations.eyebrow')}
            </p>
            <h2 className="text-3xl font-extrabold text-brand-navy">
              {t('destinations.gridTitle')}
            </h2>
          </div>
          <p className="text-sm text-gray-500">
            {destinations.length} {t('destinations.destinationCount')}
          </p>
        </div>

        {destinations.length === 0 ? (
          <p className="py-20 text-center text-gray-600">
            {t('destinations.empty')}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {destinations.map((destination) => (
              <Link
                key={destination.term_id}
                href={`/${locale}/packages/${encodeURIComponent(destination.slug)}`}
                className="group overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-brand-green to-brand-navy">
                  {destination.image ? (
                    <Image
                      src={destination.image}
                      alt={destination.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <MapPin className="h-14 w-14 text-white/70" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
                    <h3 className="text-2xl font-bold">{destination.name}</h3>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur transition group-hover:bg-white group-hover:text-brand-navy">
                      <ArrowUpLeft className="h-5 w-5" />
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 p-5">
                  <p className="line-clamp-2 text-sm leading-6 text-gray-600">
                    {destination.description || destination.name}
                  </p>
                  <span className="shrink-0 rounded-full bg-brand-green/10 px-3 py-1 text-xs font-semibold text-brand-green">
                    {destination.tripCount ?? destination.count ?? 0}{' '}
                    {t('destinations.trips')}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
