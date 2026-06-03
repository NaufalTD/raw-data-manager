import React, { useState, useCallback } from 'react';
import axios from 'axios';
import { Upload, FileUp, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface FileUploadProps {
    onUploadSuccess: (data: any) => void;
}

export function FileUpload({ onUploadSuccess }: FileUploadProps) {
    const [uploadType, setUploadType] = useState<'standard' | 'ticketing'>('standard');
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setIsDragging(true);
        } else if (e.type === 'dragleave') {
            setIsDragging(false);
        }
    }, []);

    const uploadFile = async (file: File) => {
        if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls') && !file.name.endsWith('.csv')) {
            setError('Please upload a valid Excel or CSV file (.xlsx, .xls, .csv)');
            return;
        }

        setIsUploading(true);
        setError(null);
        setSuccess(false);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', uploadType);

        try {
            const response = await axios.post('http://localhost:8000/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setSuccess(true);
            setTimeout(() => {
                onUploadSuccess(response.data);
            }, 800);
        } catch (err: any) {
            console.error('Upload failed:', err);

            if (err.response) {
                console.log('Error response data:', err.response.data);
                console.log('Error status:', err.response.status);
                setError(err.response?.data?.detail || `Server error (${err.response.status})`);
            } else if (err.request) {
                console.log('No response received:', err.request);
                setError('Cannot connect to server. Make sure backend is running on http://localhost:8000');
            } else {
                console.log('Error message:', err.message);
                setError(`Upload error: ${err.message}`);
            }
        } finally {
            setIsUploading(false);
        }
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            uploadFile(e.dataTransfer.files[0]);
        }
    }, [uploadType]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            uploadFile(e.target.files[0]);
        }
    };

    return (
        <div className="w-full max-w-3xl mx-auto mb-12 animate-slide-up">
            {/* Upload Type Toggle */}
            <div className="flex justify-center mb-6">
                <div className="bg-slate-100 p-1 rounded-xl flex gap-1 shadow-sm border border-slate-200">
                    <button
                        onClick={() => setUploadType('standard')}
                        className={cn(
                            "px-6 py-2 rounded-lg text-sm font-semibold transition-all duration-200",
                            uploadType === 'standard'
                                ? "bg-white text-indigo-600 shadow-sm ring-1 ring-black/5"
                                : "text-slate-500 hover:text-slate-700 hover:bg-slate-200"
                        )}
                    >
                        Standard Import
                    </button>
                    <button
                        onClick={() => setUploadType('ticketing')}
                        className={cn(
                            "px-6 py-2 rounded-lg text-sm font-semibold transition-all duration-200",
                            uploadType === 'ticketing'
                                ? "bg-white text-indigo-600 shadow-sm ring-1 ring-black/5"
                                : "text-slate-500 hover:text-slate-700 hover:bg-slate-200"
                        )}
                    >
                        Ticketing Import
                    </button>
                </div>
            </div>

            <div
                className={cn(
                    "relative rounded-2xl p-16 text-center transition-all duration-300 ease-out transform",
                    "border-2 border-dashed backdrop-blur-sm",
                    isDragging
                        ? "border-indigo-500 bg-gradient-to-br from-indigo-50/90 to-purple-50/90 scale-105 shadow-2xl"
                        : "border-slate-200 bg-white/60 hover:bg-white/80 hover:border-slate-300 hover:shadow-xl",
                    isUploading && "opacity-60 pointer-events-none",
                    success && "border-green-400 bg-gradient-to-br from-green-50/90 to-emerald-50/90"
                )}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleChange}
                    accept=".xlsx, .xls, .csv"
                    disabled={isUploading}
                />

                <div className="flex flex-col items-center justify-center space-y-6">
                    <div className={cn(
                        "relative p-6 rounded-full transition-all duration-300",
                        isDragging && "bg-brand-50 scale-110",
                        !isDragging && !isUploading && !success && "bg-slate-50",
                        success && "bg-emerald-50"
                    )}>
                        {isUploading ? (
                            <Loader2 className="w-12 h-12 text-brand-600 animate-spin" />
                        ) : success ? (
                            <CheckCircle className="w-12 h-12 text-emerald-600 animate-in" />
                        ) : (
                            <Upload className={cn(
                                "w-12 h-12 transition-all duration-300",
                                isDragging ? "text-brand-600" : "text-slate-400"
                            )} />
                        )}

                        {/* Decorative rings - calmer */}
                        <div className={cn(
                            "absolute inset-0 rounded-full transition-all duration-300 border-4",
                            isDragging ? "border-brand-100" : "border-transparent"
                        )} />
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-xl font-bold text-slate-800">
                            {isUploading ? "Uploading Data..." : success ? "Upload Complete!" : `Upload ${uploadType === 'standard' ? 'Standard' : 'Ticketing'} File`}
                        </h3>
                        <p className="text-slate-500 font-medium max-w-xs mx-auto">
                            {success ? "Preparing your dashboard..." : "Drag & drop your .xlsx or .csv file here, or click to browse"}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {['.XLSX', '.XLS', '.CSV'].map((ext) => (
                            <span
                                key={ext}
                                className="px-3 py-1 rounded-md bg-slate-100 text-slate-500 text-xs font-bold border border-slate-200"
                            >
                                {ext}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {error && (
                <div className="mt-6 p-5 rounded-xl bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 flex items-start text-red-800 shadow-md animate-in">
                    <AlertCircle className="w-6 h-6 mr-3 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                        <p className="font-semibold mb-1">Upload Failed</p>
                        <p className="text-sm opacity-90">{error}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
