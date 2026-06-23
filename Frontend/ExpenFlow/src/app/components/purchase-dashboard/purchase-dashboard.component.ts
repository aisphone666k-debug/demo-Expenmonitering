import { Component, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { DataService, ExpenseItem } from '../../services/data.service';
import { CurrencyPipe, PercentPipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-purchase-dashboard',
  standalone: true,
  imports: [CurrencyPipe, PercentPipe, DecimalPipe, FormsModule],
  template: `
    <div class="flex h-screen bg-slate-950 font-sans text-slate-100 overflow-hidden">
      <!-- Sidebar - Inspired by dark theme of image_716a61.jpg -->
      <aside class="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        <!-- Brand Header -->
        <div class="h-16 px-6 flex items-center gap-3 border-b border-slate-800">
          <div class="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <span class="text-lg font-bold tracking-tight text-white">Expen<span class="text-indigo-400">Flow</span></span>
        </div>

        <!-- Navigation Links -->
        <nav class="flex-1 px-4 py-6 space-y-2.5 overflow-y-auto">
          <!-- Budget & Operations -->
          <a
            (click)="activeMenu.set('dashboard')"
            [class]="activeMenu() === 'dashboard' 
              ? 'flex items-center justify-between px-4 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold shadow-md shadow-indigo-600/10 hover:bg-indigo-500 transition-all cursor-pointer' 
              : 'flex items-center justify-between px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 text-sm transition-all cursor-pointer'"
          >
            <div class="flex items-center gap-3">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
              </svg>
              Budget & Operations
            </div>
          </a>

          <!-- Receive from vendor -->
          <a
            (click)="activeMenu.set('receive_from_vendor')"
            [class]="activeMenu() === 'receive_from_vendor' 
              ? 'flex items-center justify-between px-4 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold shadow-md shadow-indigo-600/10 hover:bg-indigo-500 transition-all cursor-pointer' 
              : 'flex items-center justify-between px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 text-sm transition-all cursor-pointer'"
          >
            <div class="flex items-center gap-3">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
              </svg>
              Receive from Vendor
            </div>
            <span class="bg-slate-950 text-indigo-400 border border-slate-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {{ activePoCount() }}
            </span>
          </a>

          <!-- User Postpone request -->
          <a
            (click)="activeMenu.set('user_postpone')"
            [class]="activeMenu() === 'user_postpone' 
              ? 'flex items-semibold justify-between px-4 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold shadow-md shadow-indigo-600/10 hover:bg-indigo-500 transition-all cursor-pointer' 
              : 'flex items-center justify-between px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 text-sm transition-all cursor-pointer'"
          >
            <div class="flex items-center gap-3">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              User Postpone
            </div>
            @if (pendingPostponeCount() > 0) {
              <span class="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                {{ pendingPostponeCount() }}
              </span>
            }
          </a>

          <!-- User Receive Request -->
          <a
            (click)="activeMenu.set('user_receive')"
            [class]="activeMenu() === 'user_receive' 
              ? 'flex items-center justify-between px-4 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold shadow-md shadow-indigo-600/10 hover:bg-indigo-500 transition-all cursor-pointer' 
              : 'flex items-center justify-between px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 text-sm transition-all cursor-pointer'"
          >
            <div class="flex items-center gap-3">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-5 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
              </svg>
              User Receive
            </div>
            @if (pendingReceiveCount() > 0) {
              <span class="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                {{ pendingReceiveCount() }}
              </span>
            }
          </a>

          <!-- Divider -->
          <div class="border-t border-slate-850 my-2"></div>

          <a
            (click)="goToUserView()"
            class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 text-sm transition-all cursor-pointer"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
            </svg>
            Switch to Requestor View
          </a>
        </nav>

        <!-- User Information & Log out -->
        <div class="p-4 border-t border-slate-800">
          <div class="flex items-center gap-3 px-2 py-3 rounded-xl bg-slate-950/40 border border-slate-800/50 mb-3">
            <div class="w-9 h-9 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm">
              {{ operatorInitials() }}
            </div>
            <div class="overflow-hidden">
              <div class="text-xs font-semibold text-slate-200 truncate">{{ operatorName() }}</div>
              <div class="text-[10px] text-indigo-400 font-semibold uppercase tracking-wider">Purchase Role</div>
            </div>
          </div>
          <button
            (click)="logout()"
            class="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-slate-800 hover:bg-red-950/20 hover:text-red-300 hover:border-red-900/50 text-xs font-medium text-slate-400 transition-all cursor-pointer"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      <!-- Main Layout Panel -->
      <main class="flex-1 flex flex-col min-w-0 bg-slate-950">
        <!-- Top Header -->
        <header class="h-16 border-b border-slate-900 flex items-center justify-between px-8 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 shrink-0">
          <div>
            <h1 class="text-lg font-bold text-white">Purchase Operations Center</h1>
            <p class="text-[11px] text-slate-400 mt-0.5 font-medium">Verify PO receipts, postponement requests, and check budget ceilings</p>
          </div>
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Control Room Connected
          </span>
        </header>

        <!-- Scrollable Dashboard Grid -->
        <div class="flex-1 overflow-y-auto p-8 space-y-8">
          
          @if (activeMenu() === 'dashboard') {
            <!-- Grid: Overview Cards & Budget Warnings -->
            <div class="grid grid-cols-1 xl:grid-cols-3 gap-8">
              
              <!-- PR & PO General Stats (Left / Span 2) -->
              <div class="xl:col-span-2 space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <!-- PR Widget -->
                  <div class="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl relative overflow-hidden group">
                    <div class="absolute right-0 top-0 translate-x-4 -translate-y-4 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all duration-500"></div>
                    <div class="flex items-center justify-between mb-4">
                      <span class="text-xs font-semibold uppercase tracking-wider text-slate-400">Total active PR</span>
                      <div class="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                      </div>
                    </div>
                    <div class="text-2xl font-bold text-white tracking-tight">{{ prTotalValue() | currency:'THB':'symbol-narrow':'1.0-0' }}</div>
                    <p class="text-[10px] text-indigo-400 mt-2 font-semibold">{{ prCount() }} pending PR lines</p>
                  </div>

                  <!-- PO Widget -->
                  <div class="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl relative overflow-hidden group">
                    <div class="absolute right-0 top-0 translate-x-4 -translate-y-4 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all duration-500"></div>
                    <div class="flex items-center justify-between mb-4">
                      <span class="text-xs font-semibold uppercase tracking-wider text-slate-400">Total active PO</span>
                      <div class="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-5 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
                        </svg>
                      </div>
                    </div>
                    <div class="text-2xl font-bold text-white tracking-tight">{{ poTotalValue() | currency:'THB':'symbol-narrow':'1.0-0' }}</div>
                    <p class="text-[10px] text-emerald-400 mt-2 font-semibold">{{ poCount() }} active PO lines</p>
                  </div>

                  <!-- Pending actions Widget -->
                  <div class="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl relative overflow-hidden group">
                    <div class="absolute right-0 top-0 translate-x-4 -translate-y-4 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all duration-500"></div>
                    <div class="flex items-center justify-between mb-4">
                      <span class="text-xs font-semibold uppercase tracking-wider text-slate-400">Requests Pending Approval</span>
                      <div class="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                        </svg>
                      </div>
                    </div>
                    <div class="text-2xl font-bold text-white tracking-tight">{{ pendingActionsCount() }}</div>
                    <p class="text-[10px] text-amber-400 mt-2 font-semibold">Postpone & receive items queued</p>
                  </div>
                </div>

                <!-- Analytics Charts Grid Section -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 my-6">
                  
                  <!-- Chart 1: Budget Utilization -->
                  <div class="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between min-h-[300px]">
                    <div>
                      <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Chart 1: Budget Utilization</h3>
                      <div class="space-y-5">
                        @for (dept of chart1Data(); track dept.name) {
                          <div class="space-y-2">
                            <div class="flex justify-between text-xs font-semibold">
                              <span class="text-slate-300">{{ dept.name }}</span>
                              <span class="text-slate-400 font-mono">{{ dept.rate | number:'1.0-0' }}%</span>
                            </div>
                            <div class="w-full bg-slate-950/60 border border-slate-850 rounded-full h-3.5 overflow-hidden p-0.5">
                              <div 
                                [style.width]="(dept.rate > 100 ? 100 : dept.rate) + '%'"
                                [class.bg-gradient-to-r]="true"
                                [class.from-indigo-600]="dept.rate < 90"
                                [class.to-indigo-500]="dept.rate < 90"
                                [class.from-amber-600]="dept.rate >= 90 && dept.rate < 100"
                                [class.to-amber-500]="dept.rate >= 90 && dept.rate < 100"
                                [class.from-red-600]="dept.rate >= 100"
                                [class.to-red-500]="dept.rate >= 100"
                                class="h-full rounded-full transition-all duration-500"
                              ></div>
                            </div>
                          </div>
                        }
                      </div>
                    </div>
                  </div>

                  <!-- Chart 2: Spend by Category (Top 3) -->
                  <div class="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between min-h-[300px]">
                    <div>
                      <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Chart 2: Spend by Category (Top 3)</h3>
                      <div class="space-y-5">
                        @for (cat of chart2Data(); track cat.name; let idx = $index) {
                          <div class="space-y-2">
                            <div class="flex justify-between text-xs font-semibold">
                              <span class="text-slate-300">{{ cat.name }}</span>
                              <span class="text-slate-400 font-mono">{{ cat.amount | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                            </div>
                            <div class="w-full bg-slate-950/60 border border-slate-850 rounded-full h-3.5 overflow-hidden p-0.5">
                              <div 
                                [style.width]="cat.pct + '%'"
                                [class.bg-gradient-to-r]="true"
                                [class.from-emerald-650]="idx === 0"
                                [class.to-emerald-500]="idx === 0"
                                [class.from-blue-600]="idx === 1"
                                [class.to-blue-500]="idx === 1"
                                [class.from-amber-600]="idx === 2"
                                [class.to-amber-500]="idx === 2"
                                class="h-full rounded-full transition-all duration-500"
                              ></div>
                            </div>
                          </div>
                        }
                      </div>
                    </div>
                  </div>

                  <!-- Chart 3: 6-Month Spend Trend -->
                  <div class="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between min-h-[320px]">
                    <div>
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider">Chart 3: 6-Month Spend Trend</h3>
                        @if (selectedMonthFilter()) {
                          <button (click)="clearMonthFilter()" class="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold bg-indigo-500/10 px-2 py-0.5 rounded-md cursor-pointer">
                            Clear Filter: {{ selectedMonthFilter() }} &times;
                          </button>
                        }
                      </div>
                      <div class="relative h-44 flex items-end justify-between px-6 pt-6 pb-2 bg-slate-950/20 rounded-2xl border border-slate-850">
                        <!-- Y-Axis Gridlines -->
                        <div class="absolute left-0 right-0 top-[25%] border-t border-slate-800/30 border-dashed pointer-events-none"></div>
                        <div class="absolute left-0 right-0 top-[50%] border-t border-slate-800/30 border-dashed pointer-events-none"></div>
                        <div class="absolute left-0 right-0 top-[75%] border-t border-slate-800/30 border-dashed pointer-events-none"></div>

                        @for (m of chart3Data(); track m.month) {
                          <div class="flex-1 flex flex-col items-center justify-end h-full relative group">
                            <!-- Bar Tooltip -->
                            <div class="absolute bottom-full mb-2 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-30 w-32 bg-slate-950 border border-slate-800 rounded-xl p-2 shadow-2xl text-center text-[10px]">
                              <span class="font-bold text-slate-200 block">{{ m.monthName }} 2026</span>
                              <span class="text-indigo-400 font-bold font-mono">{{ m.amount | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                            </div>

                            <!-- Vertical Bar -->
                            <div 
                              (click)="filterByMonth(m.month)"
                              [style.height]="m.heightPercent + '%'"
                              [class.from-indigo-600]="selectedMonthFilter() !== m.month"
                              [class.to-cyan-500]="selectedMonthFilter() !== m.month"
                              [class.from-cyan-500]="selectedMonthFilter() === m.month"
                              [class.to-indigo-650]="selectedMonthFilter() === m.month"
                              class="w-6 bg-gradient-to-t hover:from-indigo-500 hover:to-cyan-400 rounded-t-md transition-all duration-300 shadow-md group-hover:scale-x-105 cursor-pointer"
                            ></div>
                            
                            <!-- X-Axis Label -->
                            <span class="text-[10px] font-mono mt-2 text-slate-500 font-bold select-none group-hover:text-slate-350">
                              {{ m.monthName }}
                            </span>
                          </div>
                        }
                      </div>
                    </div>
                  </div>

                  <!-- Chart 4: PO Status Distribution -->
                  <div class="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between min-h-[320px]">
                    <div>
                      <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Chart 4: PO Status Distribution</h3>
                      <div class="flex items-center justify-center gap-8 py-2">
                        <!-- Donut Chart -->
                        <div 
                          class="relative w-28 h-28 rounded-full flex items-center justify-center shadow-lg shadow-black/30 border border-white/5 transition-transform duration-300 hover:scale-102"
                          [style.background]="chart4Data().gradient"
                        >
                          <!-- Inner Hole for Donut Effect -->
                          <div class="w-18 h-18 bg-slate-900 rounded-full flex items-center justify-center border border-white/5">
                            <div class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">POs</div>
                          </div>
                        </div>

                        <!-- Legend -->
                        <div class="space-y-2.5 text-xs font-semibold">
                          <div class="flex items-center gap-2">
                            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                            <span class="text-slate-300 font-mono text-xs">{{ chart4Data().receivedPct }}%</span>
                            <span class="text-slate-455 font-medium">Received</span>
                          </div>
                          <div class="flex items-center gap-2">
                            <span class="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"></span>
                            <span class="text-slate-300 font-mono text-xs">{{ chart4Data().pendingPct }}%</span>
                            <span class="text-slate-455 font-medium">Pending</span>
                          </div>
                          <div class="flex items-center gap-2">
                            <span class="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0"></span>
                            <span class="text-slate-300 font-mono text-xs">{{ chart4Data().postponedPct }}%</span>
                            <span class="text-slate-455 font-medium">Postponed</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                <!-- Tableau Bullet Graph Chart Section -->
                <section class="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl space-y-4 my-6">
                  <div class="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 class="text-sm font-bold text-slate-200 uppercase tracking-wider">Monthly Budget Bullet Chart (Tableau Style)</h2>
                      <p class="text-[10px] text-slate-455 mt-0.5">Centered solid bars show Actual Spent (PO + PR stacked). Horizontal reference lines show Target Budget ceilings.</p>
                    </div>
                    
                    <!-- Legend Visual -->
                    <div class="flex flex-wrap items-center gap-5 text-[10px] font-semibold">
                      <div class="flex items-center gap-1.5">
                        <span class="w-3 h-3 rounded bg-emerald-500 shrink-0"></span>
                        <span class="text-slate-400">PO Amount</span>
                      </div>
                      <div class="flex items-center gap-1.5">
                        <span class="w-3 h-3 rounded bg-indigo-500 shrink-0"></span>
                        <span class="text-slate-400">PR Amount</span>
                      </div>
                      <div class="flex items-center gap-1.5">
                        <span class="w-4 h-1 rounded bg-slate-400 shrink-0"></span>
                        <span class="text-slate-400">Target Budget</span>
                      </div>
                    </div>
                  </div>

                  <!-- Bullet Graph Visual -->
                  <div class="relative h-64 border-b border-slate-800 flex items-end justify-between pl-20 pr-10 pb-2 bg-slate-950/20 rounded-2xl pt-8">
                    <!-- Y-Axis Gridlines -->
                    <div class="absolute left-0 right-0 top-[25%] border-t border-slate-800/30 border-dashed pointer-events-none"></div>
                    <div class="absolute left-0 right-0 top-[50%] border-t border-slate-800/30 border-dashed pointer-events-none"></div>
                    <div class="absolute left-0 right-0 top-[75%] border-t border-slate-800/30 border-dashed pointer-events-none"></div>
                    
                    <!-- Y-Axis Labels -->
                    <div class="absolute left-4 top-8 bottom-8 flex flex-col justify-between text-[9px] text-slate-500 font-mono select-none pointer-events-none text-left h-[calc(100%-3rem)]">
                      <span class="absolute top-[0%] -translate-y-1/2">{{ tableauMaxVal() | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                      <span class="absolute top-[25%] -translate-y-1/2">{{ tableauMaxVal() * 0.75 | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                      <span class="absolute top-[50%] -translate-y-1/2">{{ tableauMaxVal() * 0.50 | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                      <span class="absolute top-[75%] -translate-y-1/2">{{ tableauMaxVal() * 0.25 | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                      <span class="absolute bottom-1 translate-y-1/2">฿0</span>
                    </div>

                    @for (m of tableauChartData(); track m.year_month) {
                      <div 
                        (click)="filterByMonth(m.year_month)"
                        [class.bg-indigo-900/5]="selectedMonthFilter() === m.year_month"
                        class="flex-1 max-w-[120px] h-full flex flex-col items-center justify-end relative group cursor-pointer transition-all duration-300 rounded-xl"
                      >
                        <!-- Tooltip -->
                        <div class="absolute bottom-full mb-3 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-30 w-56 bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-2xl shadow-black text-xs">
                          <div class="font-bold text-slate-200 mb-2 border-b border-slate-850 pb-1 flex justify-between items-center">
                            <span>{{ m.monthName }} 2026</span>
                            @if (m.exceedsBudget) {
                              <span class="text-[9px] text-red-400 bg-red-950/50 border border-red-900/30 px-1.5 py-0.5 rounded-md font-bold">OVER BUDGET</span>
                            }
                          </div>
                          <div class="space-y-1.5">
                            <div class="flex justify-between">
                              <span class="text-slate-400 flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>PO Amount</span>
                              <span class="font-mono font-bold text-slate-200">{{ m.poAmount | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                            </div>
                            <div class="flex justify-between">
                              <span class="text-slate-400 flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>PR Amount</span>
                              <span class="font-mono font-bold text-slate-200">{{ m.prAmount | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                            </div>
                            <div class="flex justify-between border-t border-slate-850 pt-1.5 font-bold text-indigo-300">
                              <span>Total Actual</span>
                              <span class="font-mono">{{ m.totalActual | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                            </div>
                            <div class="flex justify-between text-slate-555 border-t border-slate-850 pt-1 text-[10px]">
                              <span>Budget Ceiling</span>
                              <span class="font-mono">{{ m.targetBudget | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                            </div>
                          </div>
                        </div>

                        <!-- Tableau Graph Container -->
                        <div class="w-full h-full relative flex items-end justify-center">
                          
                          <!-- Shaded Target Background Zone (Wide, Light Shading) -->
                          <div 
                            [style.height]="m.targetHeightPercent + '%'"
                            class="absolute w-16 bg-slate-800/15 border-x border-slate-800/20 transition-all duration-300 bottom-0 z-1 rounded-t-sm"
                          ></div>

                          <!-- Target Budget Reference Line (Wide, thin horizontal bar) -->
                          <div 
                            [style.bottom]="m.targetHeightPercent + '%'"
                            [class.bg-red-500]="m.exceedsBudget"
                            [class.bg-slate-400]="!m.exceedsBudget"
                            class="absolute w-24 h-1 transition-all duration-300 z-10 rounded-full group-hover:scale-x-110 shadow-sm"
                          ></div>

                          <!-- Actual Spent Stacked Column (Nested and Narrower) -->
                          <div 
                            [style.height]="m.actualHeightPercent + '%'"
                            class="w-10 flex flex-col justify-end rounded-t-sm overflow-hidden transition-all duration-300 bottom-0 z-2 shadow-md"
                          >
                            <!-- PR Amount (Indigo, on top) -->
                            <div 
                              [style.height]="m.prHeightPercent + '%'" 
                              class="w-full bg-indigo-500 hover:bg-indigo-400 transition-colors"
                              title="PR"
                            ></div>
                            <!-- PO Amount (Emerald, base) -->
                            <div 
                              [style.height]="m.poHeightPercent + '%'" 
                              class="w-full bg-emerald-500 hover:bg-emerald-400 transition-colors"
                              title="PO"
                            ></div>
                          </div>

                        </div>

                        <!-- X-Axis Label -->
                        <span class="text-xs font-mono mt-3 select-none text-slate-400 font-semibold group-hover:text-slate-200">
                          {{ m.monthName }}
                        </span>
                      </div>
                    }
                  </div>
                </section>
              </div>

            <!-- Budget Overrun Warnings (Right / Span 1) - DETECTS BUDGET OVERRUNS -->
            <div class="xl:col-span-1 space-y-6">
              <div class="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                <!-- Header -->
                <div class="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-gradient-to-r from-slate-900 to-red-950/20">
                  <div class="flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
                    <h2 class="text-sm font-semibold text-slate-100 uppercase tracking-wide">Budget Overruns</h2>
                  </div>
                  <span class="text-slate-400 text-xs font-semibold">Inspected</span>
                </div>

                <!-- Overrun List -->
                <div class="p-6 space-y-4 max-h-[500px] overflow-y-auto">
                  @for (b of overrunBudgets(); track b.department) {
                    <div 
                      [class]="b.healthStatus === 'Exceeded' ? 'border-red-900/60 bg-red-950/15' : 'border-amber-900/60 bg-amber-950/15'"
                      class="border rounded-2xl p-4 space-y-3"
                    >
                      <div class="flex justify-between items-start">
                        <div>
                          <h4 class="text-xs font-bold text-slate-100">{{ b.department }}</h4>
                          <span class="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">{{ b.division }}</span>
                        </div>
                        <span 
                          [class]="b.healthStatus === 'Exceeded' ? 'bg-red-500/10 text-red-400 border-red-500/30' : 'bg-amber-500/10 text-amber-400 border-amber-500/30'"
                          class="text-[8px] font-extrabold px-1.5 py-0.5 rounded border uppercase"
                        >
                          {{ b.healthStatus === 'Exceeded' ? 'Exceeded' : 'Near Limit' }}
                        </span>
                      </div>

                      <div class="space-y-1.5 text-xs">
                        <div class="flex justify-between text-slate-450">
                          <span>Ceiling Target:</span>
                          <span class="font-mono font-bold text-slate-350">{{ b.targetBudget | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                        </div>
                        <div class="flex justify-between text-slate-450">
                          <span>Total Spent:</span>
                          <span class="font-mono font-bold" [class.text-red-400]="b.healthStatus === 'Exceeded'" [class.text-amber-400]="b.healthStatus === 'Warning'">
                            {{ b.totalAllocation | currency:'THB':'symbol-narrow':'1.0-0' }}
                          </span>
                        </div>
                        
                        <!-- Mini Bar -->
                        <div class="w-full bg-slate-800 rounded-full h-1 mt-1 overflow-hidden">
                          <div 
                            [style.width]="b.utilizationRate + '%'"
                            [class.bg-red-500]="b.healthStatus === 'Exceeded'"
                            [class.bg-amber-500]="b.healthStatus === 'Warning'"
                            class="h-full rounded-full"
                          ></div>
                        </div>
                        <div class="flex justify-between text-[9px] font-bold mt-0.5">
                          <span class="text-slate-500">Utilization</span>
                          <span [class.text-red-400]="b.healthStatus === 'Exceeded'" [class.text-amber-400]="b.healthStatus === 'Warning'">
                            {{ b.utilizationRate / 100 | percent:'1.1-1' }}
                          </span>
                        </div>
                      </div>
                    </div>
                  } @empty {
                    <div class="text-center py-10 text-slate-500 text-xs">
                      <svg class="w-10 h-10 text-slate-700 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                      All department budgets are safe.
                    </div>
                  }
                </div>
              </div>
            </div>

          </div>
          }

          @if (activeMenu() === 'receive_from_vendor') {
            <!-- Section: Cross-User Inspector Filter & Data Grid - SEARCH & CHECK EVERY USER -->
            <section class="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
            <!-- Filter Header -->
            <div class="flex flex-wrap gap-4 items-center justify-between border-b border-slate-800 pb-4 mb-6">
              <div>
                <h3 class="text-sm font-bold text-slate-200 uppercase tracking-wider">Cross-User ledger inspector</h3>
                <p class="text-[10px] text-slate-505">Filter, search and check items requested by any individual user/requestor.</p>
              </div>

              <!-- Dropdown Filters -->
              <div class="flex items-center gap-3">
                <!-- User Filter -->
                <div class="flex flex-col">
                  <label class="text-[9px] uppercase font-bold text-indigo-400 mb-1">User / Requestor</label>
                  <select 
                    [ngModel]="selectedRequestor()" 
                    (ngModelChange)="onRequestorChange($event)"
                    class="bg-slate-955 border border-indigo-950/60 text-slate-200 text-xs rounded-xl py-1.5 px-3 focus:outline-none focus:border-indigo-500 cursor-pointer font-semibold shadow-sm shadow-indigo-900/10"
                  >
                    @for (r of requestors(); track r) {
                      <option [value]="r">{{ r }}</option>
                    }
                  </select>
                </div>

                <div class="flex flex-col">
                  <label class="text-[9px] uppercase font-bold text-slate-400 mb-1">Division</label>
                  <select 
                    [ngModel]="selectedDivision()" 
                    (ngModelChange)="onDivisionChange($event)"
                    class="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl py-1.5 px-3 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    @for (d of divisions(); track d) {
                      <option [value]="d">{{ d }}</option>
                    }
                  </select>
                </div>

                <div class="flex flex-col">
                  <label class="text-[9px] uppercase font-bold text-slate-400 mb-1">Department</label>
                  <select 
                    [ngModel]="selectedDepartment()" 
                    (ngModelChange)="onDepartmentChange($event)"
                    class="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl py-1.5 px-3 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    @for (dept of departments(); track dept) {
                      <option [value]="dept">{{ dept }}</option>
                    }
                  </select>
                </div>

                @if (hasActiveFilters()) {
                  <button 
                    (click)="resetAllFilters()"
                    class="mt-4 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs py-1.5 px-3 rounded-xl transition-all cursor-pointer font-semibold"
                  >
                    Clear Filters
                  </button>
                }
              </div>
            </div>

            <!-- Ledger Table (Prioritizing Requesting User over Doc No) -->
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-950/40 text-slate-400 uppercase tracking-wider text-[9px] font-bold border-b border-slate-800">
                    <th class="py-3.5 px-6">User / Requestor</th>
                    <th class="py-3.5 px-4">Item details</th>
                    <th class="py-3.5 px-4">Doc No</th>
                    <th class="py-3.5 px-4">Dept / Section</th>
                    <th class="py-3.5 px-4 text-right">Value</th>
                    <th class="py-3.5 px-4 text-center">Type</th>
                    <th class="py-3.5 px-4 text-center">Status</th>
                    <th class="py-3.5 px-4 text-center">Direct Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-850">
                  @for (item of filteredItems(); track item.id) {
                    <tr class="hover:bg-slate-850/30 transition-colors">
                      <td class="py-4 px-6 font-bold text-slate-100 font-sans tracking-wide">{{ item.requestor }}</td>
                      <td class="py-4 px-4">
                        <div class="font-bold text-slate-200">{{ item.item_name }}</div>
                        <div class="text-[10px] text-slate-500 max-w-[250px] truncate" [title]="item.spec">{{ item.spec }}</div>
                      </td>
                      <td class="py-4 px-4 font-mono text-slate-400 font-medium">{{ item.document_no }}</td>
                      <td class="py-4 px-4 text-slate-350">
                        <div>{{ item.department }}</div>
                        <div class="text-[10px] text-slate-555">{{ item.section }}</div>
                      </td>
                      <td class="py-4 px-4 text-right font-mono font-bold text-slate-250">
                        {{ item.amount | currency:'THB':'symbol-narrow':'1.0-0' }}
                      </td>
                      <td class="py-4 px-4 text-center">
                        <span 
                          [class]="item.data_type === 'PO' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'"
                          class="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border"
                        >
                          {{ item.data_type }}
                        </span>
                      </td>
                      <td class="py-4 px-4 text-center">
                        <span 
                          [class]="statusBadgeClass(item.status)"
                          class="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold border"
                        >
                          {{ item.status }}
                        </span>
                      </td>
                      <td class="py-4 px-4 text-center">
                        @if (item.data_type === 'PO' && item.status === 'Active') {
                          <button 
                            (click)="directReceive(item.id)"
                            class="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-extrabold py-1.5 px-3 rounded-lg transition-all cursor-pointer active:scale-95 shadow-sm shadow-emerald-500/10"
                          >
                            Receive
                          </button>
                        } @else {
                          <span class="text-slate-600 text-[10px] font-semibold">-</span>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
          }

          @if (activeMenu() === 'user_postpone') {
            <section class="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl animate-fadeIn">
              <div class="bg-gradient-to-r from-slate-900 to-amber-950/20 px-6 py-5 border-b border-slate-800">
                <div class="flex items-center gap-2.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                  <h2 class="text-base font-bold text-slate-100 uppercase tracking-wide">User Postpone Requests</h2>
                </div>
                <p class="text-[11px] text-slate-455 mt-1 font-medium">Review and resolve shipment postpone requests submitted by department users.</p>
              </div>

              <div class="p-6 space-y-4">
                @if (items().filter(item => item.status === 'Pending Postpone Approval').length === 0) {
                  <div class="text-center py-20 text-slate-500">
                    <svg class="w-16 h-16 text-slate-850 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <p class="text-sm font-bold text-slate-400">All postponement requests have been resolved.</p>
                  </div>
                } @else {
                  <div class="grid grid-cols-1 gap-4">
                    @for (item of items().filter(item => item.status === 'Pending Postpone Approval'); track item.id) {
                      <div class="bg-slate-950/40 border border-slate-850 p-5 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-slate-800 transition-all">
                        <div class="space-y-1.5 flex-1">
                          <div class="flex items-center gap-2">
                            <span class="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase">Postpone Request</span>
                            <span class="text-xs text-indigo-400 font-extrabold">{{ item.requestor }}</span>
                          </div>
                          <h4 class="text-sm font-bold text-slate-100">{{ item.item_name }}</h4>
                          <div class="text-xs text-slate-400">
                            Doc: <span class="font-mono text-slate-300 font-bold">{{ item.document_no }}</span> &bull; Dept: <span class="text-slate-350">{{ item.department }}</span>
                          </div>
                          <div class="bg-slate-900/60 border border-slate-850 p-3.5 rounded-xl mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div>
                              <span class="text-slate-500 block text-[9px] uppercase tracking-wider font-semibold">Requested Postpone Date</span>
                              <span class="font-bold text-indigo-300 font-mono">{{ item.postpone_date }}</span>
                            </div>
                            <div>
                              <span class="text-slate-500 block text-[9px] uppercase tracking-wider font-semibold">Reason provided</span>
                              <span class="text-slate-300 italic">"{{ item.postpone_reason }}"</span>
                            </div>
                          </div>
                        </div>

                        <!-- Reject text input box -->
                        @if (rejectingId() === item.id) {
                          <div class="w-full lg:w-72 bg-red-950/20 border border-red-900/40 p-4 rounded-xl space-y-2 shrink-0">
                            <label class="block text-[9px] uppercase font-extrabold text-red-400">Rejection Reason</label>
                            <input 
                              type="text" 
                              [(ngModel)]="rejectReason"
                              placeholder="Reason for rejection..."
                              class="w-full p-2 bg-slate-950 border border-red-900/30 rounded-lg text-xs text-white placeholder-slate-650 focus:outline-none focus:border-red-500"
                            />
                            <div class="flex gap-2 justify-end">
                              <button (click)="cancelReject()" class="px-2 py-1 text-[10px] bg-slate-800 text-slate-300 rounded font-semibold cursor-pointer">Cancel</button>
                              <button (click)="submitReject(item.id)" class="px-2.5 py-1 text-[10px] bg-red-600 text-white rounded font-semibold hover:bg-red-700 cursor-pointer">Reject</button>
                            </div>
                          </div>
                        }

                        @if (rejectingId() !== item.id) {
                          <div class="flex flex-row lg:flex-col gap-2 shrink-0 justify-end w-full lg:w-auto">
                            <button
                              (click)="approve(item.id)"
                              class="flex-1 lg:flex-initial bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition-all cursor-pointer active:scale-98"
                            >
                              Approve Postpone
                            </button>
                            <button
                              (click)="startReject(item.id)"
                              class="flex-1 lg:flex-initial bg-slate-850 hover:bg-red-950/30 hover:text-red-400 hover:border-red-900/50 text-slate-300 border border-slate-800 text-xs font-semibold py-2.5 px-5 rounded-xl transition-all cursor-pointer active:scale-98"
                            >
                              Reject Request
                            </button>
                          </div>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            </section>
          }

          @if (activeMenu() === 'user_receive') {
            <section class="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl animate-fadeIn">
              <div class="bg-gradient-to-r from-slate-900 to-emerald-950/20 px-6 py-5 border-b border-slate-800">
                <div class="flex items-center gap-2.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <h2 class="text-base font-bold text-slate-100 uppercase tracking-wide">User Receive Requests</h2>
                </div>
                <p class="text-[11px] text-slate-455 mt-1 font-medium">Review and resolve receipt approval requests submitted by department users.</p>
              </div>

              <div class="p-6 space-y-4">
                @if (items().filter(item => item.status === 'Pending Receive Approval').length === 0) {
                  <div class="text-center py-20 text-slate-500">
                    <svg class="w-16 h-16 text-slate-850 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <p class="text-sm font-bold text-slate-400">All receive requests have been resolved.</p>
                  </div>
                } @else {
                  <div class="grid grid-cols-1 gap-4">
                    @for (item of items().filter(item => item.status === 'Pending Receive Approval'); track item.id) {
                      <div class="bg-slate-950/40 border border-slate-850 p-5 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-slate-800 transition-all">
                        <div class="space-y-1.5 flex-1">
                          <div class="flex items-center gap-2">
                            <span class="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase">Receive Request</span>
                            <span class="text-xs text-indigo-400 font-extrabold">{{ item.requestor }}</span>
                          </div>
                          <h4 class="text-sm font-bold text-slate-100">{{ item.item_name }}</h4>
                          <div class="text-xs text-slate-400">
                            Doc: <span class="font-mono text-slate-300 font-bold">{{ item.document_no }}</span> &bull; Dept: <span class="text-slate-350">{{ item.department }}</span>
                          </div>
                          <div class="bg-slate-900/60 border border-slate-850 p-3.5 rounded-xl mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div>
                              <span class="text-slate-500 block text-[9px] uppercase tracking-wider font-semibold">Requested Received Date</span>
                              <span class="font-bold text-emerald-400 font-mono">{{ item.receive_date }}</span>
                            </div>
                            <div>
                              <span class="text-slate-500 block text-[9px] uppercase tracking-wider font-semibold">Quality Remarks / Note</span>
                              <span class="text-slate-300 italic">"{{ item.receive_reason }}"</span>
                            </div>
                          </div>
                        </div>

                        <!-- Reject text input box -->
                        @if (rejectingId() === item.id) {
                          <div class="w-full lg:w-72 bg-red-950/20 border border-red-900/40 p-4 rounded-xl space-y-2 shrink-0">
                            <label class="block text-[9px] uppercase font-extrabold text-red-400">Rejection Reason</label>
                            <input 
                              type="text" 
                              [(ngModel)]="rejectReason"
                              placeholder="Reason for rejection..."
                              class="w-full p-2 bg-slate-950 border border-red-900/30 rounded-lg text-xs text-white placeholder-slate-655 focus:outline-none focus:border-red-500"
                            />
                            <div class="flex gap-2 justify-end">
                              <button (click)="cancelReject()" class="px-2 py-1 text-[10px] bg-slate-800 text-slate-300 rounded font-semibold cursor-pointer">Cancel</button>
                              <button (click)="submitReject(item.id)" class="px-2.5 py-1 text-[10px] bg-red-600 text-white rounded font-semibold hover:bg-red-700 cursor-pointer">Reject</button>
                            </div>
                          </div>
                        }

                        @if (rejectingId() !== item.id) {
                          <div class="flex flex-row lg:flex-col gap-2 shrink-0 justify-end w-full lg:w-auto">
                            <button
                              (click)="approve(item.id)"
                              class="flex-1 lg:flex-initial bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition-all cursor-pointer active:scale-98"
                            >
                              Approve Receive
                            </button>
                            <button
                              (click)="startReject(item.id)"
                              class="flex-1 lg:flex-initial bg-slate-850 hover:bg-red-950/30 hover:text-red-400 hover:border-red-900/50 text-slate-300 border border-slate-800 text-xs font-semibold py-2.5 px-5 rounded-xl transition-all cursor-pointer active:scale-98"
                            >
                              Reject Request
                            </button>
                          </div>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            </section>
          }

        </div>
      </main>
    </div>
  `
})
export class PurchaseDashboardComponent {
  private readonly dataService = inject(DataService);
  private readonly router = inject(Router);

