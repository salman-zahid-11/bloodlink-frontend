import { Component, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { NotificationService } from "../../services/notification.service";

@Component({
  selector: "app-register",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-[85vh] flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div class="w-full max-w-2xl space-y-8 rounded-2xl bg-white p-6 sm:p-10 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300">
        
        <!-- Header -->
        <div class="text-center">
          <span class="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-2xl dark:bg-brand-950/30 text-brand-650 animate-pulse">
            🩸
          </span>
          <h2 class="mt-4 text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Create Campus Account</h2>
          <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Join the university blood network. Standardize your profile for swift responses.
          </p>
        </div>

        <form (ngSubmit)="handleRegister()" #registerForm="ngForm" class="mt-8 space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <!-- Full Name -->
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Full Name</label>
              <input 
                type="text" 
                [(ngModel)]="name" 
                name="name" 
                required 
                placeholder="e.g. Anisul Islam"
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <!-- Email (normal email) -->
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Email Address</label>
              <input 
                type="email" 
                [(ngModel)]="email" 
                name="email" 
                required 
                email
                placeholder="e.g. anis@gmail.com"
                (input)="validateEmail()"
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <span *ngIf="email && !emailValid()" class="text-[10px] text-brand-600 dark:text-brand-400 mt-1 block">
                Must be a valid email address
              </span>
            </div>

            <!-- Password -->
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Password</label>
              <input 
                type="password" 
                [(ngModel)]="password" 
                name="password" 
                required 
                minlength="6"
                placeholder="••••••••"
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <!-- Phone Number -->
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Phone Number</label>
              <input 
                type="text" 
                [(ngModel)]="phone" 
                name="phone" 
                required 
                placeholder="e.g. +88017XXXXXXXX"
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <!-- Student ID -->
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Student ID</label>
              <input 
                type="text" 
                [(ngModel)]="studentId" 
                name="studentId" 
                required 
                placeholder="e.g. 210204050"
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <!-- Department -->
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Department</label>
              <select 
                [(ngModel)]="department" 
                name="department" 
                required
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="">Select Department</option>
                <option *ngFor="let dept of departments" [value]="dept">{{ dept }}</option>
              </select>
            </div>

            <!-- Session -->
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Academic Session</label>
              <input 
                type="text" 
                [(ngModel)]="session" 
                name="session" 
                required 
                placeholder="e.g. 2021-2022"
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <!-- Blood Group -->
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Blood Group</label>
              <select 
                [(ngModel)]="bloodGroup" 
                name="bloodGroup" 
                required
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 font-semibold text-brand-650"
              >
                <option value="">Select Blood Group</option>
                <option *ngFor="let group of bloodGroups" [value]="group">{{ group }}</option>
              </select>
            </div>

            <!-- Gender -->
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Gender</label>
              <select 
                [(ngModel)]="gender" 
                name="gender" 
                required
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <!-- Role (Donor vs Recipient) -->
            <div>
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Default Profile Role</label>
              <select 
                [(ngModel)]="role" 
                name="role" 
                required
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 font-semibold"
              >
                <option value="Donor">Blood Donor (Willing to Donate)</option>
                <option value="Recipient">Recipient Only (Request/Search Only)</option>
              </select>
            </div>

          </div>

          <!-- Medical Notes (Optional) -->
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Medical Conditions or Allergies (Optional)</label>
            <textarea 
              [(ngModel)]="medicalNotes" 
              name="medicalNotes" 
              rows="2"
              placeholder="List any conditions, medications, or allergies relevant to donation..."
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            ></textarea>
          </div>

          <!-- Submit and Navigation -->
          <div class="pt-2">
            <button 
              type="submit" 
              [disabled]="!registerForm.form.valid || !emailValid() || isLoading()"
              class="w-full rounded-lg bg-brand-500 py-3 text-sm font-bold text-white hover:bg-brand-600 focus:outline-none disabled:opacity-50 transition cursor-pointer shadow-md shadow-brand-500/20"
            >
              {{ isLoading() ? "Registering Account..." : "Register Now" }}
            </button>
          </div>

          <p class="text-center text-xs text-slate-500 dark:text-slate-400">
            Already have a BloodLink account? 
            <a routerLink="/login" class="font-bold text-brand-500 hover:text-brand-650">Log In</a>
          </p>

        </form>

      </div>
    </div>
  `
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  // Form values
  public name = "";
  public email = "";
  public password = "";
  public studentId = "";
  public department = "";
  public session = "";
  public bloodGroup = "";
  public gender = "";
  public phone = "";
  public role = "Donor";
  public medicalNotes = "";

  public isLoading = signal(false);
  public emailValid = signal(false);

  // Form helpers
  public departments = ["CSE", "EEE", "ICE", "BBA", "Pharmacy", "English", "Law", "Economics", "Sociology"];
  public bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

  public validateEmail() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    this.emailValid.set(emailRegex.test(this.email.toLowerCase()));
  }

  public async handleRegister() {
    if (!this.emailValid()) {
      this.notificationService.showError("Invalid Email", "Please use a valid email address.");
      return;
    }

    this.isLoading.set(true);
    try {
      const payload = {
        name: this.name,
        email: this.email,
        password: this.password,
        studentId: this.studentId,
        department: this.department,
        session: this.session,
        bloodGroup: this.bloodGroup,
        gender: this.gender,
        phone: this.phone,
        role: this.role,
        medicalNotes: this.medicalNotes
      };

      await this.authService.signup(payload);
      this.notificationService.showSuccess(
        "Account Created",
        `Welcome to BloodLink, ${this.name}! You are registered successfully.`
      );
      this.router.navigate(["/dashboard"]);
    } catch (err: any) {
      console.error(err);
      this.notificationService.showError(
        "Registration Failed",
        err.error?.message || "There was an error creating your profile."
      );
    } finally {
      this.isLoading.set(false);
    }
  }
}
