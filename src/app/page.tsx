'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/src/contexts/AuthContext';
import Navbar from '@/src/components/Navbar';

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white px-4 py-12">
        <main className="flex w-full max-w-4xl flex-col items-center justify-center text-center">
          <h1 className="mb-6 text-5xl font-bold text-gray-900 sm:text-6xl">
            🌍 GlobeTrotter
          </h1>
          <p className="mb-8 max-w-2xl text-xl text-gray-600">
            Plan your perfect trip with ease. Create itineraries, track your budget, and discover amazing destinations.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              href="/signup"
              className="rounded-full bg-blue-600 px-8 py-3 text-lg font-medium text-white hover:bg-blue-700"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="rounded-full border-2 border-blue-600 px-8 py-3 text-lg font-medium text-blue-600 hover:bg-blue-50"
            >
              Sign In
            </Link>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="rounded-lg bg-white p-6 shadow-md">
              <div className="mb-4 text-4xl">🗺️</div>
              <h3 className="mb-2 text-lg font-semibold">Plan Your Route</h3>
              <p className="text-gray-600">
                Create detailed itineraries with stops, activities, and timelines
              </p>
            </div>
            <div className="rounded-lg bg-white p-6 shadow-md">
              <div className="mb-4 text-4xl">💰</div>
              <h3 className="mb-2 text-lg font-semibold">Track Budget</h3>
              <p className="text-gray-600">
                Monitor expenses and get cost breakdowns by category
              </p>
            </div>
            <div className="rounded-lg bg-white p-6 shadow-md">
              <div className="mb-4 text-4xl">🌐</div>
              <h3 className="mb-2 text-lg font-semibold">Share & Discover</h3>
              <p className="text-gray-600">
                Share your trips and explore destinations from other travelers
              </p>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