  constructor() {
    if (this.dataService.currentUser() !== 'purchase') {
      this.router.navigate(['/login']);
    }
  }

  // Active sub-page menu selection state
  activeMenu = signal<'dashboard' | 'receive_from_vendor' | 'user_postpone' | 'user_receive'>('dashboard');

  // Bind service signals
  items = this.dataService.allItems;
  departmentBudgets = this.dataService.departmentBudgets;
  
  divisions = this.dataService.divisions;
  departments = this.dataService.departments;
  sections = this.dataService.sections;
  requestors = this.dataService.requestors;
  
  selectedDivision = this.dataService.selectedDivision;
  selectedDepartment = this.dataService.selectedDepartment;
  selectedSection = this.dataService.selectedSection;
  selectedRequestor = this.dataService.selectedRequestor;
  filteredItems = this.dataService.filteredItems;

  // Local component interactive states
  rejectingId = signal<number | null>(null);
  rejectReason = '';

  // Count active PO items in system
  activePoCount = computed(() => this.items().filter(item => item.data_type === 'PO' && item.status === 'Active').length);
  
  // Pending queue items counts for badges
  pendingPostponeCount = computed(() => this.items().filter(item => item.status === 'Pending Postpone Approval').length);
  pendingReceiveCount = computed(() => this.items().filter(item => item.status === 'Pending Receive Approval').length);

