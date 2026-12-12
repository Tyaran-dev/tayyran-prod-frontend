import { notFound } from 'next/navigation';
import PackagesClient from '../PackagesClient';
import { getDestinationTrips } from '@/lib/packages';

const PAGE_SIZE = 12;

export default async function DestinationTripsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ locale, slug }, query] = await Promise.all([params, searchParams]);
  const result = await getDestinationTrips(slug);
  if (!result) notFound();

  const requestedPage = Number(query.page || 1);
  const requestedPageNumber =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const totalPages = Math.max(1, Math.ceil(result.trips.length / PAGE_SIZE));
  const currentPage = Math.min(requestedPageNumber, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const trips = result.trips.slice(start, start + PAGE_SIZE);

  return (
    <PackagesClient
      destination={result.destination}
      trips={trips}
      currentPage={Math.min(currentPage, totalPages)}
      totalPages={totalPages}
      baseUrl={`/${locale}/packages/${encodeURIComponent(slug)}`}
    />
  );
}
