import type {
  DestinationTripsResponse,
  PackageDestination,
  PackageTrip,
} from '@/types/packages';

const getApiBaseUrl = () => {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiBaseUrl) throw new Error('NEXT_PUBLIC_API_URL is not configured');
  return `${apiBaseUrl.replace(/\/+$/, '')}/tayyran-data`;
};

class PackageNotFoundError extends Error {}

async function fetchPackagesApi<T>(path: string): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    cache: 'no-store',
  });

  if (response.status === 404) {
    throw new PackageNotFoundError('Package resource not found');
  }
  if (!response.ok) {
    throw new Error(`Backend packages API error: ${response.status}`);
  }

  return response.json();
}

export async function getPackages(): Promise<PackageTrip[]> {
  return fetchPackagesApi<PackageTrip[]>('/packages');
}

export async function getDestinations(): Promise<PackageDestination[]> {
  return fetchPackagesApi<PackageDestination[]>('/destinations');
}

export async function getDestinationTrips(
  slug: string
): Promise<DestinationTripsResponse | null> {
  try {
    return await fetchPackagesApi<DestinationTripsResponse>(
      `/destinations/${encodeURIComponent(slug)}/trips`
    );
  } catch (error) {
    if (error instanceof PackageNotFoundError) return null;
    throw error;
  }
}

export async function getPackageById(id: string): Promise<PackageTrip | null> {
  try {
    return await fetchPackagesApi<PackageTrip>(
      `/trips/${encodeURIComponent(id)}`
    );
  } catch (error) {
    if (error instanceof PackageNotFoundError) return null;
    throw error;
  }
}