  // Calculate pending queue items
  pendingItems = computed(() => {
    return this.items().filter(item => 
      item.status === 'Pending Receive Approval' || 
      item.status === 'Pending Postpone Approval'
    );
  });

  pendingActionsCount = computed(() => this.pendingItems().length);

  // Direct receive handler for purchase officer
  directReceive(id: number) {
    this.dataService.purchaseDirectReceive(id);
  }

  // Calculate overrun budget list
  overrunBudgets = computed(() => {
    return this.departmentBudgets().filter(b => b.healthStatus !== 'Safe');
  });

  // KPI Computations
  prTotalValue = computed(() => {
    return this.items()
      .filter(item => item.data_type === 'PR' && item.status !== 'Completed')
      .reduce((sum, item) => sum + item.amount, 0);
  });

  prCount = computed(() => {
    return this.items().filter(item => item.data_type === 'PR' && item.status !== 'Completed').length;
  });

  poTotalValue = computed(() => {
    return this.items()
      .filter(item => item.data_type === 'PO' && item.status !== 'Completed')
      .reduce((sum, item) => sum + item.amount, 0);
  });

  poCount = computed(() => {
    return this.items().filter(item => item.data_type === 'PO' && item.status !== 'Completed').length;
  });

  operatorName() {
    return this.dataService.userSessionId() || 'Jane Buyer';
  }

