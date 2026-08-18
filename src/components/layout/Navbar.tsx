/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, History, Music, Key, Settings, Moon } from 'lucide-react';
import { ThemeType } from '../../types';
import { useToast } from '../ui/Toast';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, theme, setTheme }) => {
  const { showToast } = useToast();

  const toggleTheme = () => {
    showToast('info', 'Light Mode', 'Light mode is coming soon!');
  };

  const navItems = [
    { id: 'studio', label: 'FREE-TTS studio', icon: Home },
    { id: 'audio', label: 'Audio', icon: Music },
    { id: 'api', label: 'API', icon: Key },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Custom logo SVG
  const Logo = () => (
    <div className="flex flex-col items-center justify-center p-2 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.15)] mb-6 hidden md:flex">
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-indigo-400"
      >
        <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 1.5" className="opacity-60" />
        <rect x="7" y="12" width="2" height="8" rx="1" fill="currentColor" />
        <rect x="11.5" y="8" width="2" height="16" rx="1" fill="currentColor" />
        <rect x="16" y="5" width="2" height="22" rx="1" fill="currentColor" />
        <rect x="20.5" y="9" width="2" height="14" rx="1" fill="currentColor" />
        <rect x="25" y="13" width="2" height="6" rx="1" fill="currentColor" />
      </svg>
    </div>
  );

  return (
    <>
      {/* Desktop Left Floating Navigation */}
      <nav className="fixed left-6 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-center py-6 gap-6 w-16 glass rounded-full shadow-2xl h-[520px] my-auto">
        {/* Top Brand Logo */}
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

        {/* Navigation Items */}
        <div className="flex flex-col gap-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`nav-item p-3 rounded-full relative group transition-all duration-200 ${
                  isActive ? 'nav-active text-white' : ''
                }`}
                title={item.label}
              >
                <Icon className="h-5 w-5 transition-transform duration-200 group-hover:scale-105" />
                
                {/* Tooltip on hover */}
                <div className="absolute left-16 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-[#121212]/95 text-white text-[10px] uppercase tracking-wider font-semibold rounded-lg shadow-xl opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 border border-white/10 whitespace-nowrap z-50">
                  {item.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="nav-item p-3 rounded-full mt-auto text-white/40 hover:text-white transition-all duration-200"
          title="Light Mode Coming Soon"
        >
          <Moon className="h-5 w-5" />
        </button>
      </nav>

      {/* Mobile Bottom Floating Navigation */}
      <nav className="fixed bottom-5 left-4 right-4 z-40 md:hidden flex items-center justify-around py-2 px-3 glass rounded-2xl shadow-xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center w-11 h-11 rounded-xl transition-all ${
                isActive
                  ? 'text-white bg-white/10'
                  : 'text-white/40 hover:text-white'
              }`}
            >
              <Icon className="h-4.5 w-4.5 mb-0.5" />
              <span className="text-[7.5px] font-semibold uppercase tracking-wide leading-none">{item.label}</span>
            </button>
          );
        })}
        <button
          onClick={toggleTheme}
          className="flex flex-col items-center justify-center w-11 h-11 rounded-xl text-white/40 hover:text-white transition-all"
        >
          <Moon className="h-4.5 w-4.5 mb-0.5" />
          <span className="text-[7.5px] font-semibold uppercase tracking-wide leading-none">Theme</span>
        </button>
      </nav>
    </>
  );
};
