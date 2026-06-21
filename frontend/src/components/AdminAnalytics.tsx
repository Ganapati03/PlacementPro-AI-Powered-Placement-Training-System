
import React, { useEffect, useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../lib/api';
import { Download } from 'lucide-react';

export function AdminAnalytics() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/analytics/admin');
                setData(res.data);
            } catch (e) {
                console.error("Failed to fetch admin analytics", e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="text-white">Loading analytics...</div>;
    if (!data) return <div className="text-white">Failed to load data</div>;

    const COLORS = ['#2EC866', '#3b82f6', '#eab308', '#ef4444', '#a855f7'];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">Performance Analytics</h2>
                <Button variant="outline" className="border-[#30363d] text-gray-300 hover:text-white">
                    <Download className="size-4 mr-2" />
                    Export Report
                </Button>
            </div>

            {/* Top Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-[#161b22] border-[#30363d] p-4">
                    <p className="text-gray-400 text-sm">Placement Rate</p>
                    <h3 className="text-2xl font-bold text-[#2EC866] mt-1">{data.placementRate}%</h3>
                    <p className="text-xs text-gray-500 mt-1">{data.placedStudents} / {data.totalStudents} Students</p>
                </Card>
                <Card className="bg-[#161b22] border-[#30363d] p-4">
                    <p className="text-gray-400 text-sm">Tests Today</p>
                    <h3 className="text-2xl font-bold text-blue-500 mt-1">{data.activity?.testsToday || 0}</h3>
                    <p className="text-xs text-gray-500 mt-1">Active Participation</p>
                </Card>
                {/* Add more metrics as needed */}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Performance Trend */}
                <Card className="bg-[#161b22] border-[#30363d] p-6">
                    <h3 className="text-white font-semibold mb-6">Batch Performance Trend</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.performanceTrend}>
                                <defs>
                                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2EC866" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#2EC866" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#30363d" vertical={false} />
                                <XAxis dataKey="date" stroke="#6b7280" tick={{fontSize: 12}} tickFormatter={(val) => val.split('-').slice(1).join('/')} />
                                <YAxis stroke="#6b7280" domain={[0, 100]} tick={{fontSize: 12}} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#0d1117', borderColor: '#30363d', color: '#fff' }}
                                />
                                <Area type="monotone" dataKey="score" stroke="#2EC866" fillOpacity={1} fill="url(#colorScore)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Placement Distribution */}
                <Card className="bg-[#161b22] border-[#30363d] p-6">
                    <h3 className="text-white font-semibold mb-6">Placement Status Distribution</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data.placementDistribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {data.placementDistribution.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#0d1117', borderColor: '#30363d', color: '#fff' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* Department Performance */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
                <h3 className="text-white font-semibold mb-6">Department-wise Average Performance</h3>
                <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.departmentPerformance} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#30363d" horizontal={false} />
                            <XAxis type="number" domain={[0, 100]} stroke="#6b7280" />
                            <YAxis dataKey="name" type="category" stroke="#9ca3af" width={100} />
                            <Tooltip 
                                cursor={{fill: 'rgba(255,255,255,0.05)'}}
                                contentStyle={{ backgroundColor: '#0d1117', borderColor: '#30363d', color: '#fff' }}
                            />
                            <Bar dataKey="score" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>
        </div>
    );
}
