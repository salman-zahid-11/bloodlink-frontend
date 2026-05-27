import { Component, OnInit, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink, Router } from "@angular/router";
import { HttpClient } from "@angular/common/http";
import { RequestService, BloodRequest } from "../../services/request.service";
import { DonorService, LeaderboardUser } from "../../services/donor.service";
import { SocketService } from "../../services/socket.service";
import { AuthService } from "../../services/auth.service";
import { NotificationService } from "../../services/notification.service";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="relative overflow-hidden">
      
      <!-- Hero Section -->
      <section class="relative bg-gradient-to-br from-brand-600 via-brand-500 to-red-800 text-white py-20 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
        <!-- Abstract Grid Overlay -->
        <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-50"></div>
        
        <div class="relative mx-auto max-w-7xl text-center z-10">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-100 backdrop-blur-md mb-6 animate-pulse">
            ❤️ Real-time University Blood Network
          </span>
          <h1 class="text-4xl font-extrabold tracking-tight sm:text-6xl mb-6">
            Saving Lives in Real Time.<br/>
            Connecting <span class="underline decoration-wavy decoration-brand-200">Our Community</span>.
          </h1>
          <p class="mx-auto max-w-2xl text-base sm:text-lg text-brand-100 mb-8 leading-relaxed">
            BloodLink is the official university blood donor management system. We connect student donors and recipients during emergencies with instant smart matching, live counts, and automated eligibility trackers.
          </p>
          <div class="flex flex-wrap justify-center gap-4">
            <a 
              [routerLink]="authService.isLoggedIn() ? '/dashboard' : '/register'"
              class="rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-brand-600 shadow-lg hover:bg-brand-50 hover:scale-105 transition-all cursor-pointer"
            >
              Become a Donor
            </a>
            <button 
              (click)="triggerEmergencySOS()"
              class="rounded-xl border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/20 hover:scale-105 transition-all cursor-pointer glow-red"
            >
              Request Emergency Blood
            </button>
          </div>
        </div>
      </section>

      <!-- Live Counters Panel -->
      <section class="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-10">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80">
          
          <div class="flex flex-col items-center text-center p-4 border-r border-slate-100 last:border-0 dark:border-slate-800">
            <span class="text-3xl font-extrabold text-brand-500">{{ stats().totalDonors }}</span>
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400 mt-1">Total Donors</span>
          </div>

          <div class="flex flex-col items-center text-center p-4 sm:border-r border-slate-100 last:border-0 dark:border-slate-800">
            <span class="text-3xl font-extrabold text-brand-500 animate-pulse">{{ stats().activeRequests }}</span>
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400 mt-1">Active Requests</span>
          </div>

          <div class="flex flex-col items-center text-center p-4 border-r border-slate-100 last:border-0 dark:border-slate-800">
            <span class="text-3xl font-extrabold text-brand-500">{{ stats().totalDonations }}</span>
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400 mt-1">Verified Donations</span>
          </div>

          <div class="flex flex-col items-center text-center p-4 last:border-0">
            <span class="text-3xl font-extrabold text-green-500 animate-bounce">{{ stats().livesSaved }}</span>
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400 mt-1">Lives Saved</span>
          </div>

        </div>
      </section>

      <!-- Main Contents Grid -->
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Active Requests Stream (Left 2 Columns) -->
        <div class="lg:col-span-2 space-y-6">
          <div class="flex items-center justify-between">
            <h2 class="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <span class="relative flex h-3 w-3">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-3 w-3 bg-brand-500"></span>
              </span>
              Active Emergency Requests
            </h2>
            <a routerLink="/requests" class="text-xs font-bold text-brand-500 hover:text-brand-600">View All →</a>
          </div>

          <div *ngIf="activeRequests().length === 0" class="rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
            <p class="text-sm text-slate-500 dark:text-slate-400">No active emergency requests right now. All patients are supported!</p>
          </div>

          <div class="space-y-4">
            <div 
              *ngFor="let req of activeRequests().slice(0, 3)"
              class="rounded-xl bg-white p-5 shadow-sm border border-slate-100 hover:shadow-md transition dark:bg-slate-900 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
              [class.border-l-4]="true"
              [class.border-l-brand-500]="req.urgency === 'Critical' || req.urgency === 'High'"
              [class.border-l-yellow-500]="req.urgency === 'Medium'"
              [class.border-l-blue-500]="req.urgency === 'Low'"
            >
              <div class="space-y-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="rounded bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-600 dark:bg-brand-950/40">
                    Blood Required: {{ req.bloodGroup }}
                  </span>
                  <span 
                    [class.bg-red-100]="req.urgency === 'Critical'"
                    [class.text-red-700]="req.urgency === 'Critical'"
                    [class.bg-yellow-100]="req.urgency === 'Medium'"
                    [class.text-yellow-700]="req.urgency === 'Medium'"
                    class="rounded px-2 py-0.5 text-[10px] font-extrabold uppercase dark:bg-slate-800"
                  >
                    {{ req.urgency }}
                  </span>
                </div>
                <h4 class="text-sm font-bold text-slate-800 dark:text-slate-100">{{ req.hospital }}</h4>
                <p class="text-xs text-slate-500 dark:text-slate-400">📍 Location: {{ req.location }}</p>
                <p class="text-xs text-slate-600 dark:text-slate-300 italic" *ngIf="req.notes">"{{ req.notes }}"</p>
              </div>

              <div class="flex items-center gap-2">
                <a 
                  [href]="'tel:' + req.contactPhone"
                  class="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  📞 Call Contact
                </a>
                <button 
                  (click)="handleHelp(req)"
                  class="rounded-lg bg-brand-500 px-3 py-2 text-xs font-bold text-white hover:bg-brand-600 cursor-pointer"
                >
                  I Can Help
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Campus Heroes Leaderboard (Right 1 Column) -->
        <div class="space-y-6">
          <h2 class="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
            🏆 Campus Heroes
          </h2>

          <div class="rounded-xl bg-white p-5 shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 space-y-4">
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Recognition leaderboard for our top university donors who have committed to saving lives.
            </p>

            <div class="space-y-3">
              <div 
                *ngFor="let donor of leaderboard().slice(0, 5); let i = index"
                class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 last:border-0 last:pb-0"
              >
                <div class="flex items-center gap-3">
                  <!-- Rank Badge -->
                  <span class="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                    [class.bg-yellow-100]="i === 0" [class.text-yellow-800]="i === 0"
                    [class.bg-slate-200]="i === 1" [class.text-slate-800]="i === 1"
                    [class.bg-orange-100]="i === 2" [class.text-orange-800]="i === 2"
                    [class.bg-slate-100]="i > 2" [class.text-slate-500]="i > 2"
                  >
                    {{ i + 1 }}
                  </span>
                  <div>
                    <h5 class="text-xs font-bold text-slate-800 dark:text-slate-100">{{ donor.name }}</h5>
                    <p class="text-[10px] text-slate-400">{{ donor.department }} • Session {{ donor.session }}</p>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <span class="rounded bg-brand-50 px-2 py-0.5 text-[10px] font-extrabold text-brand-600 dark:bg-brand-950/40">
                    {{ donor.bloodGroup }}
                  </span>
                  <span class="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {{ donor.totalDonations }} Donations
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </section>

      <!-- Educational / CTA Campaign -->
      <section class="bg-white border-t border-slate-200 dark:bg-slate-900/50 dark:border-slate-800 py-16 px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          
          <div class="space-y-6">
            <h3 class="text-3xl font-black text-slate-800 dark:text-slate-100">Why Give Blood?</h3>
            <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Blood donation is a simple, safe process that takes about 10-15 minutes but saves up to three lives. Since blood cannot be manufactured synthetically, patients rely entirely on the generosity of healthy donors like you.
            </p>
            <ul class="space-y-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <li class="flex items-center gap-2">🟢 Keeps your cardiovascular system healthy</li>
              <li class="flex items-center gap-2">🟢 Entitles you to free health checks (pulse, hemoglobin, pressure)</li>
              <li class="flex items-center gap-2">🟢 Fosters university unity and saves student families in emergencies</li>
            </ul>
            <div>
              <a routerLink="/education" class="rounded-lg bg-brand-500 text-white px-4 py-2.5 text-xs font-bold hover:bg-brand-600 transition">
                Read Eligibility Guidelines
              </a>
            </div>
          </div>

          <!-- Quick Tip Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="p-5 rounded-2xl bg-brand-50/50 dark:bg-slate-900 border border-brand-100 dark:border-slate-800/80">
              <span class="text-2xl">🥛</span>
              <h5 class="font-bold text-slate-800 dark:text-slate-100 mt-2 text-xs">Drink Fluids</h5>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Drink plenty of water/juices before donating to stay hydrated.</p>
            </div>
            <div class="p-5 rounded-2xl bg-brand-50/50 dark:bg-slate-900 border border-brand-100 dark:border-slate-800/80">
              <span class="text-2xl">🍳</span>
              <h5 class="font-bold text-slate-800 dark:text-slate-100 mt-2 text-xs">Eat Iron-Rich Meals</h5>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Eat healthy meals prior to donating, avoiding fatty items.</p>
            </div>
            <div class="p-5 rounded-2xl bg-brand-50/50 dark:bg-slate-900 border border-brand-100 dark:border-slate-800/80">
              <span class="text-2xl">🛌</span>
              <h5 class="font-bold text-slate-800 dark:text-slate-100 mt-2 text-xs">Get Good Sleep</h5>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Ensure a full 8-hour sleep the night before your donation.</p>
            </div>
            <div class="p-5 rounded-2xl bg-brand-50/50 dark:bg-slate-900 border border-brand-100 dark:border-slate-800/80">
              <span class="text-2xl">🚶</span>
              <h5 class="font-bold text-slate-800 dark:text-slate-100 mt-2 text-xs">Rest After</h5>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Avoid heavy physical workout or lifting for 12 hours after.</p>
            </div>
          </div>

        </div>
      </section>

    </div>
  `
})
export class HomeComponent implements OnInit {
  private http = inject(HttpClient);
  private requestService = inject(RequestService);
  private donorService = inject(DonorService);
  private socketService = inject(SocketService);
  private notificationService = inject(NotificationService);
  public authService = inject(AuthService);
  private router = inject(Router);

  public stats = signal({
    totalDonors: 0,
    activeRequests: 0,
    totalDonations: 0,
    livesSaved: 0
  });

  public activeRequests = signal<BloodRequest[]>([]);
  public leaderboard = signal<LeaderboardUser[]>([]);

  ngOnInit() {
    this.loadStats();
    this.loadActiveRequests();
    this.loadLeaderboard();

    // Socket.IO events for live feed updates
    this.socketService.onEvent<BloodRequest>("new-emergency-request").subscribe((newReq) => {
      this.activeRequests.update(current => [newReq, ...current]);
      // Update counters dynamically
      this.stats.update(s => ({
        ...s,
        activeRequests: s.activeRequests + 1
      }));
    });

    this.socketService.onEvent<{ id: string }>("request-fulfilled").subscribe((data) => {
      this.activeRequests.update(current => current.filter(r => r._id !== data.id));
      this.stats.update(s => ({
        ...s,
        activeRequests: Math.max(0, s.activeRequests - 1)
      }));
    });
  }

  private async loadStats() {
    try {
      const data = await this.donorService.getLeaderboard(); // placeholder/trigger check or fetch direct
      const res = await this.http.get<any>('/api/public-stats').toPromise();
      if (res) {
        this.stats.set(res);
      }
    } catch (err) {
      console.error("Failed to load global stats:", err);
    }
  }

  private async loadActiveRequests() {
    try {
      const list = await this.requestService.getActiveRequests();
      this.activeRequests.set(list);
    } catch (err) {
      console.error("Failed to load active requests:", err);
    }
  }

  private async loadLeaderboard() {
    try {
      const list = await this.donorService.getLeaderboard();
      this.leaderboard.set(list);
    } catch (err) {
      console.error("Failed to load leaderboard:", err);
    }
  }

  public triggerEmergencySOS() {
    // Select the SOS button which has a global selector or navigate to request modal trigger
    const sosBtn = document.querySelector("app-sos-button button") as HTMLButtonElement;
    if (sosBtn) {
      sosBtn.click();
    } else {
      this.router.navigate(["/requests"]);
    }
  }

  public handleHelp(req: BloodRequest) {
    if (!this.authService.isLoggedIn()) {
      this.notificationService.showInfo("Authentication Required", "Please log in to volunteer as a donor.");
      this.router.navigate(["/login"]);
      return;
    }
    
    this.notificationService.showSuccess(
      "Thank you!",
      `You volunteered for ${req.bloodGroup} at ${req.hospital}. Please call the contact number: ${req.contactPhone} immediately.`
    );
  }
}