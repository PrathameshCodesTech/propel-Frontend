import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/button';
import { uploadExcel } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle } from 'lucide-react';

export default function AdminUpload() {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [orgCode, setOrgCode] = useState(user?.org_code || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ message: string; created: Record<string, number>; errors: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select an Excel file.');
      return;
    }
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const data = await uploadExcel(file, orgCode.trim());
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout currentPage="Admin - Upload Excel">
      <div className="flex items-center justify-center min-h-[calc(100vh-10rem)]">
        <div className="space-y-6 w-full max-w-xl">
          <div className="text-center">
            <h1 className="text-2xl font-semibold">Upload Organization Data</h1>
            <p className="text-muted-foreground mt-2">
              Upload an Excel file to import data into your organization. Requires authentication with admin privileges.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-6 border rounded-lg bg-card">
            <div>
              <label className="block text-sm font-medium mb-2">Organization Code</label>
              <input
                type="text"
                value={orgCode}
                onChange={(e) => setOrgCode(e.target.value)}
                placeholder="e.g. PROPEL"
                className="w-full px-3 py-2 border rounded-md bg-background"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Your organization code (auto-filled from your account).
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Excel File (.xlsx)</label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => {
                    setFile(e.target.files?.[0] ?? null);
                    setResult(null);
                    setError(null);
                  }}
                  className="flex-1 text-sm file:mr-2 file:py-2 file:px-4 file:rounded file:border-0 file:bg-primary file:text-primary-foreground"
                />
                <FileSpreadsheet className="w-5 h-5 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Supported sheets: Organization, Projects, Customers, Units, etc.
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-destructive text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            {result && (
              <div className="space-y-2 p-3 rounded-md bg-muted">
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <CheckCircle className="w-4 h-4" />
                  <span>{result.message}</span>
                </div>
                <pre className="text-xs overflow-auto">{JSON.stringify(result.created, null, 2)}</pre>
                {result.errors.length > 0 && (
                  <ul className="text-xs text-amber-600 dark:text-amber-400 list-disc list-inside">
                    {result.errors.slice(0, 10).map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                    {result.errors.length > 10 && <li>... and {result.errors.length - 10} more</li>}
                  </ul>
                )}
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Uploading...' : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Data
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
