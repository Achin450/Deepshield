import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity, AlertTriangle, CheckCircle, Upload as UploadIcon, FileX, ArrowUpRight } from 'lucide-react';
import { dashboardService } from '../api/api';
import useStore from '../store/useStore';
import { Link } from 'react-router-dom';

const mockChartData = [
  { name: 'Mon', scans: 120, fakes: 40 },
  { name: 'Tue', scans: 198, fakes: 70 },
  { name: 'Wed', scans: 350, fakes: 120 },
  { name: 'Thu', scans: 250, fakes: 90 },
  { name: 'Fri', scans: 410, fakes: 180 },
  { name: 'Sat', scans: 150, fakes: 60 },
  { name: 'Sun', scans: 190, fakes: 80 },
];

const mockPieData = [
  { name: 'Real', value: 75, color: '#10b981' },
  { name: 'Fake', value: 25, color: '#ef4444' },
];

const Dashboard = () => {
  const { dashboardStats, setDashboardStats } = useStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await dashboardService.getStats();
        setDashboardStats(res.data);
      } catch (error) {
        console.error("Dashboard stats fetch failed:", error);
        setDashboardStats({ totalScans: 0, fakePercentage: 0, accuracy: 0 });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [setDashboardStats]);

  if (loading) {
    return <div className="p-8 flex justify-center"><Activity className="animate-spin text-primary w-8 h-8" /></div>;
  }

  const isEmpty = dashboardStats?.totalScans === 0;

  if (isEmpty) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Platform Overview</h1>
        <div className="glass-card flex flex-col items-center justify-center py-32 text-center border-dashed border-white/20">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
             <Activity className="w-10 h-10 text-gray-500" />
          </div>
          <h2 className="text-2xl font-bold mb-4">No Scans Recorded Yet</h2>
          <p className="text-gray-400 max-w-md mx-auto mb-8">
            Your environment is secure and ready. Connect your API or perform a manual upload to begin forensic analysis.
          </p>
          <div className="flex gap-4">
            <Link to="/upload" className="btn-primary flex items-center gap-2">
               <UploadIcon className="w-4 h-4" /> Run First Scan
            </Link>
            <button 
              onClick={() => setDashboardStats({ totalScans: 1668, fakePercentage: 25, accuracy: 99.9 })} 
              className="btn-secondary"
            >
              Load Demo Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold mb-2">Platform Overview</h1>
          <p className="text-gray-400">Real-time telemetry for DeepShield AI engines.</p>
        </div>
        <Link to="/upload" className="btn-primary flex items-center gap-2">
           <UploadIcon className="w-4 h-4" /> New Scan
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 border-t-2 border-t-primary">
           <p className="text-sm font-medium text-gray-400 mb-1">Total Scans (7d)</p>
           <h3 className="text-4xl font-extrabold text-white flex items-end gap-2">
             1,668 <span className="text-sm text-green-400 flex items-center mb-1 font-normal"><ArrowUpRight className="w-4 h-4"/> 12%</span>
           </h3>
        </div>
        <div className="glass-card p-6 border-t-2 border-t-danger">
           <p className="text-sm font-medium text-gray-400 mb-1">Synthetic Media Detected</p>
           <h3 className="text-4xl font-extrabold text-white">
             {dashboardStats?.fakePercentage}%
           </h3>
        </div>
        <div className="glass-card p-6 border-t-2 border-t-cyan-400">
           <p className="text-sm font-medium text-gray-400 mb-1">Engine Accuracy</p>
           <h3 className="text-4xl font-extrabold text-white flex items-end gap-2">
             {dashboardStats?.accuracy}% <span className="text-xs text-gray-500 mb-1 font-normal uppercase tracking-wider bg-white/10 px-2 py-0.5 rounded">Optimal</span>
           </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
           <h3 className="text-lg font-bold mb-6">Scan Volume & Threat Detection</h3>
           <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={mockChartData}>
                 <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                 <XAxis dataKey="name" stroke="#ffffff50" axisLine={false} tickLine={false} />
                 <YAxis stroke="#ffffff50" axisLine={false} tickLine={false} />
                 <Tooltip 
                   contentStyle={{ backgroundColor: '#131825', borderColor: '#ffffff20', borderRadius: '8px' }}
                   itemStyle={{ color: '#fff' }}
                 />
                 <Line type="monotone" dataKey="scans" stroke="#3b82f6" strokeWidth={3} dot={false} activeDot={{ r: 8 }} name="Total Scans" />
                 <Line type="monotone" dataKey="fakes" stroke="#ef4444" strokeWidth={3} dot={false} name="Fakes Detected" />
               </LineChart>
             </ResponsiveContainer>
           </div>
        </div>

        <div className="glass-card p-6">
           <h3 className="text-lg font-bold mb-6">Distribution</h3>
           <div className="h-[250px]">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mockPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {mockPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                     contentStyle={{ backgroundColor: '#131825', borderColor: '#ffffff20', borderRadius: '8px' }}
                  />
                </PieChart>
             </ResponsiveContainer>
           </div>
           <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-success"></div>
                <span className="text-sm font-medium">Authentic</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-danger"></div>
                <span className="text-sm font-medium">Synthetic</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
