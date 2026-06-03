import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { FileUpload } from '../components/FileUpload';
import { Dashboard } from '../components/Dashboard';
import { Activity, Database, LayoutGrid, RefreshCw } from 'lucide-react';

export default function Home() {
    const [data, setData] = useState(null);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    // Handle Cursor Glow Logic
    useEffect(() => {
        const handleMouseMove = (event) => {
            setMousePosition({
                x: event.clientX,
                y: event.clientY,
            });
        };

        window.addEventListener('mousemove', handleMouseMove);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, []);

    const handleUploadSuccess = (uploadedData) => {
        setData(uploadedData);
    };

    const handleReset = () => {
        setData(null);
    };

    return (
        <div className="min-h-screen bg-slate-50 relative overflow-hidden text-slate-900 selection:bg-indigo-100 selection:text-indigo-700 font-sans">
            <Head>
                <title>Raw Data Manager - Dashboard Analisis</title>
                <meta name="description" content="Platform manajemen dan analisis data otomatis" />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            {/* Cursor Glow Effect Layer */}
            <div
                className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300 opacity-60"
                style={{
                    background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(99, 102, 241, 0.15), transparent 40%)`,
                }}
            />

            {/* Main Content */}
            <main className="relative z-10 flex flex-col items-center min-h-screen py-12 px-4 sm:px-6 lg:px-8">
                {/* Header Area */}
                <div className="w-full max-w-7xl mb-12 flex flex-col items-center text-center space-y-4 animate-in">
                    <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 mb-2">
                        <div className="bg-indigo-50 p-2 rounded-xl">
                            <Database className="w-8 h-8 text-indigo-600" />
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-indigo-800 to-slate-900">
                        Raw Data Manager
                    </h1>
                    <p className="text-lg text-slate-600 max-w-2xl font-medium">
                        Upload raw Excel/CSV data and instantly generate interactive analytical dashboards with automatic insights.
                    </p>
                </div>

                {/* Conditional Rendering */}
                {!data ? (
                    <div className="w-full max-w-4xl animate-slide-up">
                        <div className="glass-panel rounded-3xl p-1 shadow-lg">
                            <FileUpload onUploadSuccess={handleUploadSuccess} />
                        </div>

                        {/* Feature Grid (Only show on upload screen) */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 px-4">
                            <div className="glass-card p-6 rounded-2xl">
                                <div className="bg-blue-50 w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-blue-600">
                                    <LayoutGrid className="w-5 h-5" />
                                </div>
                                <h3 className="font-bold text-slate-900 mb-2">Smart Dashboard</h3>
                                <p className="text-sm text-slate-500">Automatically visualizes key metrics, revenue trends, and customer distribution.</p>
                            </div>
                            <div className="glass-card p-6 rounded-2xl">
                                <div className="bg-emerald-50 w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-emerald-600">
                                    <Activity className="w-5 h-5" />
                                </div>
                                <h3 className="font-bold text-slate-900 mb-2">Instant Analysis</h3>
                                <p className="text-sm text-slate-500">Processes thousands of rows in seconds using optimized backend engines.</p>
                            </div>
                            <div className="glass-card p-6 rounded-2xl">
                                <div className="bg-purple-50 w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-purple-600">
                                    <Database className="w-5 h-5" />
                                </div>
                                <h3 className="font-bold text-slate-900 mb-2">Dual Mode</h3>
                                <p className="text-sm text-slate-500">Support for both Standard Financial Reports and Ticketing System data.</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="flex justify-center mb-8">
                            <button
                                onClick={handleReset}
                                className="group flex items-center gap-2 px-5 py-2.5 bg-white text-slate-600 rounded-full hover:bg-slate-50 hover:text-indigo-600 border border-slate-200 shadow-sm transition-all hover:shadow-md font-medium text-sm"
                            >
                                <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                                Upload Another File
                            </button>
                        </div>
                        <Dashboard data={data} />
                    </div>
                )}
            </main>
        </div>
    );
}
