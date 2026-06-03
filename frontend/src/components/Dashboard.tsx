import React, { useMemo, useState } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Area,
    AreaChart,
    PieChart,
    Pie,
    Cell,
    LabelList
} from 'recharts';
import {
    TrendingUp,
    Calendar,
    Database,
    Target,
    Layers,
    DollarSign,
    Users,
    Activity,
    ArrowUpRight,
    FileSpreadsheet,
    ChevronDown,
    Download
} from 'lucide-react';

interface DashboardProps {
    data: any;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
const PIE_COLORS = ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe'];

export function Dashboard({ data }: DashboardProps) {
    if (!data) return null;

    const { fileName, summaryData, originalData, extractedData, variableAnalysis, groupingInfo, fileType, stats, totalRows } = data;

    // --- TICKETING DASHBOARD ---
    // State for SBU Filter
    const [selectedSBU, setSelectedSBU] = useState('All');

    if (fileType === 'ticketing') {
        const { originalData } = data;

        // 1. Extract Unique SBU Owners
        const uniqueSBUOwners = useMemo(() => {
            if (data?.stats?.sbu_counts) {
                return data.stats.sbu_counts.map((s: any) => s.name).sort();
            }
            if (!originalData) return [];
            // Safe extracting of 'namasbu'
            const owners = new Set(originalData.map((row: any) => row['namasbu']).filter(Boolean));
            return Array.from(owners).sort();
        }, [originalData, data]);

        // 2. Filter Data
        const filteredData = useMemo(() => {
            if (selectedSBU === 'All' || !originalData) return originalData || [];
            return originalData.filter((row: any) => row['namasbu'] === selectedSBU);
        }, [originalData, selectedSBU]);

        // 3. Recalculate Stats based on Filtered Data
        const filteredStats = useMemo(() => {
            if (!filteredData) return { status_counts: {}, sbu_counts: [], kp_counts: [], customer_counts: [] };

            // Status Counts
            const statusCounts: Record<string, number> = {};
            filteredData.forEach((row: any) => {
                const status = row.status;
                if (status) statusCounts[status] = (statusCounts[status] || 0) + 1;
            });

            // Helper to count and sort
            const getTopCounts = (key: string) => {
                const counts: Record<string, number> = {};
                filteredData.forEach((row: any) => {
                    const val = row[key];
                    if (val) counts[val] = (counts[val] || 0) + 1;
                });
                return Object.entries(counts)
                    .map(([name, value]) => ({ name, value }))
                    .sort((a, b) => b.value - a.value)
                    .slice(0, 50); // Top 50
            };

            return {
                status_counts: statusCounts,
                sbu_counts: getTopCounts('namasbu'),
                kp_counts: getTopCounts('namakp'),
                customer_counts: getTopCounts('namapelanggan'),
                time_summary: data?.stats?.time_summary || {}
            };
        }, [filteredData, data]);

        // Prepare Chart Data
        const activeStats = selectedSBU === 'All' && data?.stats ? data.stats : filteredStats;
        const statusCounts = activeStats.status_counts || {};
        const statusData = Object.entries(statusCounts)
            .map(([name, value]) => ({ name, value }))
            .sort((a: any, b: any) => b.value - a.value)
            .slice(0, 10);

        // Override global stats with filtered stats for this view
        const stats = activeStats;

        const handleExport = async (type: string) => {
            try {
                // Determine filename
                let filename = "Ticketing_Data.xlsx";

                // Add filter param
                const filterParam = selectedSBU !== 'All' ? `&sbu_filter=${encodeURIComponent(selectedSBU)}` : '';
                const response = await fetch(`http://localhost:8000/export?report_type=${type}${filterParam}`);
                if (!response.ok) throw new Error('Export failed');

                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
            } catch (error: any) {
                console.error("Export error:", error);
                alert(`Failed to export data: ${error.message}`);
            }
        };

        return (
            <div className="w-full max-w-7xl mx-auto space-y-8 pb-12 font-sans text-slate-900 animate-slide-up">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-1">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight text-slate-900">{fileName}</h2>
                        <div className="flex items-center gap-2 mt-2 text-slate-500 text-sm font-medium">
                            <Layers className="w-4 h-4" />
                            <span>Ticketing Import</span>
                            <span className="w-1 h-1 bg-slate-300 rounded-full mx-1"></span>
                            <span className="text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-full">
                                <Activity className="w-3 h-3" /> {filteredData.length} Tickets
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* SBU Owner Filter */}
                        <div className="relative">
                            <select
                                value={selectedSBU}
                                onChange={(e) => setSelectedSBU(e.target.value)}
                                className="appearance-none bg-white border border-slate-300 text-slate-700 py-2 pl-4 pr-8 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm font-medium cursor-pointer hover:bg-slate-50"
                            >
                                <option value="All">All SBUs</option>
                                {uniqueSBUOwners.map((sbu: string) => (
                                    <option key={sbu} value={sbu}>{sbu}</option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                                <ChevronDown className="h-4 w-4" />
                            </div>
                        </div>

                        {/* Export Button */}
                        <button
                            onClick={() => handleExport('ticketing')}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm font-medium"
                        >
                            <FileSpreadsheet className="w-4 h-4" />
                            <span className="hidden sm:inline">Export Excel</span>
                        </button>
                    </div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="glass-card p-6 rounded-2xl">
                        <p className="text-slate-500 text-sm font-medium">Total Tickets</p>
                        <h3 className="text-3xl font-bold text-slate-900 mt-1">{totalRows}</h3>
                    </div>
                    {/* Top 3 Statuses */}
                    {statusData.slice(0, 3).map((item: any, idx) => (
                        <div key={idx} className="glass-card p-6 rounded-2xl">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-slate-500 capitalize">{item.name}</span>
                                <div className={`w-2 h-2 rounded-full bg-${['emerald', 'blue', 'orange'][idx % 3]}-500`}></div>
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900">{String(item.value)}</h3>
                        </div>
                    ))}
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    {/* Status Distribution */}
                    {/* Status Distribution */}
                    {statusData.length > 0 && (
                        <div className="glass-card p-8 rounded-2xl">
                            <h3 className="text-lg font-bold text-slate-900 mb-6">Ticket Status Distribution</h3>
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={statusData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
                                        <YAxis allowDecimals={false} />
                                        <Tooltip cursor={{ fill: '#f8fafc' }} />
                                        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={50} name="Count">
                                            <LabelList dataKey="value" position="top" fill="#64748b" style={{ fontSize: '12px', fontWeight: 600 }} />
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {/* SBU Distribution */}
                    {stats?.sbu_counts && stats.sbu_counts.length > 0 && (
                        <div className="glass-card p-8 rounded-2xl">
                            <h3 className="text-lg font-bold text-slate-900 mb-6">Top SBUs</h3>
                            <div style={{ height: `${Math.max(stats.sbu_counts.slice(0, 10).length * 60, 150)}px` }} className="min-h-[150px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats.sbu_counts.slice(0, 10)} layout="vertical" margin={{ left: 20, right: 20, bottom: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                                        <XAxis type="number" />
                                        <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 10 }} interval={0} />
                                        <Tooltip cursor={{ fill: '#f8fafc' }} />
                                        <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={40} name="Tickets" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}
                </div>

                {/* KP Distribution (Horizontal Bar Chart if many items, or similar to SBU) */}
                {stats?.kp_counts && stats.kp_counts.length > 0 && (
                    <div className="glass-card p-8 rounded-2xl">
                        <h3 className="text-lg font-bold text-slate-900 mb-6">Top KPs (Kantor Perwakilan)</h3>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.kp_counts.slice(0, 15)} barSize={40} margin={{ bottom: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" tick={false} height={10} />
                                    <YAxis />
                                    <Tooltip cursor={{ fill: '#f8fafc' }} />
                                    <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} name="Tickets">
                                        <LabelList
                                            dataKey="name"
                                            position="insideBottom"
                                            angle={-90}
                                            offset={20}
                                            fill="#ffffff"
                                            style={{ fontSize: '11px', fontWeight: 600, textAnchor: 'start' }}
                                        />
                                        <LabelList
                                            dataKey="value"
                                            position="top"
                                            fill="#64748b"
                                            style={{ fontSize: '11px', fontWeight: 600 }}
                                        />
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Top Customers (New Request) */}
                {stats?.customer_counts && stats.customer_counts.length > 0 && (
                    <div className="glass-card p-8 rounded-2xl">
                        <h3 className="text-lg font-bold text-slate-900 mb-6">Top Customers by Ticket Volume</h3>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.customer_counts.slice(0, 15)} barSize={40}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" tick={false} height={10} />
                                    <YAxis />
                                    <Tooltip cursor={{ fill: '#f8fafc' }} />
                                    <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Tickets">
                                        <LabelList
                                            dataKey="value"
                                            position="top"
                                            fill="#64748b"
                                            style={{ fontSize: '11px', fontWeight: 600 }}
                                        />
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Time Analysis Section (New Request) */}
                {stats?.time_summary && Object.keys(stats.time_summary).length > 0 && (
                    <div className="glass-card p-8 rounded-2xl animate-in">
                        <div className="mb-6 flex items-center gap-2">
                            <h3 className="text-lg font-bold text-slate-900">Time Analysis</h3>
                            <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md border border-indigo-100 font-semibold">Accumulated</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* 1. Timestamps Range */}
                            <div className="space-y-4">
                                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2 border-b border-slate-100 pb-2">Timeline Ranges</h4>
                                {Object.entries(stats.time_summary)
                                    .filter(([_, val]: [string, any]) => val.type === 'timestamp')
                                    .map(([key, val]: [string, any]) => (
                                        <div key={key} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                            <p className="text-sm font-bold text-slate-700 mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                                            <div className="text-xs text-slate-500 space-y-1">
                                                <div className="flex justify-between">
                                                    <span>Min:</span>
                                                    <span className="font-mono text-slate-900">{val.min ? new Date(val.min).toLocaleString('id-ID') : '-'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Max:</span>
                                                    <span className="font-mono text-slate-900">{val.max ? new Date(val.max).toLocaleString('id-ID') : '-'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>

                            {/* 2. Numeric Durations */}
                            <div className="space-y-4">
                                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2 border-b border-slate-100 pb-2">Total Durations (Numeric)</h4>
                                {Object.entries(stats.time_summary)
                                    .filter(([_, val]: [string, any]) => val.type === 'numeric_duration')
                                    .map(([key, val]: [string, any]) => (
                                        <div key={key} className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                            <p className="text-sm font-bold text-slate-700 mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                                            <div className="flex items-end gap-1">
                                                <span className="text-2xl font-bold text-blue-600">
                                                    {typeof val.total === 'number' ? val.total.toLocaleString('id-ID') : val.total}
                                                </span>
                                                <span className="text-xs font-medium text-blue-400 mb-1">{val.unit}</span>
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>

                            {/* 3. String Durations */}
                            <div className="space-y-4">
                                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2 border-b border-slate-100 pb-2">Total Time (Formatted)</h4>
                                {Object.entries(stats.time_summary)
                                    .filter(([_, val]: [string, any]) => val.type === 'string_duration')
                                    .map(([key, val]: [string, any]) => (
                                        <div key={key} className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                                            <p className="text-sm font-bold text-slate-700 mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                                            <div className="flex items-end gap-1">
                                                <span className="text-xl font-bold text-emerald-600 font-mono tracking-tight">
                                                    {val.formatted}
                                                </span>
                                                <span className="text-xs font-medium text-emerald-500 mb-1">HH:MM:SS</span>
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                    </div>
                )}

                {/* Data Table Section */}
                <div className="glass-card rounded-2xl overflow-hidden">
                    <div className="px-8 py-6 border-b border-slate-200/50">
                        <h3 className="text-lg font-bold text-slate-900">Ticketing Data</h3>
                        <p className="text-sm text-slate-500">Showing first 100 records</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    {originalData && originalData[0] &&
                                        Object.keys(originalData[0]).map((header: string) => (
                                            <th key={header} className="px-6 py-4 text-left font-semibold text-slate-500 uppercase tracking-wider text-xs whitespace-nowrap">
                                                {header}
                                            </th>
                                        ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {originalData && originalData.slice(0, 100).map((row: any, i: number) => (
                                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                                        {Object.values(row).map((val: any, j) => (
                                            <td key={j} className="px-6 py-4 whitespace-nowrap text-slate-700">
                                                {val?.toString() || '-'}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )
    }

    const hasSummary = summaryData && summaryData.length > 0;

    // Check if we are using the new Service grouping or legacy Year grouping
    const isServiceGrouping = hasSummary && summaryData[0].hasOwnProperty('namaLayanan');
    const groupingKey = isServiceGrouping ? 'namaLayanan' : 'Year';

    // Calculate Global Metrics
    const globalMetrics = useMemo(() => {
        if (!hasSummary) return null;
        const totalRevenue = summaryData.reduce((acc: number, curr: any) => acc + (curr.TotalRevenue || 0), 0);
        const totalCustomers = summaryData.reduce((acc: number, curr: any) => acc + (curr.CustomerCount || 0), 0);
        const avgPrice = totalCustomers > 0 ? totalRevenue / totalCustomers : 0;

        return {
            revenue: totalRevenue.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' }),
            customers: totalCustomers.toLocaleString(),
            avgPrice: avgPrice.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })
        };
    }, [summaryData, hasSummary]);

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-4 rounded-lg shadow-lg border border-slate-100 ring-1 ring-slate-100">
                    <p className="font-semibold text-slate-800 mb-2">{label}</p>
                    {payload.map((entry: any, index: number) => (
                        <div key={index} className="flex items-center gap-2 text-sm mb-1">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                            <span className="text-slate-500">{entry.name}:</span>
                            <span className="font-semibold text-slate-900">
                                {typeof entry.value === 'number' && entry.name.toLowerCase().includes('revenue')
                                    ? entry.value.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })
                                    : entry.value}
                            </span>
                        </div>
                    ))}
                </div>
            );
        }
        return null;
    };

    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    // Export functionality with Report Type
    const handleExport = async (type = 'all') => {
        try {
            const response = await fetch(`${API_BASE_URL}/export?report_type=${type}&t=${new Date().getTime()}`, {
                method: 'GET',
            });

            if (!response.ok) {
                throw new Error('Export failed');
            }

            // Get filename from header or default
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            // Simple logic for filename based on type
            a.download = type === 'all' ? "Full_Data_Export.xlsx" :
                type === 'service' ? "Service_Summary.xlsx" : "Customer_Summary.xlsx";
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            setIsExportMenuOpen(false); // Close menu
        } catch (err) {
            console.error("Export error:", err);
            alert('Failed to download Excel file. Please try again.');
        }
    };

    const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);

    return (
        <div className="w-full max-w-7xl mx-auto space-y-8 pb-12 font-sans text-slate-900">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-1 animate-slide-up">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">{fileName}</h2>
                    <div className="flex items-center gap-2 mt-2 text-slate-500 text-sm font-medium">
                        <Layers className="w-4 h-4" />
                        <span>{groupingInfo}</span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full mx-1"></span>
                        <span className="text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <Activity className="w-3 h-3" /> Analysis Ready
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {/* Export Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm font-medium z-20"
                        >
                            <FileSpreadsheet className="w-4 h-4" />
                            Export Options
                            <ChevronDown className={`w-4 h-4 transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isExportMenuOpen && (
                            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                                <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    Select Report Type
                                </div>

                                <button
                                    onClick={() => handleExport('customer')}
                                    className="w-full text-left px-4 py-3 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition-colors flex items-center gap-2"
                                >
                                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                    <div>
                                        <div className="font-medium">Customer Summary</div>
                                        <div className="text-xs text-slate-400">By Customer name & SIDs</div>
                                    </div>
                                </button>

                                <button
                                    onClick={() => handleExport('service')}
                                    className="w-full text-left px-4 py-3 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition-colors flex items-center gap-2"
                                >
                                    <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                                    <div>
                                        <div className="font-medium">Service Summary</div>
                                        <div className="text-xs text-slate-400">By Service & Revenue</div>
                                    </div>
                                </button>

                                <div className="h-px bg-slate-100 my-1"></div>

                                <button
                                    onClick={() => handleExport('all')}
                                    className="w-full text-left px-4 py-3 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition-colors flex items-center gap-2"
                                >
                                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                    <div>
                                        <div className="font-medium">Full Complete Report</div>
                                        <div className="text-xs text-slate-400">All sheets including Raw Data</div>
                                    </div>
                                </button>
                            </div>
                        )}
                    </div>
                    <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full font-semibold border border-slate-200">
                        {originalData?.length || 0} Records
                    </span>
                </div>
            </div>

            {/* Key Metrics Cards */}
            {hasSummary && globalMetrics && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in">
                    <div className="glass-card p-6 rounded-2xl hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                <DollarSign className="w-6 h-6" />
                            </div>
                            <span className="text-xs font-bold text-emerald-600 flex items-center bg-emerald-50 px-2 py-1 rounded-full">
                                <ArrowUpRight className="w-3 h-3 mr-1" /> Revenue
                            </span>
                        </div>
                        <p className="text-slate-500 text-sm font-medium">Total Revenue</p>
                        <h3 className="text-2xl font-bold text-slate-900 mt-1">{globalMetrics.revenue}</h3>
                    </div>

                    <div className="glass-card p-6 rounded-2xl hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
                                <Users className="w-6 h-6" />
                            </div>
                            <span className="text-xs font-bold text-slate-600 flex items-center bg-slate-100 px-2 py-1 rounded-full">
                                Active
                            </span>
                        </div>
                        <p className="text-slate-500 text-sm font-medium">Total Customers</p>
                        <h3 className="text-2xl font-bold text-slate-900 mt-1">{globalMetrics.customers}</h3>
                    </div>

                    <div className="glass-card p-6 rounded-2xl hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                            <span className="text-xs font-bold text-indigo-600 flex items-center bg-indigo-50 px-2 py-1 rounded-full">
                                Avg
                            </span>
                        </div>
                        <p className="text-slate-500 text-sm font-medium">Average Ticket Size</p>
                        <h3 className="text-2xl font-bold text-slate-900 mt-1">{globalMetrics.avgPrice}</h3>
                    </div>
                </div>
            )}

            {/* Performance Charts */}
            {hasSummary && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Bar Chart - Spans 2 columns */}
                    <div className="lg:col-span-2 glass-card p-8 rounded-2xl">
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-slate-900">
                                {isServiceGrouping ? 'Revenue by Service' : 'Revenue Trends'}
                            </h3>
                            <p className="text-sm text-slate-500">Comparing total revenue performance across groups.</p>
                        </div>
                        <div className="h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={summaryData} barSize={40}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey={groupingKey}
                                        hide={true}
                                    />
                                    <YAxis
                                        stroke="#94a3b8"
                                        style={{ fontSize: '12px', fontWeight: 500 }}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                                    />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                    <Bar dataKey="TotalRevenue" name="Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Customer Count Chart - Spans 1 column */}
                    <div className="glass-card p-8 rounded-2xl">
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-slate-900">Customer Volume</h3>
                            <p className="text-sm text-slate-500">Active users per group.</p>
                        </div>
                        <div className="h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={summaryData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey={groupingKey}
                                        stroke="#94a3b8"
                                        style={{ fontSize: '12px', fontWeight: 500 }}
                                        tickLine={false}
                                        axisLine={false}
                                        dy={10}
                                        angle={-45}
                                        textAnchor="end"
                                        height={60}
                                        hide={true} // Hide X Axis on small chart for cleanliness
                                    />
                                    <YAxis hide={true} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area
                                        type="monotone"
                                        dataKey="CustomerCount"
                                        name="Customers"
                                        stroke="#f59e0b"
                                        fill="#fbbf24"
                                        fillOpacity={0.1}
                                        strokeWidth={3}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            {/* Variable Frequency Grid */}
            {variableAnalysis && Object.keys(variableAnalysis).length > 0 && (
                <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-2 px-1">
                        <h3 className="text-xl font-bold text-slate-900">Variable Insights</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {Object.entries(variableAnalysis).map(([key, values]: [string, any]) => {
                            if (!values || values.length === 0) return null;
                            if (['sid', 'hargaPelanggan', 'namaPelanggan'].includes(key)) return null;

                            const pieData = values.slice(0, 5).map((item: any) => ({
                                ...item,
                                value: (item.value === null || item.value === 'null') ? 'Lain-Lain' : item.value
                            }));

                            return (
                                <div key={key} className="glass-card p-6 rounded-2xl hover:shadow-md transition-all hover:-translate-y-1">
                                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100/50">
                                        <h4 className="font-semibold text-slate-800 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</h4>
                                        <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-md">{values.length} Unique</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        {/* Chart Side */}
                                        <div className="w-[120px] h-[120px] relative">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={pieData}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={30}
                                                        outerRadius={50}
                                                        paddingAngle={4}
                                                        dataKey="count"
                                                    >
                                                        {pieData.map((entry: any, index: number) => (
                                                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>

                                        {/* List Side */}
                                        <div className="flex-1 pl-4 space-y-2 max-h-[140px] overflow-y-auto custom-scrollbar">
                                            {pieData.map((item: any, idx: number) => (
                                                <div key={idx} className="flex justify-between items-center text-sm group cursor-default">
                                                    <div className="flex items-center gap-2 overflow-hidden">
                                                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}></div>
                                                        <span className="text-slate-600 truncate max-w-[100px]" title={String(item.value)}>{String(item.value)}</span>
                                                    </div>
                                                    <span className="font-medium text-slate-900">{item.count}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* Data Table Section */}
            <div className="glass-card rounded-2xl overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-200/50 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-bold text-slate-900">
                            {extractedData && extractedData.length > 0 ? 'Extracted Data' : 'Raw Data'}
                        </h3>
                        <p className="text-sm text-slate-500">Detailed view of processed records.</p>
                    </div>
                    <button onClick={() => handleExport()} className="text-sm text-brand-600 font-semibold hover:text-brand-700">Export Excel</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50/50">
                            <tr>
                                {(extractedData && extractedData.length > 0 ? extractedData : originalData) &&
                                    Object.keys((extractedData && extractedData.length > 0 ? extractedData : originalData)[0]).map((header) => (
                                        <th key={header} className="px-6 py-4 text-left font-semibold text-slate-500 uppercase tracking-wider text-xs whitespace-nowrap">
                                            {header}
                                        </th>
                                    ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {(extractedData && extractedData.length > 0 ? extractedData : originalData) &&
                                (extractedData && extractedData.length > 0 ? extractedData : originalData).slice(0, 50).map((row: any, i: number) => (
                                    <tr
                                        key={i}
                                        className="hover:bg-slate-50 transition-colors"
                                    >
                                        {Object.values(row).map((val: any, j) => (
                                            <td key={j} className="px-6 py-4 whitespace-nowrap text-slate-700">
                                                {val?.toString() || '-'}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
                <div className="px-8 py-4 bg-slate-50 border-t border-slate-200 text-center text-sm text-slate-500 font-medium">
                    Showing first 50 rows of {(extractedData && extractedData.length > 0 ? extractedData : originalData)?.length || 0} total records
                </div>
            </div>
        </div>
    );
}
