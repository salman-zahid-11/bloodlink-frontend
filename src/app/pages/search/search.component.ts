import { Component, OnInit, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { DonorService } from "../../services/donor.service";
import { AuthService } from "../../services/auth.service";
import { NotificationService } from "../../services/notification.service";

@Component({
  selector: "app-search",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      <div class="max-w-6xl mx-auto mb-8">
        <span class="rounded bg-brand-50 px-2 py-1 text-xs font-bold text-brand-650 dark:bg-brand-950/30">
          🔍 Smart Matching Engine
        </span>
        <h1 class="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">Find Campus Donors</h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Search BUP university donors instantly by blood group, availability, or academic department.
        </p>
      </div>

      <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        <!-- Left Column: Search Filter Panel -->
        <div class="lg:col-span-1 space-y-6">
          <div class="rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300">
            <h3 class="text-xs font-bold text-slate-700 dark:text-slate-300 mb-4 uppercase tracking-wider">Search Filters</h3>
            
            <form (ngSubmit)="handleSearch()" class="space-y-4">
              
              <!-- Blood Group -->
              <div>
                <label class="block text-[11px] font-bold text-slate-550 dark:text-slate-400 mb-1">Blood Group</label>
                <select 
                  [(ngModel)]="bloodGroup" 
                  name="bloodGroup"
                  class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-750 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="">Any Blood Group</option>
                  <option *ngFor="let group of bloodGroups" [value]="group">{{ group }}</option>
                </select>
              </div>

              <!-- Department -->
              <div>
                <label class="block text-[11px] font-bold text-slate-550 dark:text-slate-400 mb-1">Department</label>
                <select 
                  [(ngModel)]="department" 
                  name="department"
                  class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-750 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="">Any Department</option>
                  <option *ngFor="let dept of departments" [value]="dept">{{ dept }}</option>
                </select>
              </div>

              <!-- Availability Status -->
              <div>
                <label class="block text-[11px] font-bold text-slate-550 dark:text-slate-400 mb-1">Availability Status</label>
                <select 
                  [(ngModel)]="availability" 
                  name="availability"
                  class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-750 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="">Any Status</option>
                  <option value="Available">Available Only</option>
                  <option value="Busy">Include Busy</option>
                </select>
              </div>

              <!-- Eligibility -->
              <div>
                <label class="block text-[11px] font-bold text-slate-550 dark:text-slate-400 mb-1">Eligibility Period</label>
                <select 
                  [(ngModel)]="eligibility" 
                  name="eligibility"
                  class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-750 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="">Any Cooldown State</option>
                  <option value="Eligible">Eligible to Donate Now</option>
                </select>
              </div>

              <button 
                type="submit" 
                [disabled]="isSearching()"
                class="w-full rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-bold py-2 text-xs transition cursor-pointer shadow-md shadow-brand-500/20"
              >
                {{ isSearching() ? 'Searching...' : 'Apply Filters' }}
              </button>

            </form>
          </div>
        </div>

        <!-- Right Column: Interactive Search Results -->
        <div class="lg:col-span-3 space-y-6">
          
          <div *ngIf="isSearching()" class="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-md">
            <div class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-brand-500 border-r-transparent"></div>
            <p class="text-xs text-slate-400 mt-2 font-semibold">Running campus matching rules...</p>
          </div>

          <div *ngIf="!isSearching()">
            
            <!-- Empty Results -->
            <div *ngIf="donors().length === 0" class="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-md">
              <span class="text-4xl">🔬</span>
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-300 mt-3">No matching donors found</h3>
              <p class="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Try widening your academic filters or choosing a compatible secondary blood group.
              </p>
            </div>

            <!-- Grid Results -->
            <div *ngIf="donors().length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div 
                *ngFor="let donor of donors()" 
                class="rounded-2xl bg-white p-5 shadow-lg border border-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:border-slate-800/80 transition-all hover:-translate-y-0.5 duration-300"
              >
                <div class="flex items-start justify-between gap-3">
                  
                  <div class="flex items-center gap-3">
                    <div class="relative">
                      <img 
                        *ngIf="donor.profileImage" 
                        [src]="donor.profileImage" 
                        alt="Profile Picture" 
                        class="h-11 w-11 rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-800"
                      />
                      <span 
                        *ngIf="!donor.profileImage"
                        class="inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-800 text-2xl"
                      >
                        {{ donor.gender === 'Female' ? '👩' : '👨' }}
                      </span>
                      <span 
                        class="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white dark:border-slate-900"
                        [ngClass]="{
                          'bg-emerald-500': donor.availabilityStatus === 'Available',
                          'bg-amber-500': donor.availabilityStatus === 'Busy',
                          'bg-rose-500': donor.availabilityStatus === 'Temporarily unavailable'
                        }"
                      ></span>
                    </div>

                    <div>
                      <div class="flex items-center gap-1.5">
                        <h4 class="font-bold text-slate-800 dark:text-slate-100 text-sm leading-tight">{{ donor.name }}</h4>
                        <span *ngIf="donor.totalDonations >= 5" title="Frequent Donor Badging" class="text-xs">🏆</span>
                      </div>
                      <p class="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
                        {{ donor.department }} • Session {{ donor.session }}
                      </p>
                      <p *ngIf="donor.address" class="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                        📍 {{ donor.address }}
                      </p>
                    </div>
                  </div>

                  <!-- Blood Tag -->
                  <span class="rounded bg-brand-50 border border-brand-100 px-2.5 py-0.5 text-xs font-extrabold text-brand-650 dark:bg-brand-950/20 dark:border-brand-850">
                    {{ donor.bloodGroup }}
                  </span>
                </div>

                <!-- Middle row: stats and eligibility indicators -->
                <div class="mt-4 grid grid-cols-2 gap-2 text-center text-[10px] border-t border-b border-slate-50 dark:border-slate-800 py-2 my-3">
                  <div>
                    <p class="text-slate-400 font-bold uppercase">Donations</p>
                    <p class="font-bold text-slate-700 dark:text-slate-350 text-xs mt-0.5">{{ donor.totalDonations }} Logs</p>
                  </div>
                  <div>
                    <p class="text-slate-400 font-bold uppercase">Eligibility</p>
                    <p 
                      class="font-bold text-xs mt-0.5"
                      [ngClass]="{
                        'text-emerald-500': isDonorEligible(donor.eligibleAfter),
                        'text-rose-500': !isDonorEligible(donor.eligibleAfter)
                      }"
                    >
                      {{ isDonorEligible(donor.eligibleAfter) ? 'Eligible' : getEligibilityStatus(donor.eligibleAfter) }}
                    </p>
                  </div>
                </div>

                <!-- Footer row: Contact CTA -->
                <div class="flex items-center justify-between mt-2 pt-1">
                  
                  <!-- If not logged in, lock contact details -->
                  <div *ngIf="!isLoggedIn()" class="text-[10px] font-semibold text-slate-450 flex items-center gap-1">
                    🔒 <a routerLink="/login" class="text-brand-500 font-bold hover:underline">Log in</a> to view contact details
                  </div>

                  <div *ngIf="isLoggedIn()" class="flex flex-wrap items-center gap-2 w-full justify-between">
                    <a 
                      [href]="'tel:' + donor.phone"
                      class="rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold px-3 py-1 text-xs transition duration-200 flex items-center gap-1"
                    >
                      📞 Phone
                    </a>
                    
                    <button 
                      (click)="viewMedicalNotes(donor)"
                      *ngIf="donor.medicalNotes"
                      class="rounded-lg bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 hover:bg-indigo-100 font-bold px-3 py-1 text-xs transition duration-200 cursor-pointer"
                    >
                      Medical Info
                    </button>
                  </div>

                </div>

              </div>
            </div>

          </div>

        </div>

      </div>
    </div>

    <!-- Medical Details Modal -->
    <div 
      *ngIf="selectedDonorForNotes()"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div class="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
        <h3 class="text-base font-bold text-slate-800 dark:text-slate-100 mb-2">Medical Guidelines & Info</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">
          This donor listed the following conditions or background details relevant to medical team safety:
        </p>

        <div class="rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 p-3 text-xs text-slate-700 dark:text-slate-300 italic mb-5 leading-relaxed">
          "{{ selectedDonorForNotes()?.medicalNotes }}"
        </div>

        <button 
          (click)="selectedDonorForNotes.set(null)"
          class="w-full rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold py-2 text-xs transition cursor-pointer"
        >
          Close Panel
        </button>
      </div>
    </div>
  `
})
export class SearchComponent implements OnInit {
  private donorService = inject(DonorService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  public isLoggedIn = this.authService.isLoggedIn;
  public isSearching = signal(false);
  public donors = signal<any[]>([]);
  public selectedDonorForNotes = signal<any | null>(null);

  // Filters state
  public bloodGroup = "";
  public department = "";
  public availability = "";
  public eligibility = "";

  // Help lists
  public departments = ["CSE", "EEE", "ICE", "BBA", "Pharmacy", "English", "Law", "Economics", "Sociology"];
  public bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

  ngOnInit() {
    this.handleSearch();
  }

  public async handleSearch() {
    this.isSearching.set(true);
    try {
      const filters = {
        bloodGroup: this.bloodGroup || undefined,
        department: this.department || undefined,
        availability: this.availability || undefined,
        eligibility: this.eligibility || undefined
      };
      
      const results = await this.donorService.searchDonors(filters);
      this.donors.set(results || []);
    } catch (err) {
      console.error(err);
      this.notificationService.showError("Search Error", "Could not complete campus donor search.");
    } finally {
      this.isSearching.set(false);
    }
  }

  public isDonorEligible(eligibleAfterDate?: string): boolean {
    if (!eligibleAfterDate) return true;
    const date = new Date(eligibleAfterDate);
    const today = new Date();
    return today >= date;
  }

  public getEligibilityStatus(eligibleAfterDate?: string): string {
    if (!eligibleAfterDate) return "Eligible";
    const date = new Date(eligibleAfterDate);
    const today = new Date();
    if (today >= date) return "Eligible";
    
    // Return remaining days countdown
    const diff = Math.abs(date.getTime() - today.getTime());
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return `In ${days}d Cooldown`;
  }

  public viewMedicalNotes(donor: any) {
    this.selectedDonorForNotes.set(donor);
  }
}