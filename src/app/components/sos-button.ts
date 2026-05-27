import { Component, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { RequestService } from "../services/request.service";
import { NotificationService } from "../services/notification.service";
import { AuthService } from "../services/auth.service";

@Component({
  selector: "app-sos-button",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Floating SOS FAB -->
    <button 
      id="sos-fab-trigger"
      (click)="openModal()"
      class="fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg transition-all duration-300 hover:bg-brand-600 hover:scale-110 focus:outline-none glow-red cursor-pointer animate-heartbeat"
      title="Create Emergency SOS Blood Request"
    >
      <span class="animate-pulse text-sm font-extrabold tracking-wider">SOS</span>
    </button>

    <!-- Emergency Modal Backdrop -->
    <div 
      *ngIf="isOpen()"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm transition-opacity"
      (click)="closeModal()"
    >
      <!-- Modal Content Card -->
      <div 
        class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl transition-all dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        (click)="$event.stopPropagation()"
      >
        <!-- Modal Header -->
        <div class="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div class="flex items-center gap-2">
            <span class="flex h-3 w-3 rounded-full bg-brand-500 animate-pulse"></span>
            <h3 class="text-xl font-bold text-slate-800 dark:text-slate-100">Emergency SOS Request</h3>
          </div>
          <button 
            (click)="closeModal()"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <p class="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Submit this form to instantly alert all matching, available and eligible blood donors in the university network.
        </p>

        <!-- Form -->
        <form (ngSubmit)="submitSOS()" #sosForm="ngForm" class="space-y-4">
          <!-- Blood Group -->
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Blood Group Needed *</label>
            <select 
              [(ngModel)]="formData.bloodGroup" 
              name="bloodGroup" 
              required
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="" disabled>Select Blood Group</option>
              <option *ngFor="let bg of bloodGroups" [value]="bg">{{bg}}</option>
            </select>
          </div>

          <!-- Urgency Level -->
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Urgency Level</label>
            <select 
              [(ngModel)]="formData.urgency" 
              name="urgency"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical (Immediate Action Required)</option>
            </select>
          </div>

          <!-- Hospital Name -->
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Hospital Name *</label>
            <input 
              type="text" 
              [(ngModel)]="formData.hospital" 
              name="hospital" 
              required
              placeholder="e.g. Combined Military Hospital (CMH)"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <!-- Location -->
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Location / Area *</label>
            <input 
              type="text" 
              [(ngModel)]="formData.location" 
              name="location" 
              required
              placeholder="e.g. Dhaka Cantonment, Dhaka"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <!-- Contact Phone -->
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Contact Phone *</label>
            <input 
              type="tel" 
              [(ngModel)]="formData.contactPhone" 
              name="contactPhone" 
              required
              placeholder="e.g. +88017XXXXXXXX"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <!-- Notes -->
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Additional Notes</label>
            <textarea 
              [(ngModel)]="formData.notes" 
              name="notes" 
              rows="2"
              placeholder="Provide case details, e.g. how many bags required, patient case, etc."
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            ></textarea>
          </div>

          <!-- Actions -->
          <div class="flex gap-3 pt-2">
            <button 
              type="button" 
              (click)="closeModal()"
              class="w-1/2 rounded-lg border border-slate-300 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              [disabled]="!sosForm.form.valid || isLoading()"
              class="w-1/2 rounded-lg bg-brand-500 py-2 text-sm font-semibold text-white hover:bg-brand-600 focus:outline-none disabled:opacity-50 cursor-pointer"
            >
              {{ isLoading() ? "Sending Alerts..." : "Broadcast SOS" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class SosButtonComponent {
  private requestService = inject(RequestService);
  private notificationService = inject(NotificationService);
  private authService = inject(AuthService);
  private router = inject(Router);

  public isOpen = signal(false);
  public isLoading = signal(false);
  public bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  public formData = {
    bloodGroup: "",
    hospital: "",
    location: "",
    urgency: "Medium",
    contactPhone: "",
    notes: ""
  };

  public openModal() {
    if (!this.authService.isLoggedIn()) {
      this.notificationService.showInfo(
        "Authentication Required",
        "Please log in or sign up to submit an emergency blood request."
      );
      this.router.navigate(["/login"]);
      return;
    }
    this.isOpen.set(true);
  }

  public closeModal() {
    this.isOpen.set(false);
    this.resetForm();
  }

  private resetForm() {
    this.formData = {
      bloodGroup: "",
      hospital: "",
      location: "",
      urgency: "Medium",
      contactPhone: "",
      notes: ""
    };
  }

  public async submitSOS() {
    this.isLoading.set(true);
    try {
      const response = await this.requestService.createRequest(this.formData);
      this.notificationService.showSuccess(
        "SOS Dispatched!",
        `Request broadcasted! ${response.matchedDonorsCount} compatible campus donors matching ${this.formData.bloodGroup} notified.`
      );
      this.closeModal();
      this.router.navigate(["/requests"]);
    } catch (err: any) {
      console.error(err);
      this.notificationService.showError(
        "SOS Failed",
        err.error?.message || "An error occurred while dispatching the emergency request."
      );
    } finally {
      this.isLoading.set(false);
    }
  }
}