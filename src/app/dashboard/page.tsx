'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/src/contexts/AuthContext';
import Navbar from '@/src/components/Navbar';
import { tripsApi, citiesApi, Trip, City } from '@/src/lib/api';

export default function DashboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [popularCities, setPopularCities] = useState<City[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, authLoading, router]);

  const loadData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [tripsData, citiesData] = await Promise.all([
        tripsApi.getAll(true).catch(() => []),
        citiesApi.getPopular().catch(() => []),
      ]);
      setTrips(tripsData);
      setPopularCities(citiesData);
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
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

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Welcome to GlobeTrotter</h1>
            <p className="mt-2 text-gray-600">Plan your next adventure</p>
          </div>

          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div className="mb-8">
            <Link
              href="/trips/new"
              className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              + Plan New Trip
            </Link>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Recent Trips */}
            <div>
              <h2 className="mb-4 text-xl font-semibold text-gray-900">Your Recent Trips</h2>
              {trips.length === 0 ? (
                <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
                  <p className="text-gray-500">No trips yet. Create your first trip to get started!</p>
                  <Link
                    href="/trips/new"
                    className="mt-4 inline-block text-blue-600 hover:text-blue-700"
                  >
                    Create your first trip →
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {trips.slice(0, 5).map((trip) => (
                    <Link
                      key={trip.trip_id}
                      href={`/trips/${trip.trip_id}`}
                      className="block rounded-lg border border-gray-200 bg-white p-4 hover:border-blue-300 hover:shadow-md"
                    >
                      <h3 className="font-semibold text-gray-900">{trip.trip_name}</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {new Date(trip.start_date).toLocaleDateString()} -{' '}
                        {new Date(trip.end_date).toLocaleDateString()}
                      </p>
                      {trip.description && (
                        <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                          {trip.description}
                        </p>
                      )}
                    </Link>
                  ))}
                  {trips.length > 5 && (
                    <Link
                      href="/trips"
                      className="block text-center text-blue-600 hover:text-blue-700"
                    >
                      View all trips →
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Popular Cities */}
            <div>
              <h2 className="mb-4 text-xl font-semibold text-gray-900">Popular Destinations</h2>
              {popularCities.length === 0 ? (
                <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
                  <p className="text-gray-500">No popular cities available</p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {popularCities.slice(0, 6).map((city) => (
                    <div
                      key={city.city_id}
                      className="rounded-lg border border-gray-200 bg-white p-4"
                    >
                      <h3 className="font-semibold text-gray-900">{city.name}</h3>
                      <p className="text-sm text-gray-500">{city.country}</p>
                      {city.cost_index && (
                        <p className="mt-1 text-xs text-gray-400">
                          Cost index: {city.cost_index.toFixed(1)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

