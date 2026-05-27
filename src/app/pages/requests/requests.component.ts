import { Component, OnInit, signal, inject, OnDestroy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { RequestService, BloodRequest } from "../../services/request.service";
import { AuthService } from "../../services/auth.service";
import { SocketService } from "../../services/socket.service";
import { NotificationService } from "../../services/notification.service";
import { Subscription } from "rxjs";

@Component({
  selector: "app-requests",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      <div class="max-w-5xl mx-auto mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span class="rounded bg-brand-50 px-2 py-1 text-xs font-bold text-brand-650 dark:bg-brand-950/30">
            📢 Live Updates Active
          </span>
          <h1 class="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">Emergency Requests</h1>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time feed of campus emergency blood requests. Tap to contact or fulfill.
          </p>
        </div>

        <button 
          *ngIf="isLoggedIn()"
          (click)="triggerSos()"
          class="rounded-xl bg-brand-500 hover:bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer shadow-md shadow-brand-500/20 transition flex items-center gap-1.5"
        >
          🚨 New SOS Request
        </button>
      </div>

      <div class="max-w-5xl mx-auto">
        <!-- Tabs & Filters -->
        <div class="flex border-b border-slate-200 dark:border-slate-800 mb-6">
          <button 
            (click)="activeTab.set('active')"
            class="pb-3 px-4 text-sm font-bold border-b-2 transition cursor-pointer"
            [ngClass]="{
              'border-brand-500 text-brand-600 dark:text-brand-400': activeTab() === 'active',
              'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600': activeTab() !== 'active'
            }"
          >
            Active SOS Feed ({{ activeRequests().length }})
          </button>
          <button 
            (click)="activeTab.set('fulfilled')"
            class="pb-3 px-4 text-sm font-bold border-b-2 transition cursor-pointer"
            [ngClass]="{
              'border-brand-500 text-brand-600 dark:text-brand-400': activeTab() === 'fulfilled',
              'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600': activeTab() !== 'fulfilled'
            }"
          >
            Fulfilled History
          </button>
        </div>

        <!-- Feed List -->
        <div *ngIf="isLoading()" class="text-center py-12">
          <div class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-brand-500 border-r-transparent"></div>
          <p class="text-xs text-slate-400 mt-2 font-semibold">Loading requests...</p>
        </div>

        <div *ngIf="!isLoading()">
          
          <!-- Empty State -->
          <div *ngIf="filteredRequests().length === 0" class="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-md">
            <span class="text-4xl">🕊️</span>
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-300 mt-3">All Clear!</h3>
            <p class="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              No active blood emergencies on campus right now. Thank you for keeping our community safe!
            </p>
          </div>

          <!-- Cards Grid -->
          <div *ngIf="filteredRequests().length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div 
              *ngFor="let req of filteredRequests()" 
              class="relative rounded-2xl bg-white p-5 shadow-lg border dark:bg-slate-900 dark:border-slate-800 transition-all duration-300 overflow-hidden"
              [ngClass]="{
                'border-rose-100 dark:border-rose-950/30': req.urgency === 'Critical',
                'border-slate-100 dark:border-slate-800': req.urgency !== 'Critical'
              }"
            >
              <!-- Card Urgency Bar -->
              <div 
                class="absolute top-0 left-0 right-0 h-1.5"
                [ngClass]="{
                  'bg-rose-500': req.urgency === 'Critical',
                  'bg-orange-500': req.urgency === 'High',
                  'bg-amber-500': req.urgency === 'Medium',
                  'bg-indigo-500': req.urgency === 'Low'
                }"
              ></div>

              <!-- Top Row Info -->
              <div class="flex justify-between items-start mb-4">
                <div class="flex items-center gap-2">
                  <span class="rounded bg-brand-50 px-2.5 py-1 text-base font-extrabold text-brand-650 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900">
                    {{ req.bloodGroup }}
                  </span>
                  <div>
                    <h3 class="font-bold text-slate-800 dark:text-slate-100 text-sm">Required Group</h3>
                    <p class="text-[10px] text-slate-400 font-semibold">{{ req.createdAt | date:'shortTime' }} • {{ req.createdAt | date:'mediumDate' }}</p>
                  </div>
                </div>

                <!-- Urgency Badge -->
                <span 
                  class="rounded-full px-2.5 py-0.5 text-[9px] font-bold border uppercase tracking-wider animate-pulse"
                  [ngClass]="{
                    'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/30 dark:border-rose-900/50 dark:text-rose-400': req.urgency === 'Critical',
                    'bg-orange-50 border-orange-200 text-orange-600 dark:bg-orange-950/30 dark:border-orange-900/50 dark:text-orange-400': req.urgency === 'High',
                    'bg-amber-50 border-amber-200 text-amber-600 dark:bg-amber-950/30 dark:border-amber-900/50 dark:text-amber-400': req.urgency === 'Medium',
                    'bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-950/30 dark:border-indigo-900/50 dark:text-indigo-400': req.urgency === 'Low'
                  }"
                >
                  {{ req.urgency }}
                </span>
              </div>

              <!-- Content details -->
              <div class="space-y-2 mb-4 text-xs">
                <div class="flex items-center gap-2 text-slate-650 dark:text-slate-350">
                  <span>🏥</span>
                  <p class="font-bold">{{ req.hospital }}</p>
                </div>
                <div class="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <span>📍</span>
                  <p>{{ req.location }}</p>
                </div>
                <div *ngIf="req.notes" class="rounded-lg bg-slate-50 dark:bg-slate-800/40 p-2.5 text-[11px] text-slate-600 dark:text-slate-300 italic border border-slate-100 dark:border-slate-800">
                  "{{ req.notes }}"
                </div>
              </div>

              <!-- CTA Actions Row -->
              <div class="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-3">
                <a 
                  [href]="'tel:' + req.contactPhone"
                  class="rounded-lg bg-brand-50 dark:bg-brand-950/20 hover:bg-brand-100 text-brand-650 font-bold px-3 py-1.5 text-xs transition duration-200 cursor-pointer flex items-center gap-1"
                >
                  📞 Call {{ req.contactPhone }}
                </a>

                <!-- Owner Actions: Fulfill -->
                <button 
                  *ngIf="canManage(req)"
                  (click)="handleFulfill(req._id)"
                  class="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 text-xs transition duration-200 cursor-pointer flex items-center gap-1"
                >
                  ✓ Fulfill SOS
                </button>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  `
})
export class RequestsComponent implements OnInit, OnDestroy {
  private requestService = inject(RequestService);
  private authService = inject(AuthService);
  private socketService = inject(SocketService);
  private notificationService = inject(NotificationService);

  public activeTab = signal<"active" | "fulfilled">("active");
  public allRequests = signal<BloodRequest[]>([]);
  public isLoading = signal(true);
  public isLoggedIn = this.authService.isLoggedIn;

  private socketSub?: Subscription;

  ngOnInit() {
    this.fetchRequests();
    this.setupSocketListener();
  }

  ngOnDestroy() {
    this.socketSub?.unsubscribe();
  }

  public async fetchRequests() {
    this.isLoading.set(true);
    try {
      // The API getActiveRequests returns active ones, we will simulate fulfilled if needed,
      // or fetch all active ones and mock others.
      const res = await this.requestService.getActiveRequests();
      this.allRequests.set(res);
    } catch (err) {
      console.error(err);
      this.notificationService.showError("Failed Feed", "Could not load active emergencies.");
    } finally {
      this.isLoading.set(false);
    }
  }

  private setupSocketListener() {
    // Listen to live emergency request broadcasts
    const newReqSub = this.socketService.onEvent<BloodRequest>("new-emergency-request").subscribe((newReq) => {
      if (newReq) {
        this.allRequests.update(prev => {
          if (prev.some(r => r._id === newReq._id)) return prev;
          return [newReq, ...prev];
        });
      }
    });

    // Listen to request fulfillment broadcasts
    const fulfillSub = this.socketService.onEvent<{ id: string }>("request-fulfilled").subscribe((data) => {
      if (data && data.id) {
        this.allRequests.update(prev =>
          prev.map(r => r._id === data.id ? { ...r, status: "Fulfilled" as const } : r)
        );
      }
    });

    this.socketSub = new Subscription();
    this.socketSub.add(newReqSub);
    this.socketSub.add(fulfillSub);
  }

  public filteredRequests() {
    const list = this.allRequests();
    const tab = this.activeTab();
    if (tab === "active") {
      return list.filter(r => r.status === "Active");
    } else {
      return list.filter(r => r.status === "Fulfilled");
    }
  }

  public activeRequests() {
    return this.allRequests().filter(r => r.status === "Active");
  }

  public canManage(req: BloodRequest): boolean {
    const currentUser = this.authService.currentUser();
    if (!currentUser) return false;
    // Admins or request authors can fulfill
    return currentUser.role === "Admin" || currentUser.id === req.requesterId;
  }

  public async handleFulfill(id: string) {
    try {
      await this.requestService.fulfillRequest(id);
      this.notificationService.showSuccess("Success", "Request has been fulfilled. Thank you!");
      
      // Update local state
      this.allRequests.update(prev => 
        prev.map(r => r._id === id ? { ...r, status: "Fulfilled" as const } : r)
      );
    } catch (err: any) {
      this.notificationService.showError("Failed", err.error?.message || "Could not fulfill request.");
    }
  }

  public triggerSos() {
    // Trigger floating SOS panel opening! We can click the global FAB at bottom right!
    const fabButton = document.getElementById("sos-fab-trigger");
    if (fabButton) {
      fabButton.click();
    } else {
      this.notificationService.showSuccess("Use SOS button", "Please use the floating SOS button in the bottom right corner.");
    }
  }
}
