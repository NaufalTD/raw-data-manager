import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { FileUpload } from '../components/FileUpload';
import { Dashboard } from '../components/Dashboard';
import { PlnLogo } from '../components/PlnLogo';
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
        <div className="min-h-screen bg-slate-50 relative overflow-hidden text-slate-900 selection:bg-blue-100 selection:text-blue-700 font-sans">
            <Head>
                <title>Raw Data Manager - Dashboard Analisis</title>
                <meta name="description" content="Platform manajemen dan analisis data otomatis" />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            {/* Cursor Glow Effect Layer */}
            <div
                className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300 opacity-60"
                style={{
                    background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(0, 175, 240, 0.15), transparent 40%)`,
                }}
            />

            {/* Main Content */}
            <main className="relative z-10 flex flex-col items-center min-h-screen py-12 px-4 sm:px-6 lg:px-8">
                {/* Header Area */}
                <div className="w-full max-w-7xl mb-12 flex flex-col items-center text-center space-y-4 animate-in">
                    <div className="mb-2">
                        <PlnLogo height={70} />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-center">
                        <span className="bg-gradient-to-r from-slate-900 via-blue-800 to-slate-900 bg-clip-text text-transparent">
                            Transform your data
                        </span>
                        <br />
                        <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-amber-500 bg-clip-text text-transparent">
                            into insights.
                        </span>
                    </h1>
                    <p className="text-lg text-slate-600 max-w-2xl font-medium mx-auto">
                        Upload your spreadsheet to automatically group by year, calculate averages, and visualize trends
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
                                <div className="bg-amber-50 w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-amber-600">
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
                                className="group flex items-center gap-2 px-5 py-2.5 bg-white text-slate-600 rounded-full hover:bg-slate-50 hover:text-blue-600 border border-slate-200 shadow-sm transition-all hover:shadow-md font-medium text-sm"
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
