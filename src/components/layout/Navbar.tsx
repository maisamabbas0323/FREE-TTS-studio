/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState } from 'react';
import { Home, History, Music, Settings } from 'lucide-react';
import { ThemeType } from '../../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'studio', label: 'Studio', icon: Home },
    { id: 'audio', label: 'Audio', icon: Music },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Desktop Left Floating Navigation */}
      <nav className="fixed left-6 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-center py-6 gap-6 w-16 glass rounded-full shadow-2xl h-[420px] my-auto" aria-label="Main navigation">
        <div className="text-white/80 mb-2 flex flex-col items-center">
          <div className="relative flex items-center justify-center p-2 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.15)] hover:scale-105 transition-all duration-300">
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-indigo-400">
              <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 1.5" className="opacity-60" />
              <rect x="7" y="12" width="2" height="8" rx="1" fill="currentColor" />
              <rect x="11.5" y="8" width="2" height="16" rx="1" fill="currentColor" />
              <rect x="16" y="5" width="2" height="22" rx="1" fill="currentColor" />
              <rect x="20.5" y="9" width="2" height="14" rx="1" fill="currentColor" />
              <rect x="25" y="13" width="2" height="6" rx="1" fill="currentColor" />
            </svg>
          </div>
        </div>

        <div className="flex flex-col gap-3 relative">
          {/* Animated active indicator */}
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`nav-item p-3 rounded-full relative group transition-all duration-300 ${
                  isActive ? 'nav-active text-white scale-105' : ''
                }`}
                title={item.label}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                {isActive && (
                  <div className="absolute inset-0 rounded-full bg-white/[0.06] border border-white/[0.12] nav-indicator" />
                )}
                <Icon className={`h-5 w-5 transition-transform duration-300 ${isActive ? '' : 'group-hover:scale-105'}`} />

                <div className="absolute left-16 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-[#121212]/95 text-white text-[10px] uppercase tracking-wider font-semibold rounded-lg shadow-xl opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 border border-white/10 whitespace-nowrap z-50">
                  {item.label}
                </div>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Bottom Floating Navigation */}
      <nav className="fixed bottom-5 left-4 right-4 z-40 md:hidden flex items-center justify-around py-2 px-3 glass rounded-2xl shadow-xl" aria-label="Mobile navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center w-11 h-11 rounded-xl transition-all duration-300 relative ${
                isActive
                  ? 'text-white bg-white/10 scale-105'
                  : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="h-4.5 w-4.5 mb-0.5" />
              <span className="text-[10px] font-semibold uppercase tracking-wide leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
