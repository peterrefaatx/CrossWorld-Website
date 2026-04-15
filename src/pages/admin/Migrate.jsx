import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import apiClient from '@/api/apiClient';

export default function Migrate() {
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
      <Card>
        <CardHeader>
          <CardTitle>Migrate Data to MongoDB</CardTitle>
          <CardDescription>
            This will copy all data from the JSON file to MongoDB database.
            Run this once after setting up MongoDB.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={runMigration} 
            disabled={loading}
            size="lg"
          >
            {loading ? 'Migrating...' : 'Run Migration'}
          </Button>

          {result && (
            <Alert className="bg-green-500/10 border-green-500">
              <AlertDescription>
                <div className="font-semibold mb-2">✅ Migration Successful!</div>
                <div className="space-y-1 text-sm">
                  <div>Users: {result.migrated.users}</div>
                  <div>Articles: {result.migrated.articles}</div>
                  <div>Testimonials: {result.migrated.testimonials}</div>
                  <div>Submissions: {result.migrated.submissions}</div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert className="bg-red-500/10 border-red-500">
              <AlertDescription>
                <div className="font-semibold mb-2">❌ Migration Failed</div>
                <div className="text-sm">{error}</div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
