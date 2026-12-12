import TripDetailClient from './TripDetailClient';
import { getPackageById } from '@/lib/packages';

export default async function TripDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { id } = await params;
  const trip = await getPackageById(id);

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-[#F8FAFC]">
        <div className="max-w-2xl rounded-3xl border border-gray-200 bg-white p-10 shadow-lg text-center">
          <h1 className="text-3xl font-bold text-[#016733] mb-4">الرحلة غير موجودة</h1>
          <p className="text-gray-600">لم نتمكن من العثور على تفاصيل هذه الرحلة. الرجاء العودة للمحاولة مرة أخرى.</p>
        </div>
      </div>
    );
  }

  return <TripDetailClient trip={trip} />;
}
