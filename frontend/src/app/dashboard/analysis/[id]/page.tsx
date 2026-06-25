'use client';
import { useEffect, useState, use } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Download, Star, TrendingUp, TrendingDown, Minus, ThumbsUp, Search } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function AnalysisDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const [data, setData] = useState<any>(null);
  const [reviewsData, setReviewsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [simulatedLogs, setSimulatedLogs] = useState<string[]>([]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    let isMounted = true;
    
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/api/analysis/${id}`);
        if (!isMounted) return;
        setData(res.data);
        
        const status = res.data?.analysis?.status;
        
        if (!status || status === 'completed') {
          // Backward compatibility or completed
          const reviewRes = await api.get(`/api/analysis/${id}/reviews?limit=100`);
          setReviewsData(reviewRes.data.data);
          setLoading(false);
        } else if (status === 'failed') {
          setLoading(false);
        } else {
          // Still processing, poll again in 3 seconds
          if (status === 'pending') {
             setSimulatedLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Menyiapkan mesin AI untuk analisis...`]);
          } else if (status === 'scraping') {
             setSimulatedLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Mengunduh data ulasan dari Google Play Store...`]);
          } else if (status === 'analyzing') {
             const nlpLogs = [
                "Menganalisis sentimen menggunakan IndoBERT...",
                "Mendeteksi kata kasar (profanity)...",
                "Mengekstrak topik menggunakan frekuensi kata...",
                "Menyusun Executive AI Insight...",
                "Memproses model deep learning AI..."
             ];
             const randomLog = nlpLogs[Math.floor(Math.random() * nlpLogs.length)];
             setSimulatedLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${randomLog}`]);
          }
          
          timeout = setTimeout(fetchDetail, 3000);
        }
      } catch (err: any) {
        if (err.response?.status !== 404) {
          console.error(err);
        }
        if (isMounted) setLoading(false);
      }
    };
    
    fetchDetail();
    
    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [id]);

  const handleExport = async (type: 'pdf' | 'excel') => {
    try {
      const res = await api.get(`/api/export/${id}/${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ReviewScope_${data?.analysis?.app_id}.${type === 'excel' ? 'xlsx' : 'pdf'}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Export failed', err);
    }
  };

  if (!data && loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-0 animate-pulse">
        <div className="flex justify-between items-start">
          <div>
            <div className="h-10 w-64 bg-slate-200 rounded-xl mb-2"></div>
            <div className="h-5 w-40 bg-slate-100 rounded-lg"></div>
          </div>
          <div className="flex gap-3">
            <div className="h-10 w-32 bg-slate-200 rounded-xl"></div>
            <div className="h-10 w-32 bg-slate-300 rounded-xl"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="border-slate-100 shadow-sm">
              <CardContent className="p-6 flex justify-between">
                <div>
                  <div className="h-4 w-24 bg-slate-100 rounded mb-3"></div>
                  <div className="h-8 w-16 bg-slate-200 rounded"></div>
                </div>
                <div className="w-12 h-12 bg-slate-100 rounded-xl"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }
  
  if (data?.analysis?.status && data.analysis.status !== 'completed' && data.analysis.status !== 'failed') {
    const statusText = 
       data.analysis.status === 'pending' ? 'Menyiapkan mesin AI...' : 
       data.analysis.status === 'scraping' ? 'Mengumpulkan ribuan ulasan dari Google Play Store...' : 
       'Menganalisis sentimen dan mengekstrak topik (Proses ini memakan waktu beberapa menit)...';
       
    return (
      <div className="max-w-4xl mx-auto space-y-6 px-4 sm:px-0 text-center py-20 animate-in fade-in zoom-in duration-500">
         <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Loader2 size={48} className="animate-spin" />
         </div>
         <h2 className="text-3xl font-bold text-slate-800 mb-2">Memproses Analisis...</h2>
         <p className="text-xl text-blue-600 font-medium mb-12">{statusText}</p>
         
         <div className="bg-[#1e1e1e] rounded-xl overflow-hidden shadow-2xl text-left border border-slate-700 mx-auto max-w-2xl mb-12">
            <div className="bg-[#2d2d2d] px-4 py-2 flex items-center gap-2 border-b border-slate-700">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-xs text-slate-400 ml-2 font-mono">system_logs</span>
            </div>
            <div className="p-4 h-48 overflow-y-auto font-mono text-xs sm:text-sm text-green-400 space-y-1 flex flex-col justify-end">
               {simulatedLogs.slice(-10).map((log, idx) => (
                 <div key={idx} className="animate-in fade-in slide-in-from-bottom-2 duration-300">{log}</div>
               ))}
               <div className="animate-pulse">_</div>
            </div>
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60 pointer-events-none mt-12">
            <Card className="animate-pulse bg-slate-100/50 h-32 border-dashed border-2 border-slate-300"></Card>
            <Card className="animate-pulse bg-slate-100/50 h-32 border-dashed border-2 border-slate-300 delay-75"></Card>
            <Card className="animate-pulse bg-slate-100/50 h-32 border-dashed border-2 border-slate-300 delay-150"></Card>
         </div>
      </div>
    );
  }
  
  if (data?.analysis?.status === 'failed') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center text-rose-500 mb-6"><TrendingDown size={40} /></div>
        <h2 className="text-2xl font-bold text-slate-800">Analisis Gagal</h2>
        <p className="text-slate-500 mt-2">Terjadi kesalahan saat mengunduh atau memproses data dari Google Play. Silakan coba lagi nanti.</p>
      </div>
    );
  }
  
  if (!data || !data.stats) return (
    <div className="flex flex-col items-center justify-center h-[60vh]">
      <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-6"><TrendingDown size={40} /></div>
      <h2 className="text-2xl font-bold text-slate-800">Analysis Not Found</h2>
      <p className="text-slate-500 mt-2">The requested analysis data has been deleted or does not exist.</p>
    </div>
  );

  const { analysis, stats, insight } = data;
  const sentimentData = [
    { name: 'Positive', value: stats.sentiment_counts?.Positive || 0, color: '#10B981' },
    { name: 'Neutral', value: stats.sentiment_counts?.Neutral || 0, color: '#F59E0B' },
    { name: 'Negative', value: stats.sentiment_counts?.Negative || 0, color: '#EF4444' },
  ];

  const ratingData = stats.rating_counts ? Object.keys(stats.rating_counts).map(key => ({
    rating: `${key} Star`,
    count: stats.rating_counts[key]
  })) : [];

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-0">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{analysis.app_name}</h1>
          <p className="text-slate-500">{analysis.app_id}</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => handleExport('excel')} className="flex gap-2">
            <Download size={16} /> Export Excel
          </Button>
          <Button variant="default" onClick={() => handleExport('pdf')} className="flex gap-2 bg-slate-900 hover:bg-slate-800">
            <Download size={16} /> Export PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none shadow-sm hover:-translate-y-1 transition-transform">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-slate-500">Total Reviews</p>
                <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.total_reviews || 0}</h3>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Star size={24} /></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm hover:-translate-y-1 transition-transform">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-slate-500">Average Rating</p>
                <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.avg_rating || 0}</h3>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><Star size={24} className="fill-amber-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm hover:-translate-y-1 transition-transform">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-slate-500">Positive Sentiment</p>
                <h3 className="text-3xl font-bold text-emerald-600 mt-1">{stats.positive_pct?.toFixed(1) || 0}%</h3>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><TrendingUp size={24} /></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm hover:-translate-y-1 transition-transform">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-slate-500">Profanity Detected</p>
                <h3 className="text-3xl font-bold text-red-600 mt-1">{stats.profanity_count || 0}</h3>
              </div>
              <div className="p-3 bg-red-50 text-red-600 rounded-xl"><TrendingDown size={24} /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-lg shadow-blue-500/10 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
          <TrendingUp size={120} />
        </div>
        <CardHeader className="relative z-10 pb-2">
          <CardTitle className="text-white flex items-center gap-2">
            <Star size={20} className="fill-white" /> Executive AI Insight
          </CardTitle>
        </CardHeader>
        <CardContent className="relative z-10">
          <p className="text-lg leading-relaxed whitespace-pre-wrap">{insight || 'Generating insights...'}</p>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-slate-200/50 p-1 rounded-xl">
          <TabsTrigger value="overview" className="rounded-lg">Overview</TabsTrigger>
          <TabsTrigger value="topics" className="rounded-lg">Topics & Complaints</TabsTrigger>
          <TabsTrigger value="reviews" className="rounded-lg">Raw Reviews</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-slate-100 shadow-sm rounded-2xl">
              <CardHeader>
                <CardTitle>Sentiment Distribution</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={sentimentData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {sentimentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card className="border-slate-100 shadow-sm rounded-2xl">
              <CardHeader>
                <CardTitle>Rating Distribution</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ratingData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="rating" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: '#F1F5F9'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                    <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="topics" className="mt-6 animate-in fade-in duration-500">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Card className="border-slate-200/60 shadow-lg shadow-emerald-900/5 rounded-2xl overflow-hidden">
               <CardHeader className="bg-emerald-50/50 border-b border-emerald-100">
                 <CardTitle className="flex items-center gap-2 text-emerald-800"><ThumbsUp className="text-emerald-500"/> Top Appreciations</CardTitle>
               </CardHeader>
               <CardContent className="p-6">
                 <div className="space-y-5">
                   {stats.top_appreciations?.length > 0 ? stats.top_appreciations.map((item: any, idx: number) => {
                     const maxCount = Math.max(...stats.top_appreciations.map((a: any) => a.count));
                     const percentage = Math.max(10, (item.count / maxCount) * 100);
                     return (
                       <div key={idx} className="group">
                         <div className="flex justify-between items-end mb-2">
                           <span className="font-medium text-slate-700 capitalize">{item.topic}</span>
                           <span className="text-sm font-bold text-emerald-600">{item.count}</span>
                         </div>
                         <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                           <div className="bg-emerald-500 h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: `${percentage}%` }}></div>
                         </div>
                       </div>
                     );
                   }) : <p className="text-slate-400 text-center py-10">No positive topics extracted.</p>}
                 </div>
               </CardContent>
             </Card>
             <Card className="border-slate-200/60 shadow-lg shadow-rose-900/5 rounded-2xl overflow-hidden">
               <CardHeader className="bg-rose-50/50 border-b border-rose-100">
                 <CardTitle className="flex items-center gap-2 text-rose-800"><TrendingDown className="text-rose-500"/> Top Complaints</CardTitle>
               </CardHeader>
               <CardContent className="p-6">
                 <div className="space-y-5">
                   {stats.top_complaints?.length > 0 ? stats.top_complaints.map((item: any, idx: number) => {
                     const maxCount = Math.max(...stats.top_complaints.map((a: any) => a.count));
                     const percentage = Math.max(10, (item.count / maxCount) * 100);
                     return (
                       <div key={idx} className="group">
                         <div className="flex justify-between items-end mb-2">
                           <span className="font-medium text-slate-700 capitalize">{item.topic}</span>
                           <span className="text-sm font-bold text-rose-600">{item.count}</span>
                         </div>
                         <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                           <div className="bg-rose-500 h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: `${percentage}%` }}></div>
                         </div>
                       </div>
                     );
                   }) : <p className="text-slate-400 text-center py-10">No negative complaints extracted.</p>}
                 </div>
               </CardContent>
             </Card>
           </div>
        </TabsContent>

        <TabsContent value="reviews" className="mt-6 animate-in fade-in duration-500">
          <Card className="border-slate-200/60 shadow-sm rounded-2xl">
             <CardHeader className="border-b border-slate-100 pb-4">
               <CardTitle>Raw Reviews Explorer</CardTitle>
               <p className="text-slate-500 mt-1">Explore all fetched reviews with their AI-assigned sentiments.</p>
             </CardHeader>
             <CardContent className="p-0">
               <div className="space-y-0 max-h-[700px] overflow-y-auto custom-scrollbar">
                 {reviewsData.map((review: any, idx: number) => (
                   <div key={idx} className="p-6 border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                     <div className="flex justify-between items-start mb-3">
                       <span className="font-bold text-slate-900 text-lg">{review.username}</span>
                       <Badge variant="outline" className={`px-3 py-1 text-xs font-semibold uppercase tracking-wider
                         ${review.sentiment === 'Positive' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : ''}
                         ${review.sentiment === 'Negative' ? 'bg-rose-50 text-rose-700 border-rose-200' : ''}
                         ${review.sentiment === 'Neutral' ? 'bg-amber-50 text-amber-700 border-amber-200' : ''}
                       `}>
                         {review.sentiment}
                       </Badge>
                     </div>
                     <div className="flex items-center gap-1 mb-3">
                       {[...Array(5)].map((_, i) => (
                         <Star key={i} size={16} className={i < review.rating ? "fill-amber-400 text-amber-400" : "fill-slate-100 text-slate-200"} />
                       ))}
                     </div>
                     <p className="text-slate-700 leading-relaxed whitespace-pre-wrap text-base">{review.review_text}</p>
                   </div>
                 ))}
                 {reviewsData.length === 0 && (
                   <div className="flex flex-col items-center justify-center py-20 bg-slate-50">
                     <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-slate-300 shadow-sm mb-4">
                       <Search size={24} />
                     </div>
                     <p className="text-slate-500 font-medium">No reviews found.</p>
                   </div>
                 )}
               </div>
             </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

