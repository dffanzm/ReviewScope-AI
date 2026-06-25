'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [logs, setLogs] = useState<string[]>([]);
  const logEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    // Auto-reset when entering page
    setUrl('');
    setError('');
    setLogs([]);
    setLoading(false);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(async () => {
        try {
          const res = await api.get('/api/logs');
          if (res.data && res.data.logs) {
            setLogs(res.data.logs);
            logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
          }
        } catch(e) {}
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/api/scrape/', { url, count: 5000 });
      if (res.data && res.data.analysis_id) {
        router.push(`/dashboard/analysis/${res.data.analysis_id}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'An error occurred during analysis.');
      setLoading(false);
    }
  };

  const handleReset = () => {
    setUrl('');
    setError('');
    setLogs([]);
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 px-4 sm:px-0">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
          Analyze <span className="text-blue-600">Google Play</span> Reviews
        </h1>
        <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto">
          Get AI-powered insights, sentiment analysis, and topic extraction from any Google Play Store app in seconds.
        </p>
      </div>

      <Card className="border-slate-200/60 shadow-2xl shadow-blue-900/5 bg-white/70 backdrop-blur-2xl rounded-2xl overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-6">
          <CardTitle className="text-xl">New Analysis</CardTitle>
          <CardDescription className="text-base">Paste the Google Play Store URL below to start.</CardDescription>
        </CardHeader>
        <CardContent className="pt-8">
          <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
              <Input 
                type="url"
                placeholder="https://play.google.com/store/apps/details?id=com.example.app" 
                className="pl-12 py-6 text-lg bg-white border-slate-200 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded-xl transition-all"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
            </div>
            <div className="flex gap-3">
              <Button 
                type="button" 
                variant="outline" 
                disabled={loading} 
                onClick={handleReset} 
                className="py-6 px-6 text-lg rounded-xl border-slate-200 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 transition-all"
              >
                Reset
              </Button>
              <Button 
                type="submit" 
                disabled={loading} 
                className="py-6 px-8 text-lg bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-500/20 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 transition-all hover:-translate-y-0.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  'Analyze Now'
                )}
              </Button>
            </div>
          </form>
          {loading && (
            <div className="mt-8 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-4 bg-blue-50/80 text-blue-800 rounded-xl text-sm font-medium border border-blue-100 flex items-center gap-3 shadow-sm">
                <Loader2 className="animate-spin w-5 h-5 text-blue-600 shrink-0" />
                <p>Sistem AI sedang menarik data dan menganalisis sentimen. Mohon tunggu, proses ini bisa memakan waktu hingga 1-2 menit...</p>
              </div>
              <div className="bg-[#0D1117] rounded-xl overflow-hidden shadow-inner border border-slate-800">
                <div className="bg-[#161B22] px-4 py-2 border-b border-slate-800 flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  </div>
                  <span className="ml-2 text-xs font-medium text-slate-400 font-mono flex items-center gap-2">
                    <Loader2 className="animate-spin w-3 h-3" />
                    terminal - developer logs
                  </span>
                </div>
                <div className="p-4 h-48 overflow-y-auto text-green-400 font-mono text-xs sm:text-sm whitespace-pre-wrap break-all custom-scrollbar">
                  {logs.length === 0 && <span className="text-slate-500">Waiting for logs...</span>}
                  {logs.map((log, i) => (
                    <div key={i} className="mb-1.5 opacity-90">{log}</div>
                  ))}
                  <div ref={logEndRef} />
                </div>
              </div>
            </div>
          )}
          {error && (
            <div className="mt-6 p-4 bg-rose-50 text-rose-600 rounded-xl text-sm font-medium border border-rose-100 animate-in fade-in slide-in-from-bottom-2">
              {error}
            </div>
          )}
        </CardContent>
      </Card>
      
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="bg-white/60 backdrop-blur-sm border-slate-200/60 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
           <CardHeader>
             <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4c0-1.1.9-2 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/></svg>
             </div>
             <CardTitle className="text-lg">Sentiment Analysis</CardTitle>
           </CardHeader>
           <CardContent>
             <p className="text-slate-500 leading-relaxed">Automatically classify reviews into positive, neutral, and negative sentiments using our advanced IndoBERT model.</p>
           </CardContent>
         </Card>
         <Card className="bg-white/60 backdrop-blur-sm border-slate-200/60 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
           <CardHeader>
             <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
             </div>
             <CardTitle className="text-lg">Topic Extraction</CardTitle>
           </CardHeader>
           <CardContent>
             <p className="text-slate-500 leading-relaxed">Instantly discover what users love and what they complain about most frequently with AI keyword grouping.</p>
           </CardContent>
         </Card>
         <Card className="bg-white/60 backdrop-blur-sm border-slate-200/60 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
           <CardHeader>
             <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
             </div>
             <CardTitle className="text-lg">Export & Reports</CardTitle>
           </CardHeader>
           <CardContent>
             <p className="text-slate-500 leading-relaxed">Generate professional PDF reports or download raw Excel data for deeper analytics and sharing.</p>
           </CardContent>
         </Card>
      </div>
    </div>
  );
}
