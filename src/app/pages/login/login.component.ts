import { Component, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { NotificationService } from "../../services/notification.service";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-[80vh] flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div class="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
        
        <!-- Header -->
        <div class="text-center">
          <span class="text-3xl">❤️</span>
          <h2 class="mt-4 text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Welcome Back</h2>
          <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Log in to manage your availability, view eligibility, or request blood.
          </p>
        </div>

        <!-- Form -->
        <form class="mt-8 space-y-6" (ngSubmit)="handleLogin()" #loginForm="ngForm">
          <div class="space-y-4">
            
            <!-- Email -->
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">University Email Address</label>
              <input 
                type="email" 
                [(ngModel)]="email" 
                name="email" 
                required 
                email
                placeholder="e.g. name@cse.bloodlink.edu"
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <!-- Password -->
            <div>
              <div class="flex justify-between items-center mb-1">
                <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400">Password</label>
                <button 
                  type="button" 
                  (click)="toggleForgotModal(true)"
                  class="text-[11px] font-semibold text-brand-500 hover:text-brand-600 cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <input 
                type="password" 
                [(ngModel)]="password" 
                name="password" 
                required
                placeholder="••••••••"
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

          </div>

          <div>
            <button 
              type="submit" 
              [disabled]="!loginForm.form.valid || isLoading()"
              class="w-full rounded-lg bg-brand-500 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 focus:outline-none disabled:opacity-50 transition cursor-pointer"
            >
              {{ isLoading() ? "Logging in..." : "Log In" }}
            </button>
          </div>
        </form>

        <p class="text-center text-xs text-slate-500 dark:text-slate-400">
          Don't have an account? 
          <a routerLink="/register" class="font-bold text-brand-500 hover:text-brand-600">Register on campus</a>
        </p>

      </div>
    </div>

    <!-- Password Recovery Simulation Modal -->
    <div 
      *ngIf="showForgotModal()"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <div class="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
        <h3 class="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">Forgot Password</h3>
        
        <!-- Step 1: Send request -->
        <div *ngIf="!resetCodeSent()" class="space-y-4">
          <p class="text-xs text-slate-500 dark:text-slate-400">Enter your university email to get a simulated reset code.</p>
          <input 
            type="email" 
            [(ngModel)]="forgotEmail" 
            placeholder="name@university.edu"
            class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <div class="flex gap-2">
            <button (click)="toggleForgotModal(false)" class="w-1/2 rounded-lg border py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">Cancel</button>
            <button (click)="requestResetCode()" [disabled]="!forgotEmail" class="w-1/2 rounded-lg bg-brand-500 py-2 text-xs font-semibold text-white hover:bg-brand-600 cursor-pointer">Send Request</button>
          </div>
        </div>

        <!-- Step 2: Reset Form -->
        <div *ngIf="resetCodeSent()" class="space-y-4">
          <p class="text-xs text-slate-500 dark:text-slate-400">
            For demonstration, your recovery code is: <span class="font-bold text-brand-500">{{ demoCode() }}</span>
          </p>
          <div>
            <label class="block text-[11px] font-bold mb-1">Enter Code</label>
            <input 
              type="text" 
              [(ngModel)]="resetCodeInput" 
              placeholder="123456"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label class="block text-[11px] font-bold mb-1">New Password</label>
            <input 
              type="password" 
              [(ngModel)]="newPassword" 
              placeholder="••••••••"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div class="flex gap-2">
            <button (click)="resetCodeSent.set(false)" class="w-1/2 rounded-lg border py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">Back</button>
            <button (click)="resetPassword()" [disabled]="!resetCodeInput || !newPassword" class="w-1/2 rounded-lg bg-brand-500 py-2 text-xs font-semibold text-white hover:bg-brand-600 cursor-pointer">Update Password</button>
          </div>
        </div>

      </div>
    </div>
  `
})
export class LoginComponent {
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  public email = "";
  public password = "";
  public isLoading = signal(false);

  // Recovery simulation state
  public showForgotModal = signal(false);
  public resetCodeSent = signal(false);
  public forgotEmail = "";
  public resetCodeInput = "";
  public newPassword = "";
  public demoCode = signal("");

  public async handleLogin() {
    this.isLoading.set(true);
    try {
      await this.authService.login({ email: this.email, password: this.password });
      this.notificationService.showSuccess("Success", `Welcome back, ${this.authService.currentUser()?.name}!`);
      this.router.navigate(["/dashboard"]);
    } catch (err: any) {
      console.error(err);
      this.notificationService.showError(
        "Login Failed",
        err.error?.message || "Invalid credentials, please try again."
      );
    } finally {
      this.isLoading.set(false);
    }
  }

  public toggleForgotModal(state: boolean) {
    this.showForgotModal.set(state);
    if (!state) {
      this.resetCodeSent.set(false);
      this.forgotEmail = "";
      this.resetCodeInput = "";
      this.newPassword = "";
    }
  }

  public async requestResetCode() {
    try {
      const res: any = await this.authService.signup({} as any).catch(e => e.error); // We call our simulator route
      // Let's call the API `/api/auth/forgot-password` via fetch
      const response = await fetch('/api/auth/forgot-password', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: this.forgotEmail })
      });
      const data = await response.json();
      if (response.ok) {
        this.demoCode.set(data.resetCode);
        this.resetCodeSent.set(true);
        this.notificationService.showSuccess("Simulated Recovery", "Reset code loaded!");
      } else {
        this.notificationService.showError("Failed", data.message || "Failed to initiate recovery");
      }
    } catch (err) {
      this.notificationService.showError("Failed", "Server is unreachable");
    }
  }

  public async resetPassword() {
    if (this.resetCodeInput !== this.demoCode()) {
      this.notificationService.showError("Error", "Invalid verification code.");
      return;
    }

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: this.forgotEmail,
          code: this.resetCodeInput,
          newPassword: this.newPassword
        })
      });
      const data = await response.json();
      if (response.ok) {
        this.notificationService.showSuccess("Success", "Password reset successfully. You can now log in.");
        this.toggleForgotModal(false);
      } else {
        this.notificationService.showError("Failed", data.message || "Reset failed");
      }
    } catch (err) {
      this.notificationService.showError("Failed", "Server error");
    }
  }
}