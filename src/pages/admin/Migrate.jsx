import { useState } from 'react';
import apiClient from '@/api/apiClient';

function Migrate() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const runMigration = async () => {
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await apiClient.post('/migrate/run');
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="bg-card rounded-lg border p-6">
        <h1 className="text-2xl font-bold mb-2">Migrate Data to MongoDB</h1>
        <p className="text-muted-foreground mb-6">
          This will copy all data from the JSON file to MongoDB database.
          Run this once after setting up MongoDB.
        </p>
        
        <button 
          onClick={runMigration} 
          disabled={loading}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
        >
          {loading ? 'Migrating...' : 'Run Migration'}
        </button>

        {result && (
          <div className="mt-6 p-4 bg-green-500/10 border border-green-500 rounded-md">
            <div className="font-semibold mb-2">✅ Migration Successful!</div>
            <div className="space-y-1 text-sm">
              <div>Users: {result.migrated.users}</div>
              <div>Articles: {result.migrated.articles}</div>
              <div>Testimonials: {result.migrated.testimonials}</div>
              <div>Submissions: {result.migrated.submissions}</div>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-500/10 border border-red-500 rounded-md">
            <div className="font-semibold mb-2">❌ Migration Failed</div>
            <div className="text-sm">{error}</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Migrate;
