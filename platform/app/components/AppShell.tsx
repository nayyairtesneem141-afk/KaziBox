'use client';

import React from 'react';
import { Sidebar } from '../(workspace)/components/Sidebar';
import { TopBar } from '../(workspace)/components/TopBar';
import { MobileBottomNav } from '../(workspace)/components/MobileBottomNav';
import { AudioAndVoiceProvider } from './AudioAndVoiceProvider';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <AudioAndVoiceProvider>
      <div className="min-h-screen bg-[#f5f5f3] flex flex-row">
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Main App Container */}
        <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-0">
          {/* Top Navigation Bar */}
          <TopBar />

          {/* Dynamic Viewport */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>

        {/* Mobile Floating 4-Tab Pill Navigation */}
        <MobileBottomNav />
      </div>
    </AudioAndVoiceProvider>
  );
};
