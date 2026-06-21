import React from 'react';

interface PlnLogoProps {
    className?: string;
    iconOnly?: boolean;
    height?: number | string;
}

export function PlnLogo({ className = '', iconOnly = false, height = 40 }: PlnLogoProps) {
    if (iconOnly) {
        return (
            <svg
                className={className}
                height={height}
                viewBox="0 0 60 60"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Yellow Box */}
                <rect width="60" height="60" rx="6" fill="#FFED00" />
                
                {/* 3 Blue Wavy Lines */}
                <path
                    d="M 12 36 Q 16.5 32, 21 36 T 39 36 T 48 36"
                    stroke="#00AFF0"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                />
                <path
                    d="M 12 43.5 Q 16.5 39.5, 21 43.5 T 39 43.5 T 48 43.5"
                    stroke="#00AFF0"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                />
                <path
                    d="M 12 51 Q 16.5 47, 21 51 T 39 51 T 48 51"
                    stroke="#00AFF0"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                />
                
                {/* Red Lightning Bolt */}
                <path
                    d="M 37.5 9 L 24 33 H 34 L 28 51 L 42.5 28.5 H 32.5 L 37.5 9 Z"
                    fill="#E30613"
                />
            </svg>
        );
    }

    return (
        <div className={`flex items-center gap-3.5 ${className}`}>
            {/* Logo Icon */}
            <svg
                height={height}
                viewBox="0 0 60 60"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="flex-shrink-0"
            >
                {/* Yellow Box */}
                <rect width="60" height="60" rx="6" fill="#FFED00" />
                
                {/* 3 Blue Wavy Lines */}
                <path
                    d="M 12 36 Q 16.5 32, 21 36 T 39 36 T 48 36"
                    stroke="#00AFF0"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                />
                <path
                    d="M 12 43.5 Q 16.5 39.5, 21 43.5 T 39 43.5 T 48 43.5"
                    stroke="#00AFF0"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                />
                <path
                    d="M 12 51 Q 16.5 47, 21 51 T 39 51 T 48 51"
                    stroke="#00AFF0"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                />
                
                {/* Red Lightning Bolt */}
                <path
                    d="M 37.5 9 L 24 33 H 34 L 28 51 L 42.5 28.5 H 32.5 L 37.5 9 Z"
                    fill="#E30613"
                />
            </svg>
            
            {/* Logo Text */}
            <div className="flex flex-col justify-center leading-none">
                <span 
                    className="font-black text-slate-900 tracking-wide font-sans select-none"
                    style={{ 
                        fontSize: `calc(${typeof height === 'number' ? height + 'px' : height} * 0.52)`,
                        color: '#00AFF0'
                    }}
                >
                    PLN
                </span>
                <span 
                    className="font-semibold text-slate-500 font-sans tracking-tight select-none mt-0.5"
                    style={{ 
                        fontSize: `calc(${typeof height === 'number' ? height + 'px' : height} * 0.38)`,
                        color: '#2E4D58'
                    }}
                >
                    Icon Plus
                </span>
            </div>
        </div>
    );
}
