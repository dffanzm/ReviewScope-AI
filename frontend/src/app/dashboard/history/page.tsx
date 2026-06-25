'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Loader2, Trash2, History } from 'lucide-react';

export default function HistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/api/analysis/');
        setHistory(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this analysis?')) return;
    try {
      await api.delete(`/api/analysis/${id}`);
      setHistory(history.filter(item => item.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete analysis');
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-4 px-4 sm:px-0">
      <h1 className="text-3xl font-extrabold text-slate-900 mb-8 tracking-tight">Analysis History</h1>
      
      <Card className="border-slate-200/60 shadow-lg shadow-slate-200/40 bg-white/70 backdrop-blur-xl rounded-2xl overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <CardTitle className="text-lg">Previous Scrapes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-24">
              <Loader2 className="animate-spin text-blue-500 h-8 w-8" />
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-24 px-4">
              <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <History className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">No analysis history found</h3>
              <p className="text-slate-500 max-w-sm mx-auto mb-8">
                You haven't analyzed any apps yet. Head over to the dashboard to start your first analysis.
              </p>
              <Link href="/dashboard">
                <Button className="bg-blue-600 hover:bg-blue-700 rounded-xl px-6 hover:-translate-y-0.5 transition-transform shadow-lg shadow-blue-500/20">
                  Start New Analysis
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow className="border-slate-100 hover:bg-transparent">
                    <TableHead className="py-4 text-slate-500 font-semibold">App Name</TableHead>
                    <TableHead className="py-4 text-slate-500 font-semibold">App ID</TableHead>
                    <TableHead className="py-4 text-slate-500 font-semibold">Date</TableHead>
                    <TableHead className="py-4 text-slate-500 font-semibold text-right pr-6">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((item) => (
                    <TableRow key={item.id} className="border-slate-100 transition-colors hover:bg-blue-50/40 group">
                      <TableCell className="font-medium text-slate-900 py-4">{item.app_name}</TableCell>
                      <TableCell className="text-slate-500 font-mono text-sm">{item.app_id}</TableCell>
                      <TableCell className="text-slate-500 tabular-nums">{format(new Date(item.created_at), 'MMM dd, yyyy HH:mm')}</TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex justify-end items-center gap-2 opacity-100 sm:opacity-70 group-hover:opacity-100 transition-opacity">
                          <Link href={`/dashboard/analysis/${item.id}`}>
                            <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-800 hover:bg-blue-100/50 rounded-lg font-medium transition-all">
                              View Details <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </Link>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)} className="text-rose-500 hover:text-rose-600 hover:bg-rose-100/50 rounded-lg transition-all" title="Delete Analysis">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
