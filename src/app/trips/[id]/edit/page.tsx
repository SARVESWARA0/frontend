'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/src/contexts/AuthContext';
import Navbar from '@/src/components/Navbar';
import { tripsApi, citiesApi, stopsApi, activitiesApi, Trip, City, Stop, Activity, ActivityItem } from '@/src/lib/api';

export default function EditTripPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const tripId = params?.id as string;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [stops, setStops] = useState<Stop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // City search state
  const [citySearchQuery, setCitySearchQuery] = useState('');
  const [citySearchResults, setCitySearchResults] = useState<City[]>([]);
  const [isSearchingCities, setIsSearchingCities] = useState(false);
  const [showCitySearch, setShowCitySearch] = useState(false);

  // Activity state
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [availableActivities, setAvailableActivities] = useState<ActivityItem[]>([]);
  const [isLoadingActivities, setIsLoadingActivities] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated && tripId) {
      loadTrip();
    }
  }, [isAuthenticated, authLoading, tripId, router]);

  useEffect(() => {
    if (citySearchQuery.length > 2) {
      const timer = setTimeout(() => {
        searchCities(citySearchQuery);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setCitySearchResults([]);
    }
  }, [citySearchQuery]);

  const loadTrip = async () => {
    setIsLoading(true);
    setError('');
    try {
      const tripData = await tripsApi.getById(tripId, true);
      setTrip(tripData);
      setStops(tripData.stops ? [...tripData.stops].sort((a, b) => a.order_index - b.order_index) : []);
    } catch (err: any) {
      setError(err.message || 'Failed to load trip');
    } finally {
      setIsLoading(false);
    }
  };

  const searchCities = async (query: string) => {
    setIsSearchingCities(true);
    try {
      const results = await citiesApi.search(query);
      setCitySearchResults(results);
    } catch (err: any) {
      console.error('City search failed:', err);
    } finally {
      setIsSearchingCities(false);
    }
  };

  const handleAddStop = async (city: City) => {
    if (!trip) return;

    try {
      const newStop = await stopsApi.add(tripId, {
        city_id: city.city_id,
        start_date: trip.start_date,
        end_date: trip.end_date,
        order_index: stops.length,
      });
      setStops([...stops, newStop]);
      setCitySearchQuery('');
      setCitySearchResults([]);
      setShowCitySearch(false);
    } catch (err: any) {
      alert(err.message || 'Failed to add stop');
    }
  };

  const handleRemoveStop = async (stopId: string) => {
    if (!confirm('Are you sure you want to remove this stop?')) return;

    try {
      await stopsApi.delete(tripId, stopId);
      setStops(stops.filter((stop) => stop.stop_id !== stopId));
    } catch (err: any) {
      alert(err.message || 'Failed to remove stop');
    }
  };

  const handleUpdateStopDates = async (stopId: string, startDate: string, endDate: string) => {
    try {
      await stopsApi.update(tripId, stopId, { start_date: startDate, end_date: endDate });
      setStops(
        stops.map((stop) =>
          stop.stop_id === stopId ? { ...stop, start_date: startDate, end_date: endDate } : stop
        )
      );
    } catch (err: any) {
      alert(err.message || 'Failed to update stop dates');
    }
  };

  const handleLoadActivities = async (stopId: string, cityId: string) => {
    setSelectedStopId(stopId);
    setIsLoadingActivities(true);
    try {
      const activities = await activitiesApi.getByCity(cityId);
      setAvailableActivities(activities);
    } catch (err: any) {
      console.error('Failed to load activities:', err);
      setAvailableActivities([]);
    } finally {
      setIsLoadingActivities(false);
    }
  };

  const handleAddActivity = async (stopId: string, activityId: string) => {
    try {
      const newActivity = await activitiesApi.addToStop(tripId, stopId, activityId);
      setStops(
        stops.map((stop) =>
          stop.stop_id === stopId
            ? {
                ...stop,
                activities: [...(stop.activities || []), newActivity],
              }
            : stop
        )
      );
    } catch (err: any) {
      alert(err.message || 'Failed to add activity');
    }
  };

  const handleUpdateActivityCost = async (stopId: string, activityId: string, cost: number) => {
    try {
      await activitiesApi.update(tripId, activityId, { custom_cost: cost });
      setStops(
        stops.map((stop) =>
          stop.stop_id === stopId
            ? {
                ...stop,
                activities: stop.activities?.map((act) =>
                  act.trip_activity_id === activityId ? { ...act, custom_cost: cost } : act
                ),
              }
            : stop
        )
      );
    } catch (err: any) {
      alert(err.message || 'Failed to update activity cost');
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

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link href={`/trips/${tripId}`} className="text-blue-600 hover:text-blue-700">
              ← Back to trip
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Edit Trip: {trip.trip_name}</h1>
          </div>

          {/* Add Stop Section */}
          <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold text-gray-900">Add Stop</h2>
            <div className="relative">
              <input
                type="text"
                placeholder="Search for a city..."
                value={citySearchQuery}
                onChange={(e) => {
                  setCitySearchQuery(e.target.value);
                  setShowCitySearch(true);
                }}
                onFocus={() => setShowCitySearch(true)}
                className="w-full rounded-md border border-gray-300 px-4 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
              />
              {showCitySearch && citySearchResults.length > 0 && (
                <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white shadow-lg">
                  {citySearchResults.map((city) => (
                    <button
                      key={city.city_id}
                      onClick={() => handleAddStop(city)}
                      className="block w-full px-4 py-2 text-left hover:bg-gray-100"
                    >
                      <div className="font-medium text-gray-900">{city.name}</div>
                      <div className="text-sm text-gray-500">{city.country}</div>
                    </button>
                  ))}
                </div>
              )}
              {isSearchingCities && (
                <div className="mt-2 text-sm text-gray-500">Searching...</div>
              )}
            </div>
          </div>

          {/* Stops List */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-gray-900">Stops</h2>
            {stops.length === 0 ? (
              <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
                <p className="text-gray-500">No stops added yet. Search and add a city above.</p>
              </div>
            ) : (
              stops.map((stop, index) => (
                <div
                  key={stop.stop_id}
                  className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900">
                        {index + 1}. {stop.city.name}, {stop.city.country}
                      </h3>
                      <div className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Start Date
                          </label>
                          <input
                            type="date"
                            value={stop.start_date}
                            onChange={(e) =>
                              handleUpdateStopDates(stop.stop_id, e.target.value, stop.end_date)
                            }
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            End Date
                          </label>
                          <input
                            type="date"
                            value={stop.end_date}
                            onChange={(e) =>
                              handleUpdateStopDates(stop.stop_id, stop.start_date, e.target.value)
                            }
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveStop(stop.stop_id)}
                      className="ml-4 text-red-600 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>

                  {/* Activities Section */}
                  <div className="mt-4 border-t border-gray-200 pt-4">
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="font-medium text-gray-900">Activities</h4>
                      <button
                        onClick={() => handleLoadActivities(stop.stop_id, stop.city.city_id)}
                        className="text-sm text-blue-600 hover:text-blue-700"
                      >
                        + Add Activity
                      </button>
                    </div>

                    {selectedStopId === stop.stop_id && availableActivities.length > 0 && (
                      <div className="mb-4 rounded border border-gray-200 bg-gray-50 p-4">
                        <h5 className="mb-2 text-sm font-medium text-gray-700">
                          Available Activities
                        </h5>
                        <div className="max-h-40 space-y-2 overflow-y-auto">
                          {availableActivities.map((activity) => (
                            <div
                              key={activity.activity_id}
                              className="flex items-center justify-between rounded bg-white p-2"
                            >
                              <span className="text-sm text-gray-900">{activity.name}</span>
                              <button
                                onClick={() => handleAddActivity(stop.stop_id, activity.activity_id)}
                                className="text-sm text-blue-600 hover:text-blue-700"
                              >
                                Add
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {stop.activities && stop.activities.length > 0 ? (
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
                            <input
                              type="number"
                              placeholder="Cost"
                              value={activity.custom_cost || ''}
                              onChange={(e) =>
                                handleUpdateActivityCost(
                                  stop.stop_id,
                                  activity.trip_activity_id,
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              className="w-24 rounded border border-gray-300 px-2 py-1 text-sm"
                            />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500">No activities added yet</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-8">
            <Link
              href={`/trips/${tripId}`}
              className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Save & View Trip
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