  operatorInitials() {
    return this.operatorName().slice(0, 2).toUpperCase();
  }

  // Workflows actions
  approve(id: number) {
    this.dataService.purchaseApprove(id);
  }

  startReject(id: number) {
    this.rejectingId.set(id);
    this.rejectReason = '';
  }

  cancelReject() {
    this.rejectingId.set(null);
    this.rejectReason = '';
  }

  submitReject(id: number) {
    if (!this.rejectReason.trim()) return;
    this.dataService.purchaseReject(id, this.rejectReason);
    this.rejectingId.set(null);
    this.rejectReason = '';
  }

  // Navigation & session
  goToUserView() {
    this.router.navigate(['/department']);
  }

  logout() {
    this.dataService.logout();
    this.router.navigate(['/login']);
  }

  // Filters dropdown changes
  onDivisionChange(val: string) {
    this.selectedDivision.set(val);
    this.selectedDepartment.set('All');
    this.selectedSection.set('All');
    this.selectedRequestor.set('All');
  }

  onDepartmentChange(val: string) {
    this.selectedDepartment.set(val);
    this.selectedSection.set('All');
    this.selectedRequestor.set('All');
  }

  onSectionChange(val: string) {
    this.selectedSection.set(val);
    this.selectedRequestor.set('All');
  }

