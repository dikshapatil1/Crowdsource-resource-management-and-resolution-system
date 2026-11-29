'use client';

import { useEffect, useState } from 'react';

interface Report {
  id: number;
  title: string;
  description: string;
  submittedBy: string;
  createdAt: string;
}

export default function DashboardPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchReports() {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch('/api/reports');
        if (!response.ok) {
          throw new Error('Failed to fetch reports.');
        }
        const data = await response.json();
        console.log('Dashboard received data:', data);
        setReports(data);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('An unknown error occurred.');
        }
      } finally {
        setIsLoading(false);
      }
    }

    fetchReports();
  }, []);

  if (isLoading) {
    return <div>Loading reports...</div>;
  }

  if (error) {
    return <div className="text-red-500">Error: {error}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Reports Dashboard</h1>
      {reports.length === 0 ? (
        <p>No reports have been submitted yet.</p>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="p-4 border rounded-lg">
              <h2 className="font-semibold">{report.title}</h2>
              <p className="text-sm text-gray-500">
                Submitted by {report.submittedBy} on{' '}
                {new Date(report.createdAt).toLocaleDateString()}
              </p>
              <p className="mt-2">{report.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}