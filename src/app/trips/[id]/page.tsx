'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/src/contexts/AuthContext';
import Navbar from '@/src/components/Navbar';
import BudgetBreakdown from '@/src/components/BudgetBreakdown';
import { tripsApi, Trip } from '@/src/lib/api';

export default function TripViewPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const tripId = params?.id as string;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated && tripId) {
      loadTrip();
    }
  }, [isAuthenticated, authLoading, tripId, router]);

  const loadTrip = async () => {
    setIsLoading(true);
    setError('');
    try {
      const tripData = await tripsApi.getById(tripId, true);
      setTrip(tripData);
    } catch (err: any) {
      setError(err.message || 'Failed to load trip');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <>
        <Navbar />
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-lg">Loading...</div>
        </div>
      </>
    );
  }

  if (error || !trip) {
    return (
      <>
        <Navbar />
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <p className="text-red-600">{error || 'Trip not found'}</p>
            <Link href="/trips" className="mt-4 text-blue-600 hover:text-blue-700">
              Back to trips
            </Link>
          </div>
        </div>
      </>
    );
  }

  const sortedStops = trip.stops
    ? [...trip.stops].sort((a, b) => a.order_index - b.order_index)
    : [];

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link href="/trips" className="text-blue-600 hover:text-blue-700">
              ← Back to trips
            </Link>
          </div>

          <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{trip.trip_name}</h1>
                <p className="mt-2 text-gray-600">
                  {new Date(trip.start_date).toLocaleDateString()} -{' '}
                  {new Date(trip.end_date).toLocaleDateString()}
                </p>
                {trip.description && (
                  <p className="mt-4 text-gray-700">{trip.description}</p>
                )}
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/trips/${tripId}/edit`}
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Edit Trip
                </Link>
              </div>
            </div>
          </div>

          {sortedStops.length === 0 ? (
            <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
              <p className="text-gray-500">No stops added yet.</p>
              <Link
                href={`/trips/${tripId}/edit`}
                className="mt-4 inline-block text-blue-600 hover:text-blue-700"
              >
                Add stops to your trip →
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold text-gray-900">Itinerary</h2>
              {sortedStops.map((stop, index) => (
                <div
                  key={stop.stop_id}
                  className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        {index + 1}. {stop.city.name}, {stop.city.country}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {new Date(stop.start_date).toLocaleDateString()} -{' '}
                        {new Date(stop.end_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {stop.activities && stop.activities.length > 0 ? (
                    <div className="mt-4">
                      <h4 className="mb-2 text-sm font-medium text-gray-700">Activities</h4>
                      <ul className="space-y-2">
                        {stop.activities.map((activity) => (
                          <li
                            key={activity.trip_activity_id}
                            className="flex items-center justify-between rounded border border-gray-100 bg-gray-50 p-3"
                          >
                            <div>
                              <span className="font-medium text-gray-900">{activity.name}</span>
                              <span className="ml-2 text-sm text-gray-500">
                                {new Date(activity.scheduled_date).toLocaleDateString()}
                              </span>
                            </div>
                            {activity.custom_cost && (
                              <span className="text-sm font-medium text-gray-700">
                                ${activity.custom_cost}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-gray-500">No activities added yet</p>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <BudgetBreakdown tripId={tripId} trip={trip} />
          </div>

          <div className="mt-8">
            <Link
              href={`/trips/${tripId}/edit`}
              className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Edit Itinerary
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

