import { Component, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { DataService, ExpenseItem, HistoryLog } from '../../services/data.service';
import { CurrencyPipe, PercentPipe, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface ChartMonthData {
  year_month: string;
  monthName: string;
  targetBudget: number;
  poAmount: number;
  prAmount: number;
  totalActual: number;
  targetHeightPercent: number;
  actualHeightPercent: number;
  poHeightPercent: number;
  prHeightPercent: number;
  exceedsBudget: boolean;
}

@Component({
  selector: 'app-department-dashboard',
  standalone: true,
  imports: [CurrencyPipe, PercentPipe, DatePipe, DecimalPipe, FormsModule],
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
        <nav class="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          @if (isPurchaseUser()) {
            <a
              (click)="goToPurchaseView()"
              class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 text-sm transition-all cursor-pointer"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z"></path>
              </svg>
              Purchase Dashboard
            </a>
          }

          <a
            class="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800 text-indigo-400 font-medium text-sm transition-all"
            href="javascript:void(0)"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
            </svg>
            Budget & Operations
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
              <div class="text-[10px] text-indigo-400 font-semibold uppercase tracking-wider">User Role</div>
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
      <main class="flex-1 flex flex-col min-w-0 bg-slate-950 overflow-hidden">
        
        <!-- Header -->
        <header class="bg-slate-900 border-b border-slate-800 px-8 h-16 flex items-center justify-between shrink-0 z-20">
          <div class="flex items-center gap-3">
            <h1 class="text-lg font-bold text-white tracking-tight">Requestor Dashboard</h1>
            <span class="text-slate-500">|</span>
            <div class="text-xs text-slate-400">Budget inspection, receive confirmations, and postponement center</div>
          </div>
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Active Workspace
          </span>
        </header>

        <!-- Scrollable content -->
        <div class="flex-1 overflow-y-auto p-8 space-y-8">
          
          <!-- Section A: Budget Health Cards Matrix - HELPS USER DECIDE EASIEST -->
          <section class="space-y-4">
            <div class="flex justify-between items-center">
              <div>
                <h2 class="text-sm font-bold text-slate-200 uppercase tracking-wider">Department Budget Health</h2>
                <p class="text-[10px] text-slate-400">Real-time inspection of PO/PR allocations against target budgets to support decisions.</p>
              </div>
            </div>

            <!-- Health Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              @for (b of departmentBudgets(); track b.department) {
                <div 
                  [class]="budgetCardClass(b.healthStatus)"
                  class="p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-36 bg-slate-900/40"
                >
                  <!-- Accent Pulse Glow for Warnings -->
                  @if (b.healthStatus !== 'Safe') {
                    <div class="absolute -right-4 -top-4 w-12 h-12 rounded-full blur-xl pointer-events-none"
                         [class.bg-amber-500/20]="b.healthStatus === 'Warning'"
                         [class.bg-red-500/20]="b.healthStatus === 'Exceeded'"
                    ></div>
                  }

                  <div class="flex justify-between items-start">
                    <div>
                      <h3 class="text-sm font-bold text-slate-100">{{ b.department }}</h3>
                      <span class="text-[9px] uppercase tracking-wider text-slate-500 font-semibold">{{ b.division }}</span>
                    </div>
                    <span 
                      [class]="healthBadgeClass(b.healthStatus)"
                      class="text-[9px] font-extrabold px-2 py-0.5 rounded-md border flex items-center gap-1"
                    >
                      @if (b.healthStatus === 'Exceeded') {
                        <span class="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping"></span>
                        CRITICAL OVERRUN
                      } @else if (b.healthStatus === 'Warning') {
                        <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                        WARNING
                      } @else {
                        SAFE
                      }
                    </span>
                  </div>

                  <!-- Details -->
                  <div class="space-y-1">
                    <div class="flex justify-between text-[11px] text-slate-400">
                      <span>Target Budget:</span>
                      <span class="font-mono font-bold text-slate-200">{{ b.targetBudget | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                    </div>
                    <div class="flex justify-between text-[11px] text-slate-400">
                      <span>Total Allocated (PR+PO):</span>
                      <span class="font-mono font-bold text-indigo-300">{{ b.totalAllocation | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                    </div>
                  </div>

                  <!-- Bar Meter -->
                  <div class="space-y-1 pt-1.5">
                    <div class="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div 
                        [style.width]="b.utilizationRate + '%'"
                        [class.bg-red-500]="b.healthStatus === 'Exceeded'"
                        [class.bg-amber-500]="b.healthStatus === 'Warning'"
                        [class.bg-emerald-500]="b.healthStatus === 'Safe'"
                        class="h-full rounded-full transition-all duration-500"
                      ></div>
                    </div>
                    <div class="flex justify-between text-[9px] font-bold">
                      <span class="text-slate-500">Utilization Rate</span>
                      <span [class.text-red-400]="b.healthStatus === 'Exceeded'"
                            [class.text-amber-400]="b.healthStatus === 'Warning'"
                            [class.text-emerald-400]="b.healthStatus === 'Safe'"
                      >{{ b.utilizationRate / 100 | percent:'1.1-1' }}</span>
                    </div>
                  </div>

                </div>
              }
            </div>
          </section>

          <!-- Analytics Charts Grid Section -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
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
                  } @empty {
                    <div class="text-center py-12 text-slate-500 text-xs">No active department budgets.</div>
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
                  } @empty {
                    <div class="text-center py-12 text-slate-500 text-xs">No spending recorded.</div>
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
                <p class="text-[10px] text-slate-450 mt-0.5">Centered solid bars show Actual Spent (PO + PR stacked). Horizontal reference lines show Target Budget ceilings.</p>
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
                      <div class="flex justify-between text-slate-550 border-t border-slate-850 pt-1 text-[10px]">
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

          <!-- Section B: Split view between Active Grid + Drawer and Transaction History -->
          <div class="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
            
            <!-- Left Side: Interactive Items In-Progress Table (Span 2) -->
            <div class="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl flex flex-col min-h-[350px]">
              <!-- Header -->
              <div class="px-6 py-5 border-b border-slate-800 flex flex-wrap gap-4 items-center justify-between">
                <div>
                  <h3 class="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    Active PO Orders & Shipments
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {{ activeItems().length }} active
                    </span>
                  </h3>
                  <p class="text-[10px] text-slate-500 mt-1">Select any PO slated for delivery to confirm receipt or request a postponement.</p>
                </div>
                
                <!-- Dropdown Filters -->
                <div class="flex flex-wrap items-center gap-3">
                  @if (selectedMonthFilter()) {
                    <div class="flex flex-col">
                      <label class="text-[9px] uppercase font-bold text-indigo-400 mb-1">Month</label>
                      <span class="bg-indigo-950/60 text-indigo-400 border border-indigo-900/40 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm">
                        {{ selectedMonthFilter() }}
                        <button (click)="clearMonthFilter()" class="hover:text-indigo-200 text-xs font-bold cursor-pointer">&times;</button>
                      </span>
                    </div>
                  }

                  <!-- Department Filter -->
                  <div class="flex flex-col">
                    <label class="text-[9px] uppercase font-bold text-indigo-400 mb-1">Department</label>
                    <select 
                      [ngModel]="selectedDepartment()" 
                      (ngModelChange)="onDepartmentChange($event)"
                      class="bg-slate-950 border border-indigo-950/60 text-slate-200 text-xs rounded-xl py-1.5 px-3 focus:outline-none focus:border-indigo-500 cursor-pointer font-semibold shadow-sm shadow-indigo-900/10"
                    >
                      @for (dept of departments(); track dept) {
                        <option [value]="dept">{{ dept }}</option>
                      }
                    </select>
                  </div>

                  <!-- Section Filter -->
                  <div class="flex flex-col">
                    <label class="text-[9px] uppercase font-bold text-slate-400 mb-1">Section</label>
                    <select 
                      [ngModel]="selectedSection()" 
                      (ngModelChange)="onSectionChange($event)"
                      class="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl py-1.5 px-3 focus:outline-none focus:border-indigo-500 cursor-pointer font-semibold"
                    >
                      @for (sec of sections(); track sec) {
                        <option [value]="sec">{{ sec }}</option>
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

              <!-- Table Grid -->
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="bg-slate-950/50 text-slate-400 uppercase tracking-wider text-[9px] font-bold border-b border-slate-800">
                      <th class="py-3.5 px-6">Doc No</th>
                      <th class="py-3.5 px-4">Item details</th>
                      <th class="py-3.5 px-4">Department & Section</th>
                      <th class="py-3.5 px-4 text-right">Value</th>
                      <th class="py-3.5 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-850">
                    @if (activeItems().length === 0) {
                      <tr>
                        <td colspan="5" class="text-center py-16 text-slate-500 font-semibold">
                          All orders have been successfully resolved. No active POs.
                        </td>
                      </tr>
                    } @else {
                      @for (item of activeItems(); track item.id) {
                        <tr 
                          (click)="selectRow(item)"
                          [class.bg-indigo-900/10]="selectedRow()?.id === item.id"
                          [class.border-l-2]="selectedRow()?.id === item.id"
                          [class.border-indigo-500]="selectedRow()?.id === item.id"
                          class="hover:bg-slate-850/30 transition-colors cursor-pointer"
                        >
                          <td class="py-4 px-6 font-mono text-slate-300 font-semibold">{{ item.document_no }}</td>
                          <td class="py-4 px-4">
                            <div class="font-bold text-slate-100">{{ item.item_name }}</div>
                            <div class="text-[10px] text-slate-550 max-w-[220px] truncate" [title]="item.spec">{{ item.spec }}</div>
                          </td>
                          <td class="py-4 px-4 text-slate-300">
                            <div class="font-medium text-slate-200">{{ item.department }}</div>
                            <div class="text-[10px] text-slate-500">{{ item.section }}</div>
                          </td>
                          <td class="py-4 px-4 text-right font-mono font-bold text-slate-200">
                            {{ item.amount | currency:'THB':'symbol-narrow':'1.0-0' }}
                          </td>
                          <td class="py-4 px-4 text-center">
                            <span 
                              [class]="statusBadgeClass(item.status)"
                              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold border"
                            >
                              {{ item.status }}
                            </span>
                          </td>
                        </tr>
                      }
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Right Side: Detailed Action Drawer (Span 1) -->
            <div class="xl:col-span-1">
              @if (selectedRow(); as selected) {
                <div class="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
                  <!-- Drawer Header -->
                  <div class="bg-gradient-to-r from-slate-900 to-indigo-950 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
                    <div>
                      <span class="text-[10px] text-indigo-400 font-extrabold uppercase tracking-wider">Interactive Action Panel</span>
                      <h3 class="text-xs font-mono font-bold text-slate-100 mt-0.5">{{ selected.document_no }}</h3>
                    </div>
                    <button 
                      (click)="closeDrawer()" 
                      class="text-slate-400 hover:text-slate-200 text-lg font-bold p-1 cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>

                  <!-- Item details Box -->
                  <div class="p-6 space-y-5">
                    
                    <div class="space-y-2 bg-slate-950/60 p-4 rounded-2xl border border-slate-850">
                      <div>
                        <span class="text-slate-500 block text-[9px] uppercase tracking-wider font-semibold">Item Details</span>
                        <div class="text-xs font-bold text-slate-200 truncate">{{ selected.item_name }}</div>
                      </div>
                      <div class="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-900 mt-2">
                        <div>
                          <span class="text-slate-500 block text-[9px] uppercase">Amount</span>
                          <span class="font-bold font-mono text-indigo-400">{{ selected.amount | currency:'THB':'symbol-narrow':'1.0-0' }}</span>
                        </div>
                        <div>
                          <span class="text-slate-500 block text-[9px] uppercase">Department</span>
                          <span class="font-bold text-slate-250 truncate block">{{ selected.department }}</span>
                        </div>
                      </div>
                    </div>

                    <!-- Action Tabs -->
                    <div class="flex border-b border-slate-800">
                      <button 
                        (click)="activeTab.set('postpone')"
                        [class.border-indigo-500]="activeTab() === 'postpone'"
                        [class.text-indigo-400]="activeTab() === 'postpone'"
                        class="flex-1 text-center py-2.5 font-bold text-xs uppercase border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
                      >
                        Option A: Postpone
                      </button>
                      <button 
                        (click)="activeTab.set('receive')"
                        [class.border-emerald-500]="activeTab() === 'receive'"
                        [class.text-emerald-400]="activeTab() === 'receive'"
                        class="flex-1 text-center py-2.5 font-bold text-xs uppercase border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
                      >
                        Option B: Receive
                      </button>
                    </div>

                    <!-- Option A: Postpone Form (Date & Reason Required) -->
                    @if (activeTab() === 'postpone') {
                      <div class="space-y-4 pt-1">
                        @if (selected.status === 'Pending Postpone Approval') {
                          <div class="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-xl text-[11px] flex items-center gap-2">
                            <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                            Awaiting Purchase Approval.
                          </div>
                        } @else if (selected.status === 'Rejected') {
                          <div class="p-3 bg-red-950/40 border border-red-900/30 text-red-300 rounded-xl text-[11px]">
                            <div class="font-bold mb-0.5">Last Request Rejected:</div>
                            <p class="italic">"{{ selected.reject_reason }}"</p>
                          </div>
                        }

                        <div class="space-y-1">
                          <label for="postponeDate" class="block text-xs font-semibold text-slate-400">Postpone Expected Date <span class="text-red-400">*</span></label>
                          <input 
                            type="date" 
                            id="postponeDate"
                            [(ngModel)]="postponeDate"
                            class="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                            required
                          />
                        </div>

                        <div class="space-y-1">
                          <label for="postponeReason" class="block text-xs font-semibold text-slate-400">Postpone Reason <span class="text-red-400">*</span></label>
                          <textarea 
                            id="postponeReason"
                            [(ngModel)]="postponeReason"
                            rows="3"
                            placeholder="Specify why delivery date is postponed..."
                            class="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-650 focus:outline-none focus:border-indigo-500 resize-none"
                            required
                          ></textarea>
                        </div>

                        <button 
                          (click)="submitPostpone(selected.id)"
                          [disabled]="!postponeDate || !postponeReason.trim()"
                          class="w-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-semibold py-2.5 rounded-xl transition-all shadow-md shadow-indigo-500/10 cursor-pointer disabled:cursor-not-allowed text-xs active:scale-98"
                        >
                          Request Postpone
                        </button>
                      </div>
                    }

                    <!-- Option B: Receive Form (Date, Reason, and Checkbox Required) -->
                    @if (activeTab() === 'receive') {
                      <div class="space-y-4 pt-1">
                        @if (selected.status === 'Pending Receive Approval') {
                          <div class="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-xl text-[11px] flex items-center gap-2">
                            <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                            Awaiting Purchase Approval.
                          </div>
                        }

                        <div class="space-y-1">
                          <label for="receiveDate" class="block text-xs font-semibold text-slate-400">Received Date <span class="text-red-400">*</span></label>
                          <input 
                            type="date" 
                            id="receiveDate"
                            [(ngModel)]="receiveDate"
                            class="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                            required
                          />
                        </div>

                        <div class="space-y-1">
                          <label for="receiveReason" class="block text-xs font-semibold text-slate-400">Receiving Note/Remarks <span class="text-red-400">*</span></label>
                          <textarea 
                            id="receiveReason"
                            [(ngModel)]="receiveReason"
                            rows="2"
                            placeholder="Enter remarks/quality findings on receipt..."
                            class="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-655 focus:outline-none focus:border-emerald-500 resize-none"
                            required
                          ></textarea>
                        </div>

                        <div class="p-3 bg-slate-950/40 border border-slate-800 rounded-xl flex items-start gap-2.5">
                          <input 
                            type="checkbox" 
                            id="confirmCheck"
                            [(ngModel)]="isReceivedChecked"
                            class="mt-1 w-4 h-4 rounded text-emerald-500 border-slate-800 focus:ring-emerald-500 focus:ring-offset-slate-900 bg-slate-950 cursor-pointer"
                          />
                          <label for="confirmCheck" class="text-[11px] text-slate-400 leading-normal select-none cursor-pointer">
                            Items received correctly according to the specs and quantity.
                          </label>
                        </div>

                        <button 
                          (click)="submitReceive(selected.id)"
                          [disabled]="!receiveDate || !receiveReason.trim() || !isReceivedChecked"
                          class="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-semibold py-2.5 rounded-xl transition-all shadow-md shadow-emerald-500/10 cursor-pointer disabled:cursor-not-allowed text-xs active:scale-98"
                        >
                          Submit Receive Confirmation
                        </button>
                      </div>
                    }

                  </div>
                </div>
              } @else {
                <div class="bg-slate-900/40 border border-slate-850 border-dashed rounded-3xl p-8 text-center text-slate-500 min-h-[300px] flex flex-col items-center justify-center">
                  <div class="w-12 h-12 rounded-2xl bg-slate-850/50 flex items-center justify-center mb-4 text-slate-400">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"></path>
                    </svg>
                  </div>
                  <p class="text-xs font-bold text-slate-350">No PO Selected</p>
                  <p class="text-[10px] text-slate-550 mt-1 max-w-[200px] mx-auto">Select any PO in the table to display action forms.</p>
                </div>
              }
            </div>

          </div>

          <!-- Section C: Transaction History Log Timeline (ประวัติทำรายการ) -->
          <section class="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
            <div class="border-b border-slate-800 pb-3 mb-6">
              <h2 class="text-sm font-bold text-slate-200 uppercase tracking-wider">Transaction History Log</h2>
              <p class="text-[10px] text-slate-400">Chronological history log of all receive, postponement, and approval workflows.</p>
            </div>

            <!-- Scrollable Timeline -->
            <div class="max-h-[350px] overflow-y-auto space-y-4 pr-2">
              @if (historyLogs().length === 0) {
                <div class="text-center py-8 text-slate-600 text-xs">No transaction history log recorded.</div>
              } @else {
                <div class="relative border-l border-slate-800 ml-4 space-y-6">
                  @for (log of historyLogs(); track log.id) {
                    <div class="relative pl-6">
                      <!-- Indicator circle -->
                      <span 
                        [class]="timelineDotClass(log.action_type)"
                        class="absolute -left-2 w-4 h-4 rounded-full flex items-center justify-center border border-slate-900 text-[8px] font-bold text-white shadow-lg"
                      >
                      </span>

                      <!-- Content Card -->
                      <div class="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl flex flex-wrap justify-between gap-4 items-center">
                        <div class="space-y-1">
                          <div class="flex items-center gap-2">
                            <span 
                              [class]="timelineLabelClass(log.action_type)"
                              class="text-[9px] font-extrabold px-1.5 py-0.5 rounded border uppercase"
                            >
                              {{ log.action_type }}
                            </span>
                            <span class="font-mono text-xs font-semibold text-slate-300">{{ log.document_no }}</span>
                          </div>
                          <p class="text-sm font-bold text-slate-100">{{ log.item_name }}</p>
                          <p class="text-xs text-slate-450 italic">"{{ log.reason }}"</p>
                        </div>

                        <div class="text-right text-xs">
                          <div class="text-slate-400 font-semibold font-mono">Date: {{ log.date }}</div>
                          <div class="text-[10px] text-slate-600 mt-1">{{ log.timestamp | date:'short' }}</div>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          </section>

        </div>
      </main>
    </div>
  `
})
export class DepartmentDashboardComponent {
  private readonly dataService = inject(DataService);
  private readonly router = inject(Router);

  isPurchaseUser = computed(() => this.dataService.currentUser() === 'purchase');

  constructor() {
    if (!this.dataService.currentUser()) {
      this.router.navigate(['/login']);
    }
  }

  // Bind service signals
  items = this.dataService.allItems;
  departmentBudgets = this.dataService.departmentBudgets;
  historyLogs = this.dataService.historyLogs;

  // Filter lists & states (retained for view configurations)
  divisions = this.dataService.divisions;
  departments = this.dataService.departments;
  sections = this.dataService.sections;
  selectedDivision = this.dataService.selectedDivision;
  selectedDepartment = this.dataService.selectedDepartment;
  selectedSection = this.dataService.selectedSection;
  selectedMonthFilter = this.dataService.selectedMonthFilter;

  // Local component interactive states
  selectedRow = signal<ExpenseItem | null>(null);
  activeTab = signal<'postpone' | 'receive'>('postpone');

  // Interactive forms bindings
  postponeDate = '';
  postponeReason = '';

  receiveDate = '';
  receiveReason = '';
  isReceivedChecked = false;

  // Compute active PO items managed by this user
  activeItems = computed(() => {
    return this.dataService.filteredItems().filter(item => 
      item.data_type === 'PO' && 
      item.status !== 'Completed'
    );
  });

  hasActiveFilters = computed(() => {
    return this.selectedDivision() !== 'All' || 
           this.selectedDepartment() !== 'All' || 
           this.selectedSection() !== 'All' ||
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

  // Session operator metadata
  operatorName() {
    return this.dataService.userSessionId() || 'Dept User';
  }

  operatorInitials() {
    return this.operatorName().slice(0, 2).toUpperCase();
  }

  goToPurchaseView() {
    this.router.navigate(['/purchase']);
  }

  logout() {
    this.dataService.logout();
    this.router.navigate(['/login']);
  }

  // Row selection handler
  selectRow(item: ExpenseItem) {
    this.selectedRow.set(item);
    
    // Default standard forms values
    this.postponeDate = item.postpone_date || '';
    this.postponeReason = item.postpone_reason || '';
    this.receiveDate = item.receive_date || '';
    this.receiveReason = item.receive_reason || '';
    this.isReceivedChecked = false;
  }

  closeDrawer() {
    this.selectedRow.set(null);
  }

  // Submit Forms Handlers
  submitPostpone(id: number) {
    if (!this.postponeDate || !this.postponeReason.trim()) return;
    this.dataService.userSubmitPostpone(id, this.postponeDate, this.postponeReason);
    
    // Update local drawer state
    const match = this.items().find(i => i.id === id);
    if (match) {
      this.selectedRow.set(match);
    }
  }

  submitReceive(id: number) {
    if (!this.receiveDate || !this.receiveReason.trim() || !this.isReceivedChecked) return;
    this.dataService.userSubmitReceive(id, this.receiveDate, this.receiveReason);
    
    // Update local drawer state
    const match = this.items().find(i => i.id === id);
    if (match) {
      this.selectedRow.set(match);
    }
  }

  // Month filtering
  filterByMonth(yearMonth: string) {
    if (this.selectedMonthFilter() === yearMonth) {
      this.selectedMonthFilter.set(null);
    } else {
      this.selectedMonthFilter.set(yearMonth);
    }
    this.selectedRow.set(null);
  }

  clearMonthFilter() {
    this.selectedMonthFilter.set(null);
  }

  // Dropdown filter changes
  onDivisionChange(val: string) {
    this.selectedDivision.set(val);
    this.selectedDepartment.set('All');
    this.selectedSection.set('All');
    this.selectedRow.set(null);
  }

  onDepartmentChange(val: string) {
    this.selectedDepartment.set(val);
    this.selectedSection.set('All');
    this.selectedRow.set(null);
  }

  onSectionChange(val: string) {
    this.selectedSection.set(val);
    this.selectedRow.set(null);
  }

  resetAllFilters() {
    this.dataService.resetFilters();
    this.selectedRow.set(null);
  }

  // Dynamic CSS styling classes helper
  budgetCardClass(status: 'Safe' | 'Warning' | 'Exceeded'): string {
    switch (status) {
      case 'Exceeded':
        return 'border-red-900/60 bg-red-950/10 shadow-lg shadow-red-950/10';
      case 'Warning':
        return 'border-amber-900/60 bg-amber-950/10 shadow-lg shadow-amber-950/10';
      default:
        return 'border-slate-800 bg-slate-900/20';
    }
  }

  healthBadgeClass(status: 'Safe' | 'Warning' | 'Exceeded'): string {
    switch (status) {
      case 'Exceeded':
        return 'bg-red-500/10 text-red-400 border-red-500/25';
      case 'Warning':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/25';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700/50';
    }
  }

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

  timelineDotClass(type: string): string {
    if (type.startsWith('Approved')) return 'bg-emerald-500';
    if (type.startsWith('Rejected')) return 'bg-red-500';
    return 'bg-amber-500';
  }

  timelineLabelClass(type: string): string {
    if (type.startsWith('Approved')) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (type.startsWith('Rejected')) return 'bg-red-500/10 text-red-400 border-red-500/20';
    return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  }
}
