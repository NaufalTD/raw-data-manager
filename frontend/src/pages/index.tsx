import Head from 'next/head';
import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Dashboard } from '@/components/Dashboard';
import { BarChart3, Sparkles, Zap } from 'lucide-react';

export default function Home() {
    const [data, setData] = useState<any>(null);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 text-slate-900 font-sans">
            <Head>
                <title>Raw Data Manager - Transform Your Data</title>
                <meta name="description" content="Excel Data Processor and Dashboard with AI-powered insights" />
            </Head>

            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform">
                            <BarChart3 className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                                Data Manager
                            </h1>
                            <p className="text-xs text-slate-500 font-medium">Transform data into insights</p>
                        </div>
                    </div>
                    {data && (
                        <button
                            onClick={() => setData(null)}
                            className="px-6 py-2.5 text-sm font-semibold text-slate-700 hover:text-indigo-600 transition-colors bg-slate-100 hover:bg-slate-200 rounded-xl"
                        >
                            Upload New File
                        </button>
                    )}
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {!data ? (
                    <div className="space-y-16">
                        {/* Hero Section */}
                        <div className="text-center max-w-3xl mx-auto space-y-6 animate-slide-up">
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full text-indigo-700 text-sm font-semibold mb-4">
                                <Sparkles className="w-4 h-4" />
                                Powered by Advanced Analytics
                            </div>
                            <h2 className="text-5xl md:text-6xl font-extrabold tracking-tight">
                                <span className="bg-gradient-to-r from-slate-900 via-indigo-800 to-purple-900 bg-clip-text text-transparent">
                                    Transform your data
                                </span>
                                <br />
                                <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                                    into insights.
                                </span>
                            </h2>
                            <p className="text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
                                Upload your spreadsheet to automatically group by year, calculate averages, and visualize trends with beautiful, interactive charts.
                            </p>
                        </div>

                        <FileUpload onUploadSuccess={setData} />

                        {/* Feature Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
                            <div className="group p-8 bg-white/60 backdrop-blur-sm rounded-2xl shadow-md hover:shadow-xl border border-slate-200 hover:border-indigo-200 transition-all duration-300 hover:-translate-y-1">
                                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg">
                                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                    </svg>
                                </div>
                                <h3 className="font-bold text-xl mb-3 text-slate-800">Easy Upload</h3>
                                <p className="text-slate-600 leading-relaxed">Drag and drop your Excel or CSV files to get started in seconds. No complex setup required.</p>
                            </div>

                            <div className="group p-8 bg-white/60 backdrop-blur-sm rounded-2xl shadow-md hover:shadow-xl border border-slate-200 hover:border-green-200 transition-all duration-300 hover:-translate-y-1">
                                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg">
                                    <Zap className="w-8 h-8" />
                                </div>
                                <h3 className="font-bold text-xl mb-3 text-slate-800">Auto Aggregation</h3>
                                <p className="text-slate-600 leading-relaxed">Automatically detects date columns and intelligently groups monthly data into yearly averages.</p>
                            </div>

                            <div className="group p-8 bg-white/60 backdrop-blur-sm rounded-2xl shadow-md hover:shadow-xl border border-slate-200 hover:border-purple-200 transition-all duration-300 hover:-translate-y-1">
                                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg">
                                    <BarChart3 className="w-8 h-8" />
                                </div>
                                <h3 className="font-bold text-xl mb-3 text-slate-800">Instant Visualization</h3>
                                <p className="text-slate-600 leading-relaxed">Interactive charts and beautiful graphs generated instantly from your processed data.</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <Dashboard data={data} />
                )}
            </main>

            {/* Footer */}
            <footer className="mt-20 py-8 border-t border-slate-200 bg-white/50 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 text-sm">
                    <p>© 2026 Data Manager. Built with Next.js, FastAPI, and ❤️</p>
                </div>
            </footer>
        </div>
    );
}
