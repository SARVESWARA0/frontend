'use client';

import { useEffect, useState } from 'react';
import { tripsApi, Trip } from '@/src/lib/api';

interface BudgetBreakdownProps {
  tripId: string;
  trip?: Trip;
}

export default function BudgetBreakdown({ tripId, trip: tripProp }: BudgetBreakdownProps) {
  const [trip, setTrip] = useState<Trip | null>(tripProp || null);
  const [summary, setSummary] = useState<{ total_cost: number; categories: Record<string, number> } | null>(null);
  const [isLoading, setIsLoading] = useState(!tripProp);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!tripProp) {
      loadTrip();
    }
  }, [tripId, tripProp]);

  useEffect(() => {
    if (trip) {
      calculateBudget();
    }
  }, [trip]);

  const loadTrip = async () => {
    setIsLoading(true);
    try {
      const tripData = await tripsApi.getById(tripId, true);
      setTrip(tripData);
    } catch (err: any) {
      setError(err.message || 'Failed to load trip');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateBudget = async () => {
    if (!trip) return;

    try {
      // Try to get summary from API
      try {
        const summaryData = await tripsApi.getSummary(tripId);
        setSummary(summaryData);
      } catch {
        // If API doesn't provide summary, calculate client-side
        calculateClientSideBudget();
      }
    } catch (err: any) {
      calculateClientSideBudget();
    }
  };

  const calculateClientSideBudget = () => {
    if (!trip) return;

    const categories: Record<string, number> = {};
    let totalCost = 0;

    // Calculate from activities
    trip.stops?.forEach((stop) => {
      stop.activities?.forEach((activity) => {
        const cost = activity.custom_cost || 0;
        totalCost += cost;
        categories['Activities'] = (categories['Activities'] || 0) + cost;
      });
    });

    // Calculate from expenses
    trip.expenses?.forEach((expense) => {
      const cost = expense.estimated_cost || 0;
      totalCost += cost;
      categories[expense.category] = (categories[expense.category] || 0) + cost;
    });

    setSummary({ total_cost: totalCost, categories });
  };

  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="text-center text-gray-500">Loading budget...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  if (!summary) {
    return null;
  }

  const categoryEntries = Object.entries(summary.categories);
  const maxValue = Math.max(...categoryEntries.map(([, value]) => value), 1);

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-xl font-semibold text-gray-900">Budget Breakdown</h3>
      
      <div className="mb-6">
        <div className="text-3xl font-bold text-gray-900">
          ${summary.total_cost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className="text-sm text-gray-500">Total Estimated Cost</div>
      </div>

      {categoryEntries.length > 0 ? (
        <div className="space-y-4">
          {categoryEntries.map(([category, value]) => {
            const percentage = (value / summary.total_cost) * 100;
            const barWidth = (value / maxValue) * 100;
            
            return (
              <div key={category}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-700">{category}</span>
                  <span className="text-gray-900">
                    ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    <span className="ml-2 text-gray-500">({percentage.toFixed(1)}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full bg-blue-600 transition-all"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center text-gray-500">No budget data available</div>
      )}
    </div>
  );
}