  onRequestorChange(val: string) {
    this.selectedRequestor.set(val);
    this.selectedDivision.set('All');
    this.selectedDepartment.set('All');
    this.selectedSection.set('All');
  }

  resetAllFilters() {
    this.dataService.resetFilters();
  }

  selectedMonthFilter = this.dataService.selectedMonthFilter;

  filterByMonth(yearMonth: string) {
    if (this.selectedMonthFilter() === yearMonth) {
      this.selectedMonthFilter.set(null);
    } else {
      this.selectedMonthFilter.set(yearMonth);
    }
  }

  clearMonthFilter() {
    this.selectedMonthFilter.set(null);
  }

  hasActiveFilters = computed(() => {
    return this.selectedDivision() !== 'All' || 
           this.selectedDepartment() !== 'All' || 
           this.selectedSection() !== 'All' ||
           this.selectedRequestor() !== 'All' ||
           this.selectedMonthFilter() !== null;
  });

  // Helper to map item name to category
  getItemCategory(itemName: string): string {
    const lower = itemName.toLowerCase();
    if (lower.includes('collet')) return 'Collets';
    if (lower.includes('chuck')) return 'Chucks';
    if (lower.includes('holder')) return 'Holders';
    if (lower.includes('pusher')) return 'Pushers';
    if (lower.includes('bush')) return 'Guide Bushes';
    return 'Other Supplies';
  }

