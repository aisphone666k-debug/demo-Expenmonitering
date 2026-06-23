import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="min-h-screen w-full flex items-center justify-center bg-radial from-slate-900 via-slate-950 to-black p-4 relative overflow-hidden">
      <!-- Glow Accents -->
      <div class="absolute w-[500px] h-[500px] rounded-full bg-indigo-600/10 blur-[120px] top-[-10%] left-[-10%] animate-pulse"></div>
      <div class="absolute w-[400px] h-[400px] rounded-full bg-violet-600/10 blur-[100px] bottom-[-5%] right-[-5%] animate-pulse duration-3000"></div>

      <!-- Login Card -->
      <div class="w-full max-w-md relative z-10">
        <!-- Logo Header -->
        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30 mb-4 ring-1 ring-white/20">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <h1 class="text-4xl font-extrabold tracking-tight text-white font-sans bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">
            Expen<span class="text-indigo-400">Flow</span>
          </h1>
          <p class="text-slate-400 text-sm mt-2">Enterprise Expense & Procurement Control</p>
        </div>

        <!-- Glass Container -->
        <div class="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl shadow-black/40">
          <h2 class="text-xl font-semibold text-slate-100 mb-6 text-center">Sign In</h2>
          
          @if (errorMessage()) {
            <div class="mb-4 p-3 bg-red-950/50 border border-red-800/40 rounded-xl text-red-300 text-xs flex items-center gap-2 animate-bounce">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
              </svg>
              {{ errorMessage() }}
            </div>
          }

          <form (submit)="onSubmit($event)">
            <!-- User ID Input Only -->
            <div class="mb-6">
              <label for="userId" class="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">User ID</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                  </svg>
                </div>
                <input
                  type="text"
                  id="userId"
                  name="userId"
                  [(ngModel)]="userId"
                  placeholder="Enter User ID (e.g. buyer, dept)"
                  class="w-full pl-11 pr-4 py-3 bg-slate-950/40 border border-white/5 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              class="w-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-medium py-3 px-4 rounded-2xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer active:scale-98 text-sm"
            >
              Access System
            </button>
          </form>

          <!-- Simulator / Demo Controls -->
          <div class="mt-8 border-t border-white/5 pt-6">
            <div class="text-center mb-4">
              <span class="text-xs text-slate-500 uppercase tracking-wider font-semibold">Demo Quick Login</span>
            </div>
            
            <div class="flex flex-col gap-3">
              <!-- Buyer Role (Full Width) -->
              <button
                type="button"
                (click)="quickLogin('buyer')"
                class="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-indigo-500/30 text-left transition-all text-sm group cursor-pointer"
              >
                <div class="flex items-center gap-3">
                  <div class="w-8.5 h-8.5 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/20 transition-all">
                    <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                    </svg>
                  </div>
                  <div>
                    <div class="font-bold text-slate-200">Procurement Role</div>
                    <div class="text-[10px] text-slate-400">Buyer Workspace & Approvals</div>
                  </div>
                </div>
                <span class="text-[10px] text-indigo-450 font-bold bg-indigo-500/10 px-2 py-0.5 rounded-md">ID: buyer</span>
              </button>

              <div class="text-[10px] text-slate-500 font-semibold uppercase tracking-wider text-center mt-2">Requestor Accounts</div>

              <!-- Requestors (2-Column Grid) -->
              <div class="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  (click)="quickLogin('somchai')"
                  class="flex flex-col justify-between p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-violet-500/30 text-left transition-all group cursor-pointer"
                >
                  <div class="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400 group-hover:bg-violet-500/20 mb-2 transition-all">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                  </div>
                  <div>
                    <div class="font-bold text-slate-200 text-xs truncate">Somchai (Robotics)</div>
                    <div class="text-[9px] text-slate-400">Engineering</div>
                  </div>
                  <span class="text-[9px] text-violet-400 mt-2 font-mono font-semibold">ID: somchai</span>
                </button>

                <button
                  type="button"
                  (click)="quickLogin('somsak')"
                  class="flex flex-col justify-between p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-violet-500/30 text-left transition-all group cursor-pointer"
                >
                  <div class="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400 group-hover:bg-violet-500/20 mb-2 transition-all">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                  </div>
                  <div>
                    <div class="font-bold text-slate-200 text-xs truncate">Somsak (QC)</div>
                    <div class="text-[9px] text-slate-400">Assembly</div>
                  </div>
                  <span class="text-[9px] text-violet-400 mt-2 font-mono font-semibold">ID: somsak</span>
                </button>

                <button
                  type="button"
                  (click)="quickLogin('anan')"
                  class="flex flex-col justify-between p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-violet-500/30 text-left transition-all group cursor-pointer"
                >
                  <div class="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400 group-hover:bg-violet-500/20 mb-2 transition-all">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                    </svg>
                  </div>
                  <div>
                    <div class="font-bold text-slate-200 text-xs truncate">Anan (IT Support)</div>
                    <div class="text-[9px] text-slate-400">IT Support</div>
                  </div>
                  <span class="text-[9px] text-violet-400 mt-2 font-mono font-semibold">ID: anan</span>
                </button>

                <button
                  type="button"
                  (click)="quickLogin('wipa')"
                  class="flex flex-col justify-between p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-violet-500/30 text-left transition-all group cursor-pointer"
                >
                  <div class="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400 group-hover:bg-violet-500/20 mb-2 transition-all">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                  </div>
                  <div>
                    <div class="font-bold text-slate-200 text-xs truncate">Wipa (Finance)</div>
                    <div class="text-[9px] text-slate-400">Finance</div>
                  </div>
                  <span class="text-[9px] text-violet-400 mt-2 font-mono font-semibold">ID: wipa</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="text-center mt-6">
          <p class="text-xs text-slate-650">&copy; 2026 Expen Inc. All rights reserved.</p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  userId = '';
  errorMessage = signal<string | null>(null);

  private readonly dataService = inject(DataService);
  private readonly router = inject(Router);

  onSubmit(e: Event) {
    e.preventDefault();
    if (!this.userId.trim()) {
      this.errorMessage.set('Please enter a valid User ID.');
      return;
    }

    const success = this.dataService.login(this.userId);
    if (!success) {
      this.errorMessage.set('Invalid User ID. Please use buyer, somchai, somsak, anan, or wipa.');
      return;
    }
    this.redirectByRole();
  }

  quickLogin(userId: string) {
    this.dataService.login(userId);
    this.redirectByRole();
  }

  private redirectByRole() {
    const role = this.dataService.currentUser();
    if (role === 'purchase') {
      this.router.navigate(['/purchase']);
    } else {
      this.router.navigate(['/department']);
    }
  }
}

