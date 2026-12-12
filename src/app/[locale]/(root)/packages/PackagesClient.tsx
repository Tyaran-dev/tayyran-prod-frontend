'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight, MapPin } from 'lucide-react';
import Pagination from '@/app/components/blog/Pagination';
import TripCard from '@/app/components/website/home/TripsSection/TripCard';
import type { PackageDestination, PackageTrip } from '@/types/packages';

interface Props {
  destination: PackageDestination;
  trips: PackageTrip[];
  currentPage: number;
  totalPages: number;
  baseUrl: string;
}

export default function PackagesClient({
  destination,
  trips,
  currentPage,
  totalPages,
  baseUrl,
}: Props) {
  const locale = useLocale();
  const t = useTranslations('trips');

  return (
    <main className="min-h-screen bg-brand-bg" dir={t('dir')}>
      <section className="bg-gradient-to-br from-brand-navy via-brand-navy to-[#2a1f8f] px-4 py-14 text-white md:py-20">
        <div className="mx-auto max-w-7xl">
          <Link
            href={`/${locale}/packages`}
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-white/75 transition hover:text-white"
          >
            <ArrowRight className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
            {t('destinationTrips.back')}
          </Link>
          <div className="flex items-center gap-3 text-brand-amber">
            <MapPin className="h-5 w-5" />
            <span className="text-sm font-semibold">{t('destinations.eyebrow')}</span>
          </div>
          <h1 className="mb-4 mt-3 text-4xl font-extrabold md:text-5xl">
            {destination.name}
          </h1>
          {destination.description && (
            <p className="max-w-3xl leading-7 text-white/75">
              {destination.description}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-sm font-semibold text-brand-green">
              {t('grid.subtitle')}
            </p>
            <h2 className="text-3xl font-extrabold text-brand-navy">
              {t('heading')}
            </h2>
          </div>
          <p className="text-sm text-gray-500">
            {trips.length} {t('grid.tripsFound')}
          </p>
        </div>

        {trips.length === 0 ? (
          <p className="py-20 text-center text-gray-600">{t('noTrips')}</p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {trips.map((trip) => (
                <TripCard
                  key={trip.id}
                  id={trip.id}
                  title={trip.title}
                  destination={trip.acf.destination?.[0]?.name || destination.name}
                  price={String(trip.acf.price ?? '0')}
                  duration={String(trip.acf.duration ?? '0')}
                  rate={String(trip.acf.rate ?? '0')}
                  gallery={trip.acf.gallery ?? []}
                  featured={trip.acf.featured ?? []}
                  className="w-full"
                  t={(key) => t(key.replace(/^trips\./, ''))}
                />
              ))}
            </div>
            <div className="mt-8 flex justify-center">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                baseUrl={baseUrl}
              />
            </div>
          </>
        )}
      </section>
    </main>
  );
}