  // Chart 1: Budget Utilization (Progress Bars)
  chart1Data = computed(() => {
    return this.departmentBudgets().map(b => ({
      name: b.department,
      rate: b.utilizationRate
    }));
  });

  // Chart 2: Spend by Category (Top 3)
  chart2Data = computed(() => {
    const categories: { [key: string]: number } = {};
    this.items().forEach(item => {
      const cat = this.getItemCategory(item.item_name);
      categories[cat] = (categories[cat] || 0) + item.amount;
    });

    const sorted = Object.entries(categories)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3);

    const maxVal = sorted.length > 0 ? sorted[0].amount : 1;
    return sorted.map(c => ({
      ...c,
      pct: maxVal > 0 ? (c.amount / maxVal) * 100 : 0
    }));
  });

  // Chart 3: 6-Month Spend Trend (Vertical Bar Chart)
  chart3Data = computed(() => {
    const months = [
      { id: '2026-01', name: 'Jan' },
      { id: '2026-02', name: 'Feb' },
      { id: '2026-03', name: 'Mar' },
      { id: '2026-04', name: 'Apr' },
      { id: '2026-05', name: 'May' },
      { id: '2026-06', name: 'Jun' }
    ];

    const actuals = months.map(m => {
      const sum = this.items()
        .filter(item => item.year_month === m.id)
        .reduce((s, item) => s + item.amount, 0);

      return {
        month: m.id,
        monthName: m.name,
        amount: sum,
        heightPercent: 0
      };
    });

    const maxVal = Math.max(...actuals.map(a => a.amount), 10000);
    return actuals.map(a => ({
      ...a,
      heightPercent: maxVal > 0 ? (a.amount / maxVal) * 100 : 0
    }));
  });

  // Chart 4: PO Status Distribution
  chart4Data = computed(() => {
    const poItems = this.items().filter(i => i.data_type === 'PO');
    const total = poItems.length;
    if (total === 0) {
      return {
        receivedPct: 0,
        pendingPct: 0,
        postponedPct: 0,
        gradient: 'conic-gradient(#334155 0% 100%)'
      };
    }

    const received = poItems.filter(i => i.status === 'Completed').length;
    const postponed = poItems.filter(i => i.status === 'Postponed' || i.status === 'Rejected').length;
    const pending = total - received - postponed;

    const rPct = Math.round((received / total) * 100);
    const pPct = Math.round((pending / total) * 100);
    const postPct = 100 - rPct - pPct;

    const stop1 = rPct;
    const stop2 = rPct + pPct;

    return {
      receivedPct: rPct,
      pendingPct: pPct,
      postponedPct: postPct,
      gradient: `conic-gradient(#10b981 0% ${stop1}%, #fbbf24 ${stop1}% ${stop2}%, #ef4444 ${stop2}% 100%)`
    };
  });

  // Tableau Max Value for scaling and Y-Axis labels
  tableauMaxVal = computed(() => {
    const months = ['2026-01', '2026-02', '2026-03', '2026-04'];
    const vals = months.map(m => {
      const target = this.dataService.allBudgets().find(b => b.year_month === m)?.target_budget || 0;
      const pos = this.items()
        .filter(i => i.year_month === m && i.data_type === 'PO' && i.status !== 'Rejected')
        .reduce((sum, i) => sum + i.amount, 0);
      const prs = this.items()
        .filter(i => i.year_month === m && i.data_type === 'PR' && i.status !== 'Rejected')
        .reduce((sum, i) => sum + i.amount, 0);
      return Math.max(target, pos + prs);
    });
    return Math.max(...vals, 100000);
  });

  // Tableau Bullet Graph Month data structure computed
  tableauChartData = computed(() => {
    const months = [
      { id: '2026-01', name: 'Jan' },
      { id: '2026-02', name: 'Feb' },
      { id: '2026-03', name: 'Mar' },
      { id: '2026-04', name: 'Apr' }
    ];

    const calculated = months.map(m => {
      const target = this.dataService.allBudgets().find(b => b.year_month === m.id)?.target_budget || 0;
      
      const pos = this.items()
        .filter(i => i.year_month === m.id && i.data_type === 'PO' && i.status !== 'Rejected')
        .reduce((sum, i) => sum + i.amount, 0);

      const prs = this.items()
        .filter(i => i.year_month === m.id && i.data_type === 'PR' && i.status !== 'Rejected')
        .reduce((sum, i) => sum + i.amount, 0);

      const totalActual = pos + prs;

      return {
        year_month: m.id,
        monthName: m.name,
        targetBudget: target,
        poAmount: pos,
        prAmount: prs,
        totalActual: totalActual,
        exceedsBudget: totalActual > target,
        targetHeightPercent: 0,
        actualHeightPercent: 0,
        poHeightPercent: 0,
        prHeightPercent: 0
      };
    });

    const maxVal = this.tableauMaxVal();

    return calculated.map(c => {
      const targetPct = (c.targetBudget / maxVal) * 100;
      const actualPct = (c.totalActual / maxVal) * 100;
      const poPct = c.totalActual > 0 ? (c.poAmount / c.totalActual) * 100 : 0;
      const prPct = c.totalActual > 0 ? (c.prAmount / c.totalActual) * 100 : 0;

      return {
        ...c,
        targetHeightPercent: Math.max(targetPct, 2),
        actualHeightPercent: actualPct,
        poHeightPercent: poPct,
        prHeightPercent: prPct
      };
    });
  });

  // Dynamic css styling classes helpers
  statusBadgeClass(status: string): string {
    switch (status) {
      case 'Active':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Pending Receive Approval':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 animate-pulse';
      case 'Pending Postpone Approval':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse';
      case 'Completed':
        return 'bg-slate-800 text-slate-500 border-slate-700';
      case 'Postponed':
        return 'bg-violet-500/10 text-violet-400 border-violet-500/20';
      case 'Rejected':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  }
}
