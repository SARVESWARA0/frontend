'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/src/contexts/AuthContext';
import Navbar from '@/src/components/Navbar';
import { tripsApi, Trip } from '@/src/lib/api';

export default function MyTripsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      loadTrips();
    }
  }, [isAuthenticated, authLoading, router]);

  const loadTrips = async () => {
    setIsLoading(true);
    setError('');
    try {
      const tripsData = await tripsApi.getAll(true);
      setTrips(tripsData);
    } catch (err: any) {
      setError(err.message || 'Failed to load trips');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (tripId: string) => {
    if (!confirm('Are you sure you want to delete this trip?')) {
      return;
    }

    try {
      await tripsApi.delete(tripId);
      setTrips(trips.filter((trip) => trip.trip_id !== tripId));
    } catch (err: any) {
      alert(err.message || 'Failed to delete trip');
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
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Trips</h1>
              <p className="mt-2 text-gray-600">Manage your travel plans</p>
            </div>
            <Link
              href="/trips/new"
              className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              + New Trip
            </Link>
          </div>

          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {trips.length === 0 ? (
            <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
              <p className="text-gray-500">No trips yet. Create your first trip to get started!</p>
              <Link
                href="/trips/new"
                className="mt-4 inline-block text-blue-600 hover:text-blue-700"
              >
                Create your first trip →
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {trips.map((trip) => (
                <div
                  key={trip.trip_id}
                  className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900">{trip.trip_name}</h3>
                    <p className="mt-2 text-sm text-gray-500">
                      {new Date(trip.start_date).toLocaleDateString()} -{' '}
                      {new Date(trip.end_date).toLocaleDateString()}
                    </p>
                    {trip.description && (
                      <p className="mt-3 text-sm text-gray-600 line-clamp-3">
                        {trip.description}
                      </p>
                    )}
                    {trip.stops && trip.stops.length > 0 && (
                      <p className="mt-3 text-sm text-gray-500">
                        {trip.stops.length} stop{trip.stops.length !== 1 ? 's' : ''}
                      </p>
                    )}
                  </div>
                  <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/trips/${trip.trip_id}`}
                        className="text-sm font-medium text-blue-600 hover:text-blue-700"
                      >
                        View →
                      </Link>
                      <div className="flex gap-2">
                        <Link
                          href={`/trips/${trip.trip_id}/edit`}
                          className="text-sm text-gray-600 hover:text-gray-900"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(trip.trip_id)}
                          className="text-sm text-red-600 hover:text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

