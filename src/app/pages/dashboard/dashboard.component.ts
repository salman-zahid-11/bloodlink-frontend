import { Component, signal, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { AuthService, UserProfile } from "../../services/auth.service";
import { DonorService, DonationRecord, AchievementRecord } from "../../services/donor.service";
import { NotificationService } from "../../services/notification.service";

@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      <!-- Profile Welcome & Quick Overview -->
      <div class="max-w-6xl mx-auto mb-8">
        <div class="rounded-2xl bg-white p-6 sm:p-8 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          <div class="flex items-center gap-4">
            <div class="relative">
              <img 
                *ngIf="user()?.profileImage" 
                [src]="user()?.profileImage" 
                alt="Profile Picture" 
                class="h-16 w-16 rounded-full object-cover ring-4 ring-brand-100 dark:ring-brand-950/50"
              />
              <span 
                *ngIf="!user()?.profileImage"
                class="inline-flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-3xl dark:bg-brand-950/30 text-brand-650 ring-4 ring-brand-100 dark:ring-brand-950/50"
              >
                {{ user()?.gender === 'Female' ? '👩' : '👨' }}
              </span>
              <span 
                class="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white dark:border-slate-900"
                [ngClass]="{
                  'bg-emerald-500': user()?.availabilityStatus === 'Available',
                  'bg-amber-500': user()?.availabilityStatus === 'Busy',
                  'bg-rose-500': user()?.availabilityStatus === 'Temporarily unavailable'
                }"
              ></span>
            </div>
            
            <div>
              <div class="flex items-center gap-2">
                <h1 class="text-2xl font-bold text-slate-800 dark:text-slate-100">{{ user()?.name }}</h1>
                <span class="rounded bg-brand-100 dark:bg-brand-950/40 px-2 py-0.5 text-xs font-bold text-brand-650 border border-brand-200/50 dark:border-brand-800/30">
                  {{ user()?.bloodGroup }}
                </span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Student ID: {{ user()?.studentId }} • {{ user()?.department }} • Session {{ user()?.session }}
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap gap-x-4">
                <span *ngIf="user()?.phone">📞 {{ user()?.phone }}</span>
                <span *ngIf="user()?.address">📍 {{ user()?.address }}</span>
              </p>
              <p *ngIf="user()?.medicalNotes" class="text-xs text-slate-500 dark:text-slate-400 mt-1 italic">
                🏥 Medical Info: {{ user()?.medicalNotes }}
              </p>
            </div>
          </div>

          <!-- Availability & QR Actions -->
          <div class="flex flex-wrap items-center gap-3">
            <div class="flex flex-col">
              <label class="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Availability</label>
              <select 
                [ngModel]="user()?.availabilityStatus"
                (ngModelChange)="onAvailabilityChange($event)"
                class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <option value="Available">🟢 Available to Donate</option>
                <option value="Busy">🟡 Busy right now</option>
                <option value="Temporarily unavailable">🔴 Temporarily unavailable</option>
              </select>
            </div>

            <button 
              (click)="openQrCard()"
              class="self-end rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer flex items-center gap-1.5"
            >
              💳 Donor Card
            </button>

            <button 
              (click)="openEditProfileModal()"
              class="self-end rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer flex items-center gap-1.5"
            >
              ✏️ Edit Profile
            </button>

            <button 
              *ngIf="user()?.role === 'Admin'"
              routerLink="/admin"
              class="self-end rounded-lg bg-indigo-650 hover:bg-indigo-700 px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              🛡️ Admin Panel
            </button>
          </div>
        </div>
      </div>

      <!-- Main Dashboard Grid -->
      <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Left Column: Eligibility Ring & Logging -->
        <div class="lg:col-span-1 space-y-8">
          
          <!-- Smart Eligibility Ring Card -->
          <div class="rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300 text-center relative overflow-hidden">
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-300 mb-6 uppercase tracking-wider">Donation Eligibility</h3>
            
            <!-- SVG Ring -->
            <div class="relative flex items-center justify-center mb-6">
              <svg class="w-40 h-40 transform -rotate-90">
                <circle 
                  cx="80" 
                  cy="80" 
                  r="70" 
                  class="stroke-slate-100 dark:stroke-slate-800 fill-none" 
                  stroke-width="10"
                />
                <circle 
                  cx="80" 
                  cy="80" 
                  r="70" 
                  [attr.stroke-dasharray]="strokeDasharray" 
                  [attr.stroke-dashoffset]="strokeDashoffset()" 
                  class="stroke-brand-500 fill-none transition-all duration-1000 ease-out" 
                  stroke-width="10"
                  stroke-linecap="round"
                />
              </svg>
              <!-- Center Text -->
              <div class="absolute inset-0 flex flex-col items-center justify-center">
                <span class="text-3xl font-extrabold text-slate-800 dark:text-slate-100">
                  {{ isEligible() ? 'Active' : remainingDays() }}
                </span>
                <span class="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
                  {{ isEligible() ? 'Ready to Save Lives' : 'Days Cooldown' }}
                </span>
              </div>
            </div>

            <p class="text-xs text-slate-500 dark:text-slate-400 px-2 leading-relaxed mb-4">
              {{ eligibilityText() }}
            </p>

            <button 
              *ngIf="isEligible()"
              (click)="openDonateTodayModal()"
              class="w-full rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold py-2.5 text-xs transition duration-300 cursor-pointer shadow-md shadow-brand-500/20 flex items-center justify-center gap-1.5 animate-pulse"
            >
              🩸 I Donated Today
            </button>
          </div>

          <!-- Quick Stats -->
          <div class="grid grid-cols-2 gap-4">
            <div class="rounded-xl bg-white p-4 shadow-md dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center">
              <span class="text-2xl">🏆</span>
              <p class="text-lg font-extrabold text-slate-800 dark:text-slate-100 mt-1">{{ user()?.totalDonations }}</p>
              <p class="text-[10px] text-slate-400 font-semibold uppercase">Total Donations</p>
            </div>
            <div class="rounded-xl bg-white p-4 shadow-md dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center">
              <span class="text-2xl">🥇</span>
              <p class="text-lg font-extrabold text-slate-800 dark:text-slate-100 mt-1">{{ achievements().length }}</p>
              <p class="text-[10px] text-slate-400 font-semibold uppercase">Badges Earned</p>
            </div>
          </div>

        </div>

        <!-- Center & Right Columns: Timeline, Achievements, QR Card Drawer -->
        <div class="lg:col-span-2 space-y-8">
          
          <!-- Achievements Row -->
          <div class="rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300">
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4 uppercase tracking-wider">Achievements & Badges</h3>
            
            <div *ngIf="achievements().length === 0" class="text-center py-6">
              <span class="text-3xl text-slate-300 dark:text-slate-700">🎖️</span>
              <p class="text-xs text-slate-400 mt-2">No achievements logged yet. Complete your first verified donation to earn badges!</p>
            </div>

            <div *ngIf="achievements().length > 0" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div 
                *ngFor="let badge of achievements()" 
                class="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div class="flex items-center gap-3">
                  <span class="text-3xl filter drop-shadow">{{ badge.icon }}</span>
                  <div>
                    <h4 class="text-xs font-bold text-slate-800 dark:text-slate-100">{{ badge.badgeName }}</h4>
                    <p class="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{{ badge.description }}</p>
                    <p class="text-[9px] text-slate-400 dark:text-slate-500 mt-1 font-semibold">Earned: {{ badge.earnedAt | date:'mediumDate' }}</p>
                  </div>
                </div>
                <button 
                  (click)="downloadCertificate(badge)"
                  class="rounded-lg bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-950/40 px-2.5 py-1 text-[10px] font-bold text-brand-650 dark:text-brand-400 border border-brand-200/50 dark:border-brand-800/30 cursor-pointer hover:scale-105 transition-all flex items-center gap-1 self-center"
                  title="Download Achievement Certificate"
                >
                  🎓 Certificate
                </button>
              </div>
            </div>
          </div>

          <!-- Donation Timeline -->
          <div class="rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300">
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-300 mb-6 uppercase tracking-wider">My Donation Log & Timeline</h3>
            
            <div *ngIf="donations().length === 0" class="text-center py-10">
              <span class="text-4xl">🗓️</span>
              <h4 class="text-xs font-bold text-slate-700 dark:text-slate-300 mt-3">No history available</h4>
              <p class="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
                Once your donations are registered on campus, they will populate here with official verification status.
              </p>
            </div>

            <div *ngIf="donations().length > 0" class="relative border-l border-slate-200 dark:border-slate-800 ml-3 pl-6 space-y-6">
              <div *ngFor="let don of donations(); let i = index" class="relative">
                
                <!-- Dot icon -->
                <span 
                  class="absolute -left-[31px] top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 border-white dark:border-slate-900 shadow-sm"
                  [ngClass]="{
                    'bg-amber-400': don.verificationStatus === 'Pending',
                    'bg-emerald-500': don.verificationStatus === 'Approved',
                    'bg-rose-500': don.verificationStatus === 'Rejected'
                  }"
                ></span>

                <div class="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <div>
                    <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Donation #{{ donations().length - i }}
                    </span>
                    <h4 class="text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                      {{ don.donationDate | date:'fullDate' }}
                    </h4>
                    <p *ngIf="don.notes" class="text-xs text-slate-500 dark:text-slate-400 mt-1 italic">
                      "{{ don.notes }}"
                    </p>
                  </div>
                  
                  <!-- Tag -->
                  <div class="self-start sm:self-center">
                    <span 
                      class="rounded-full px-2.5 py-0.5 text-[10px] font-bold border"
                      [ngClass]="{
                        'bg-amber-50 border-amber-250 text-amber-600 dark:bg-amber-950/20 dark:border-amber-800/30 dark:text-amber-400': don.verificationStatus === 'Pending',
                        'bg-emerald-50 border-emerald-250 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-800/30 dark:text-emerald-400': don.verificationStatus === 'Approved',
                        'bg-rose-50 border-rose-250 text-rose-600 dark:bg-rose-950/20 dark:border-rose-800/30 dark:text-rose-400': don.verificationStatus === 'Rejected'
                      }"
                    >
                      {{ don.verificationStatus }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>

    <!-- QR Card Modal (Drawer-style overlay) -->
    <div 
      *ngIf="showQrModal()"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md transition-all duration-300"
    >
      <div class="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center relative overflow-hidden">
        
        <!-- Red accent gradient top bar -->
        <div class="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-brand-500 to-indigo-650"></div>

        <div class="flex justify-between items-center mb-4 mt-2">
          <h3 class="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Your Digital Donor Card</h3>
          <button (click)="showQrModal.set(false)" class="text-slate-400 hover:text-slate-500 cursor-pointer">
            ✕
          </button>
        </div>

        <div class="rounded-xl border border-slate-200/60 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 mb-4">
          
          <div class="flex items-center gap-3 border-b border-slate-200 dark:border-slate-700 pb-3 mb-4 text-left">
            <span class="text-2xl">🩸</span>
            <div>
              <h4 class="font-bold text-slate-800 dark:text-slate-100 text-sm leading-tight">Campus BloodLink</h4>
              <p class="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">Official Digital Identification</p>
            </div>
            <span class="ml-auto rounded bg-brand-500 px-2 py-0.5 text-xs font-bold text-white">
              {{ user()?.bloodGroup }}
            </span>
          </div>

          <!-- Base64 QR code image -->
          <div class="flex justify-center bg-white p-3 rounded-lg border border-slate-150 shadow-inner w-44 h-44 mx-auto mb-4">
            <img 
              *ngIf="qrCodeString()" 
              [src]="qrCodeString()" 
              alt="QR Code" 
              class="w-full h-full object-contain"
            />
            <div *ngIf="!qrCodeString()" class="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
              Generating...
            </div>
          </div>

          <div class="text-left space-y-1">
            <p class="text-xs font-bold text-slate-800 dark:text-slate-100">{{ user()?.name }}</p>
            <p class="text-[10px] font-semibold text-slate-500 dark:text-slate-400">ID: {{ user()?.studentId }} • {{ user()?.department }}</p>
            <p class="text-[9px] text-slate-450 dark:text-slate-500">Scan at university clinical drives to instantly verify logs.</p>
          </div>
        </div>

        <button 
          (click)="downloadQrCard()"
          class="w-full rounded-lg bg-brand-500 hover:bg-brand-600 py-2 text-xs font-bold text-white transition cursor-pointer flex items-center justify-center gap-1.5"
        >
          📥 Download Card
        </button>
      </div>
    </div>

    <!-- Edit Profile Modal -->
    <div 
      *ngIf="showEditProfileModal()"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 relative overflow-hidden">
        
        <div class="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-brand-500 to-indigo-650"></div>

        <div class="flex justify-between items-center mb-4 mt-2">
          <h3 class="text-lg font-bold text-slate-800 dark:text-slate-100">Update Profile</h3>
          <button (click)="showEditProfileModal.set(false)" class="text-slate-400 hover:text-slate-500 cursor-pointer">
            ✕
          </button>
        </div>

        <div class="space-y-4 mb-5">
          <!-- Profile Pic Upload -->
          <div class="flex items-center gap-4">
            <div class="relative">
              <img 
                *ngIf="editForm.profileImage" 
                [src]="editForm.profileImage" 
                alt="Profile Preview" 
                class="h-16 w-16 rounded-full object-cover ring-2 ring-brand-500"
              />
              <div 
                *ngIf="!editForm.profileImage"
                class="h-16 w-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs text-slate-400 dark:text-slate-550 border border-dashed border-slate-300 dark:border-slate-700"
              >
                No Image
              </div>
              <button 
                *ngIf="editForm.profileImage"
                (click)="editForm.profileImage = ''"
                class="absolute -top-1 -right-1 bg-rose-500 hover:bg-rose-600 text-white rounded-full p-0.5 text-[8px] h-4 w-4 flex items-center justify-center shadow"
                title="Remove image"
              >
                ✕
              </button>
            </div>
            <div class="flex-1">
              <label class="block text-xs font-bold text-slate-550 dark:text-slate-400 mb-1">Profile Picture</label>
              <input 
                type="file" 
                accept="image/*" 
                (change)="onProfileImageSelected($event)"
                class="w-full text-xs text-slate-500 file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 dark:file:bg-brand-950/20 dark:file:text-brand-400 cursor-pointer"
              />
              <p class="text-[9px] text-slate-400 mt-1">Accepts JPG, PNG (Max 2MB). Auto-resized.</p>
            </div>
          </div>

          <!-- Phone Number -->
          <div>
            <label class="block text-xs font-bold text-slate-550 dark:text-slate-400 mb-1">Phone Number</label>
            <input 
              type="text" 
              [(ngModel)]="editForm.phone" 
              placeholder="e.g. +88017XXXXXXXX"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <!-- Address -->
          <div>
            <label class="block text-xs font-bold text-slate-550 dark:text-slate-400 mb-1">Address / Location</label>
            <input 
              type="text" 
              [(ngModel)]="editForm.address" 
              placeholder="e.g. Hall-1, BUP or Mirpur, Dhaka"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <!-- Medical Notes / Diseases Recently Faced -->
          <div>
            <label class="block text-xs font-bold text-slate-550 dark:text-slate-400 mb-1">Recently Faced Diseases / Medical Notes</label>
            <textarea 
              [(ngModel)]="editForm.medicalNotes" 
              rows="3"
              placeholder="List any recent medical conditions, fevers, or medications (e.g. typhoid, dengue last month)..."
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            ></textarea>
          </div>
        </div>

        <div class="flex gap-2">
          <button 
            (click)="showEditProfileModal.set(false)" 
            class="w-1/2 rounded-lg border py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button 
            (click)="saveProfile()" 
            [disabled]="isSavingProfile()"
            class="w-1/2 rounded-lg bg-brand-500 py-2 text-xs font-semibold text-white hover:bg-brand-600 cursor-pointer"
          >
            {{ isSavingProfile() ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>

    <!-- "I Donated Today" Log Modal -->
    <div 
      *ngIf="showDonateModal()"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
        <h3 class="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">Log Donation</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Logged donations are submitted as "Pending" and must be verified by an administrator before contributing to your stats and badge achievements.
        </p>

        <div class="space-y-4 mb-5">
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Additional Notes (Optional)</label>
            <textarea 
              [(ngModel)]="donationNotes" 
              rows="3"
              placeholder="e.g. BUP Medical Center drive, organized by Red Crescent..."
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            ></textarea>
          </div>
        </div>

        <div class="flex gap-2">
          <button 
            (click)="showDonateModal.set(false)" 
            class="w-1/2 rounded-lg border py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button 
            (click)="submitDonationToday()" 
            [disabled]="isSubmittingDonation()"
            class="w-1/2 rounded-lg bg-brand-500 py-2 text-xs font-semibold text-white hover:bg-brand-600 cursor-pointer"
          >
            {{ isSubmittingDonation() ? 'Logging...' : 'Submit Log' }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private donorService = inject(DonorService);
  private notificationService = inject(NotificationService);

  public user = this.authService.currentUser;
  
  // Dashboard lists and signals
  public donations = signal<DonationRecord[]>([]);
  public achievements = signal<AchievementRecord[]>([]);

  // Modal signals
  public showQrModal = signal(false);
  public showDonateModal = signal(false);
  public showEditProfileModal = signal(false);
  public isSavingProfile = signal(false);
  public qrCodeString = signal("");
  public donationNotes = "";
  public isSubmittingDonation = signal(false);
  public editForm = {
    profileImage: "",
    phone: "",
    address: "",
    medicalNotes: ""
  };

  // SVG Ring values
  public strokeDasharray = 440; // 2 * pi * r (r=70 => 439.8)

  ngOnInit() {
    this.loadProfileDetails();
  }

  private async loadProfileDetails() {
    const currentUser = this.user();
    if (!currentUser) return;

    try {
      const response = await this.donorService.getProfile(currentUser.id);
      this.donations.set(response.donations || []);
      this.achievements.set(response.achievements || []);
    } catch (err) {
      console.error("Error loading dashboard profile stats:", err);
    }
  }

  // Action: Toggle availability status
  public async onAvailabilityChange(newStatus: string) {
    try {
      const response = await this.donorService.toggleAvailability(newStatus);
      // Update locally in auth service state
      const updatedUser = { ...this.user()!, availabilityStatus: response.availabilityStatus as any };
      this.authService.currentUser.set(updatedUser);
      this.notificationService.showSuccess("Availability Updated", `Status is now: ${newStatus}`);
    } catch (err: any) {
      this.notificationService.showError("Failed", err.error?.message || "Could not update availability.");
    }
  }

  // Calculate cooldown remaining days
  public remainingDays(): number {
    const current = this.user();
    if (!current || !current.eligibleAfter) return 0;
    
    const eligibilityDate = new Date(current.eligibleAfter);
    const today = new Date();
    if (today >= eligibilityDate) return 0;

    const diffTime = Math.abs(eligibilityDate.getTime() - today.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Checks eligibility
  public isEligible(): boolean {
    const current = this.user();
    if (!current || !current.eligibleAfter) return true;
    
    const eligibilityDate = new Date(current.eligibleAfter);
    const today = new Date();
    return today >= eligibilityDate;
  }

  // Controls circular progress stroke dash offset
  public strokeDashoffset(): number {
    if (this.isEligible()) {
      return 0; // Complete ring
    }
    
    // We assume eligibility is a 90-day cycle.
    const daysLeft = this.remainingDays();
    const ratio = Math.max(0, Math.min(1, daysLeft / 90));
    return this.strokeDasharray * ratio;
  }

  public eligibilityText(): string {
    if (this.isEligible()) {
      return "You are fully eligible to donate! Click below to log a recent donation or toggle your campus availability above to let searchers find you.";
    } else {
      const days = this.remainingDays();
      return `You are in a medical recovery/cooldown period. You will be eligible to donate again in ${days} days (cooldown lasts 90 days between donations).`;
    }
  }

  // QR card image generation trigger
  public async openQrCard() {
    const currentUser = this.user();
    if (!currentUser) return;

    this.showQrModal.set(true);
    if (!this.qrCodeString()) {
      try {
        const response = await this.donorService.getQrCard(currentUser.id);
        this.qrCodeString.set(response.qrCode);
      } catch (err) {
        this.notificationService.showError("QR Card Error", "Unable to load donor card QR code.");
      }
    }
  }

  // Log donation handlers
  public openDonateTodayModal() {
    this.donationNotes = "";
    this.showDonateModal.set(true);
  }

  public async submitDonationToday() {
    this.isSubmittingDonation.set(true);
    try {
      const response = await this.donorService.logDonationToday(this.donationNotes);
      this.notificationService.showSuccess("Log Successful", "Your donation has been registered. Cooldown started.");
      this.showDonateModal.set(false);
      
      // Update current user profile context
      if (response.user) {
        const updated = {
          ...this.user()!,
          totalDonations: response.user.totalDonations,
          eligibleAfter: response.user.eligibleAfter,
          lastDonationDate: response.user.lastDonationDate
        };
        this.authService.currentUser.set(updated);
      }
      
      // Reload profile
      await this.loadProfileDetails();
    } catch (err: any) {
      this.notificationService.showError("Failed to Log", err.error?.message || "There was an error logging your donation.");
    } finally {
      this.isSubmittingDonation.set(false);
    }
  }

  public downloadQrCard() {
    if (!this.qrCodeString()) return;

    const link = document.createElement("a");
    link.href = this.qrCodeString();
    link.download = `bloodlink_card_${this.user()?.studentId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    this.notificationService.showSuccess("Downloaded", "Digital card downloaded successfully.");
  }

  public openEditProfileModal() {
    const current = this.user();
    if (current) {
      this.editForm = {
        profileImage: current.profileImage || "",
        phone: current.phone || "",
        address: current.address || "",
        medicalNotes: current.medicalNotes || ""
      };
      this.showEditProfileModal.set(true);
    }
  }

  public onProfileImageSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        this.notificationService.showError("Error", "Image must be less than 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        this.editForm.profileImage = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  public async saveProfile() {
    this.isSavingProfile.set(true);
    try {
      const response = await this.donorService.updateProfile(this.editForm);
      this.notificationService.showSuccess("Profile Updated", "Your profile details have been saved.");
      this.showEditProfileModal.set(false);
      if (response.user) {
        this.authService.currentUser.set(response.user);
      }
    } catch (err: any) {
      this.notificationService.showError("Failed to update profile", err.error?.message || "An error occurred.");
    } finally {
      this.isSavingProfile.set(false);
    }
  }

  public async downloadCertificate(badge: AchievementRecord) {
    const currentUser = this.user();
    if (!currentUser) return;

    try {
      this.notificationService.showInfo("Generating Certificate", "Please wait while we generate your certificate...");

      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 850;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not get canvas context");

      // 1. Background
      ctx.fillStyle = "#FAF9F6";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const grad = ctx.createRadialGradient(600, 425, 100, 600, 425, 700);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.8)");
      grad.addColorStop(1, "rgba(240, 235, 220, 0.5)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Borders
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 10;
      ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 2;
      ctx.strokeRect(35, 35, canvas.width - 70, canvas.height - 70);

      ctx.strokeStyle = "#800000"; // Deep Maroon
      ctx.lineWidth = 5;
      ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

      const drawCornerDeco = (x: number, y: number, angle: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillStyle = "#D4AF37";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(25, 5);
        ctx.lineTo(5, 5);
        ctx.lineTo(5, 25);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      drawCornerDeco(35, 35, 0);
      drawCornerDeco(canvas.width - 35, 35, Math.PI / 2);
      drawCornerDeco(canvas.width - 35, canvas.height - 35, Math.PI);
      drawCornerDeco(35, canvas.height - 35, -Math.PI / 2);

      // 3. Load and Draw BUP Logo
      try {
        const logo = await this.loadImg("logo.png");
        ctx.drawImage(logo, 600 - 50, 70, 100, 100);
      } catch (err) {
        console.error("Could not load logo for certificate, continuing with text only", err);
      }

      // 4. Texts
      ctx.textAlign = "center";
      ctx.fillStyle = "#006400"; // Deep Green (BUP secondary color)
      ctx.font = "bold 20px Georgia, 'Times New Roman', serif";
      ctx.fillText("BANGLADESH UNIVERSITY OF PROFESSIONALS", 600, 210);

      ctx.fillStyle = "#800000"; // Deep Maroon
      ctx.font = "bold 13px Arial, sans-serif";
      ctx.fillText("BUP BLOODLINK NETWORK • EXCELLENCE THROUGH KNOWLEDGE", 600, 235);

      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(400, 250);
      ctx.lineTo(800, 250);
      ctx.stroke();

      ctx.fillStyle = "#111827"; // Dark slate
      ctx.font = "bold 38px Georgia, 'Times New Roman', serif";
      ctx.fillText("CERTIFICATE OF APPRECIATION", 600, 310);

      ctx.fillStyle = "#4B5563"; // Medium gray
      ctx.font = "italic 16px Georgia, 'Times New Roman', serif";
      ctx.fillText("This certificate is proudly awarded to", 600, 360);

      ctx.fillStyle = "#800000"; // Deep Maroon
      ctx.font = "bold 32px Georgia, 'Times New Roman', serif";
      ctx.fillText(currentUser.name, 600, 410);

      ctx.strokeStyle = "#800000";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(350, 420);
      ctx.lineTo(850, 420);
      ctx.stroke();

      ctx.fillStyle = "#374151"; // Gray 800
      ctx.font = "14px Arial, sans-serif";
      ctx.fillText(`Student ID: ${currentUser.studentId}   |   Department: ${currentUser.department}   |   Session: ${currentUser.session}`, 600, 450);

      ctx.fillStyle = "#E11D48"; // Rose-600
      ctx.font = "bold 16px Arial, sans-serif";
      ctx.fillText(`Blood Group: ${currentUser.bloodGroup}`, 600, 480);

      ctx.fillStyle = "#374151";
      ctx.font = "16px Georgia, 'Times New Roman', serif";
      ctx.fillText("For outstanding humanitarian service and dedication as a verified blood donor.", 600, 530);

      ctx.fillStyle = "#111827";
      ctx.font = "bold 18px Georgia, 'Times New Roman', serif";
      ctx.fillText(`${badge.icon}  Earned Badge: ${badge.badgeName}  ${badge.icon}`, 600, 570);

      ctx.fillStyle = "#6B7280";
      ctx.font = "italic 13px Arial, sans-serif";
      ctx.fillText(`"${badge.description}"`, 600, 600);

      const earnedDate = new Date(badge.earnedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
      ctx.fillStyle = "#374151";
      ctx.font = "13px Arial, sans-serif";
      ctx.fillText(`Date of Issue: ${earnedDate}`, 600, 640);

      // 5. Signatures
      ctx.strokeStyle = "#9CA3AF";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(180, 730);
      ctx.lineTo(380, 730);
      ctx.stroke();
      
      ctx.fillStyle = "#111827";
      ctx.font = "bold 14px Arial, sans-serif";
      ctx.fillText("Salman Zahid (ICT)", 280, 750);
      ctx.fillStyle = "#6B7280";
      ctx.font = "11px Arial, sans-serif";
      ctx.fillText("System Administrator, BUP", 280, 768);

      ctx.strokeStyle = "#9CA3AF";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(820, 730);
      ctx.lineTo(1020, 730);
      ctx.stroke();
      
      ctx.fillStyle = "#111827";
      ctx.font = "bold 14px Arial, sans-serif";
      ctx.fillText("Medical Officer", 920, 750);
      ctx.fillStyle = "#6B7280";
      ctx.font = "11px Arial, sans-serif";
      ctx.fillText("Bangladesh University of Professionals", 920, 768);

      ctx.beginPath();
      ctx.arc(600, 730, 35, 0, 2 * Math.PI);
      ctx.fillStyle = "rgba(212, 175, 55, 0.2)";
      ctx.fill();
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 8px Arial, sans-serif";
      ctx.fillText("OFFICIAL", 600, 725);
      ctx.fillText("SEAL", 600, 735);
      ctx.fillText("VERIFIED", 600, 745);

      // Trigger Download
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `BUP_BloodLink_Certificate_${currentUser.name.replace(/\s+/g, "_")}_${badge.badgeName.replace(/\s+/g, "_")}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      this.notificationService.showSuccess("Success", "Certificate downloaded successfully.");
    } catch (err) {
      console.error(err);
      this.notificationService.showError("Error", "Could not generate certificate.");
    }
  }

  private loadImg(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = src;
    });
  }
}