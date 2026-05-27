import { Component, OnInit, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { AdminService, PendingDonation, AdminStats } from "../../services/admin.service";
import { NotificationService } from "../../services/notification.service";

@Component({
  selector: "app-admin",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      <!-- Header -->
      <div class="max-w-6xl mx-auto mb-8">
        <span class="rounded bg-indigo-50 px-2 py-1 text-xs font-bold text-indigo-650 dark:bg-indigo-950/30">
          🛡️ Administrative Dashboard
        </span>
        <h1 class="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">Campus Administration</h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Verify clinical donation logs, broadcast emergency alerts, and view campus health metrics.
        </p>
      </div>

      <!-- KPI Summary Cards -->
      <div class="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-8">
        <div class="rounded-2xl bg-white p-5 shadow-lg border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span class="text-2xl">👥</span>
          <p class="text-2xl font-black text-slate-800 dark:text-slate-100 mt-2">
            {{ stats()?.summary?.totalDonors || 0 }}
          </p>
          <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Total Donors</p>
        </div>

        <div class="rounded-2xl bg-white p-5 shadow-lg border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span class="text-2xl">🟢</span>
          <p class="text-2xl font-black text-slate-800 dark:text-slate-100 mt-2">
            {{ stats()?.summary?.activeAvailableDonors || 0 }}
          </p>
          <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Available Donors</p>
        </div>

        <div class="rounded-2xl bg-white p-5 shadow-lg border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span class="text-2xl">🩸</span>
          <p class="text-2xl font-black text-slate-800 dark:text-slate-100 mt-2">
            {{ stats()?.summary?.totalDonations || 0 }}
          </p>
          <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Verified Logs</p>
        </div>

        <div class="rounded-2xl bg-white p-5 shadow-lg border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span class="text-2xl">🚨</span>
          <p class="text-2xl font-black text-slate-800 dark:text-slate-100 mt-2">
            {{ stats()?.summary?.activeRequests || 0 }}
          </p>
          <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Active SOS Alerts</p>
        </div>
      </div>

      <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Left 2 Columns: Pending Approvals & Moderation -->
        <div class="lg:col-span-2 space-y-8">
          
          <!-- Pending Donation Verifications -->
          <div class="rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300">
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-300 mb-6 uppercase tracking-wider">
              Pending Log Verifications ({{ pendingLogs().length }})
            </h3>

            <div *ngIf="isLoadingLogs()" class="text-center py-6">
              <div class="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-brand-500 border-r-transparent"></div>
            </div>

            <div *ngIf="!isLoadingLogs() && pendingLogs().length === 0" class="text-center py-8">
              <span class="text-3xl">🕊️</span>
              <p class="text-xs text-slate-400 mt-2 font-semibold">No pending donation records to verify.</p>
            </div>

            <div *ngIf="!isLoadingLogs() && pendingLogs().length > 0" class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold">
                    <th class="py-2.5">Donor</th>
                    <th class="py-2.5">Blood Group</th>
                    <th class="py-2.5">Donated On</th>
                    <th class="py-2.5">Notes</th>
                    <th class="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60">
                  <tr *ngFor="let log of pendingLogs()" class="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                    <td class="py-3">
                      <p class="font-bold text-slate-800 dark:text-slate-100">{{ log.donor?.name || 'N/A' }}</p>
                      <p class="text-[10px] text-slate-450">{{ log.donor?.studentId || 'N/A' }} • {{ log.donor?.department || 'N/A' }}</p>
                    </td>
                    <td class="py-3">
                      <span class="rounded bg-brand-50 border border-brand-100 px-2 py-0.5 text-[11px] font-extrabold text-brand-650 dark:bg-brand-950/20 dark:border-brand-850">
                        {{ log.donor?.bloodGroup || 'N/A' }}
                      </span>
                    </td>
                    <td class="py-3 font-semibold text-slate-500 dark:text-slate-450">
                      {{ log.donationDate | date:'mediumDate' }}
                    </td>
                    <td class="py-3 text-slate-450 italic max-w-[120px] truncate" [title]="log.notes || ''">
                      {{ log.notes || 'None' }}
                    </td>
                    <td class="py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button 
                        (click)="verifyLog(log.id, 'Approved')"
                        class="rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-650 font-bold px-2.5 py-1 text-[10px] transition cursor-pointer"
                      >
                        Approve
                      </button>
                      <button 
                        (click)="verifyLog(log.id, 'Rejected')"
                        class="rounded bg-rose-50 hover:bg-rose-100 text-rose-655 font-bold px-2.5 py-1 text-[10px] transition cursor-pointer"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- User Moderation Panel -->
          <div class="rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300">
            <div class="flex justify-between items-center mb-6">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                User Moderation ({{ users().length }})
              </h3>
              <input 
                type="text" 
                [(ngModel)]="userSearch" 
                placeholder="Search name, ID..."
                class="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div *ngIf="isLoadingUsers()" class="text-center py-6">
              <div class="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-brand-500 border-r-transparent"></div>
            </div>

            <div *ngIf="!isLoadingUsers()" class="max-h-[300px] overflow-y-auto space-y-3 pr-2 scrollbar-thin">
              <div 
                *ngFor="let usr of filteredUsers()" 
                class="flex items-center justify-between p-3 rounded-xl border border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 text-xs"
              >
                <div>
                  <div class="flex items-center gap-1.5">
                    <p class="font-bold text-slate-850 dark:text-slate-100">{{ usr.name }}</p>
                    <span class="rounded bg-indigo-50 dark:bg-indigo-950/30 text-[9px] font-bold px-1.5 py-0.5 text-indigo-650">
                      {{ usr.role }}
                    </span>
                  </div>
                  <p class="text-[10px] text-slate-450 mt-0.5">{{ usr.email }} • Student ID: {{ usr.studentId }}</p>
                </div>

                <button 
                  (click)="deleteUser(usr.id)"
                  class="rounded bg-rose-50 hover:bg-rose-100 text-rose-655 font-bold px-2 py-1 text-[10px] transition cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>

        </div>

        <!-- Right 1 Column: Announcement Dispatcher & Charts -->
        <div class="lg:col-span-1 space-y-6">
          
          <!-- Announcement Dispatcher -->
          <div class="rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300">
            <h3 class="text-xs font-bold text-slate-700 dark:text-slate-300 mb-4 uppercase tracking-wider">Global Announcement</h3>
            <p class="text-[10px] text-slate-400 leading-relaxed mb-4">
              Dispatches a system-wide banner notification in real-time using Socket.IO broadcast mechanisms.
            </p>

            <div class="space-y-4">
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Announcement Title</label>
                <input 
                  type="text" 
                  [(ngModel)]="announceTitle" 
                  placeholder="e.g. Scheduled Campus Blood Drive"
                  class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Broadcast Message</label>
                <textarea 
                  [(ngModel)]="announceMsg" 
                  rows="3"
                  placeholder="Provide clinical details, times, locations, contact info..."
                  class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                ></textarea>
              </div>

              <button 
                (click)="sendAnnouncement()"
                [disabled]="!announceTitle || !announceMsg"
                class="w-full rounded-lg bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-2 text-xs transition cursor-pointer"
              >
                📢 Broadcast announcement
              </button>
            </div>
          </div>

          <!-- Custom Distribution Chart -->
          <div class="rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300">
            <h3 class="text-xs font-bold text-slate-700 dark:text-slate-300 mb-4 uppercase tracking-wider">Blood Group Analytics</h3>
            <p class="text-[10px] text-slate-400 leading-relaxed mb-6">
              Distribution of campus donors categorized by primary antigen group.
            </p>

            <div class="space-y-3">
              <div *ngFor="let group of bloodChartData()" class="space-y-1">
                <div class="flex justify-between items-center text-[10px] font-bold">
                  <span class="text-slate-750 dark:text-slate-300">{{ group.key }}</span>
                  <span class="text-slate-450">{{ group.value }} Donors ({{ group.percent }}%)</span>
                </div>
                <div class="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    class="h-full bg-gradient-to-r from-brand-500 to-indigo-600 rounded-full transition-all duration-1000"
                    [style.width.%]="group.percent"
                  ></div>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  `
})
export class AdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private notificationService = inject(NotificationService);

  public stats = signal<AdminStats | null>(null);
  public pendingLogs = signal<PendingDonation[]>([]);
  public users = signal<any[]>([]);

  public isLoadingLogs = signal(false);
  public isLoadingUsers = signal(false);

  // Announcement fields
  public announceTitle = "";
  public announceMsg = "";

  // User search
  public userSearch = "";

  ngOnInit() {
    this.loadStats();
    this.loadPendingDonations();
    this.loadUsers();
  }

  private async loadStats() {
    try {
      const s = await this.adminService.getStats();
      this.stats.set(s);
    } catch (err) {
      console.error(err);
    }
  }

  private async loadPendingDonations() {
    this.isLoadingLogs.set(true);
    try {
      const list = await this.adminService.getPendingDonations();
      this.pendingLogs.set(list || []);
    } catch (err) {
      console.error(err);
    } finally {
      this.isLoadingLogs.set(false);
    }
  }

  private async loadUsers() {
    this.isLoadingUsers.set(true);
    try {
      const list = await this.adminService.getUsers();
      this.users.set(list || []);
    } catch (err) {
      console.error(err);
    } finally {
      this.isLoadingUsers.set(false);
    }
  }

  public async verifyLog(id: string, status: "Approved" | "Rejected") {
    try {
      await this.adminService.verifyDonation(id, status);
      this.notificationService.showSuccess("Logged", `Donation ${status.toLowerCase()} successfully.`);
      
      // Update UI state
      this.pendingLogs.update(prev => prev.filter(p => p.id !== id));
      
      // Reload stats
      this.loadStats();
    } catch (err) {
      this.notificationService.showError("Failed", "Could not complete donation verification.");
    }
  }

  public async deleteUser(id: string) {
    if (!confirm("Are you absolutely sure you want to delete this user profile? This cannot be undone.")) return;

    try {
      await this.adminService.deleteUser(id);
      this.notificationService.showSuccess("Moderation", "User deleted successfully.");
      
      // Update UI state
      this.users.update(prev => prev.filter(u => u.id !== id));
      this.loadStats();
    } catch (err) {
      this.notificationService.showError("Failed", "Could not delete user.");
    }
  }

  public async sendAnnouncement() {
    try {
      await this.adminService.sendAnnouncement({
        title: this.announceTitle,
        message: this.announceMsg
      });
      this.notificationService.showSuccess("Broadcast Sent", "Announcement broadcasted successfully.");
      
      // Clear fields
      this.announceTitle = "";
      this.announceMsg = "";
    } catch (err) {
      this.notificationService.showError("Failed Alert", "Could not dispatch global announcement.");
    }
  }

  public filteredUsers() {
    const search = this.userSearch.trim().toLowerCase();
    const list = this.users();
    if (!search) return list;

    return list.filter(u => 
      u.name.toLowerCase().includes(search) || 
      (u.studentId && u.studentId.toLowerCase().includes(search)) || 
      u.email.toLowerCase().includes(search)
    );
  }

  public bloodChartData(): { key: string; value: number; percent: number }[] {
    const currentStats = this.stats();
    if (!currentStats || !currentStats.bloodGroups) {
      return [];
    }

    const bloodObj = currentStats.bloodGroups;
    const entries = Object.entries(bloodObj);
    const total = entries.reduce((sum, [_, v]) => sum + (v as number), 0) || 1;

    return entries.map(([k, v]) => {
      const val = v as number;
      return {
        key: k,
        value: val,
        percent: Math.round((val / total) * 100)
      };
    }).sort((a, b) => b.value - a.value);
  }
}