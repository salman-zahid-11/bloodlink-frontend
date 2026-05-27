import { Component, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";

@Component({
  selector: "app-education",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      <!-- Top Title section -->
      <div class="max-w-5xl mx-auto mb-8 text-center sm:text-left">
        <span class="rounded bg-brand-50 px-2 py-1 text-xs font-bold text-brand-650 dark:bg-brand-950/30">
          🎓 Health Education Center
        </span>
        <h1 class="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">Campus Donation Guidelines</h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Learn about donor eligibility, dispel common myths, and evaluate your health status.
        </p>
      </div>

      <div class="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Left 2 Columns: Steps and Myths -->
        <div class="lg:col-span-2 space-y-8">
          
          <!-- Donation Steps -->
          <div class="rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300">
            <h3 class="text-base font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
              <span>🩸</span> The 4-Step Donation Process
            </h3>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div 
                *ngFor="let step of donationSteps"
                class="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 p-4 dark:bg-slate-800/20"
              >
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-extrabold text-brand-655 uppercase tracking-wider bg-brand-50 px-2 py-0.5 rounded dark:bg-brand-950/20">
                    Step {{ step.id }}
                  </span>
                  <span class="text-[11px] font-bold text-slate-400">{{ step.time }}</span>
                </div>
                <h4 class="font-bold text-slate-850 dark:text-slate-100 text-sm mb-1">{{ step.title }}</h4>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{{ step.desc }}</p>
              </div>
            </div>
          </div>

          <!-- Myths vs Facts -->
          <div class="rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300">
            <h3 class="text-base font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
              <span>💡</span> Dispelling Donation Myths
            </h3>

            <div class="space-y-4">
              <div 
                *ngFor="let item of myths"
                class="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/20 p-4 dark:bg-slate-800/10"
              >
                <div class="flex items-start gap-3 mb-2">
                  <span class="text-lg">❌</span>
                  <div>
                    <span class="text-[9px] font-bold text-slate-450 uppercase tracking-wider block">Common Myth</span>
                    <h4 class="font-bold text-slate-800 dark:text-slate-200 text-xs italic mt-0.5">"{{ item.myth }}"</h4>
                  </div>
                </div>

                <div class="flex items-start gap-3 border-t border-slate-100 dark:border-slate-800/80 pt-2.5 mt-2">
                  <span class="text-lg">✅</span>
                  <div>
                    <span class="text-[9px] font-bold text-emerald-600 uppercase tracking-wider block">Scientific Fact</span>
                    <p class="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">{{ item.fact }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        <!-- Right 1 Column: Interactive Self Screener -->
        <div class="lg:col-span-1 space-y-6">
          <div class="rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all duration-300">
            <h3 class="text-xs font-bold text-slate-700 dark:text-slate-300 mb-4 uppercase tracking-wider">Donor Self Screener</h3>
            <p class="text-[11px] text-slate-400 leading-relaxed mb-4">
              Evaluate your instant eligibility with our quick diagnostic tool before arriving at campus clinic drives.
            </p>

            <div class="space-y-4">
              
              <!-- Weight Check -->
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Body Weight (kg)</label>
                <input 
                  type="number" 
                  [(ngModel)]="weight" 
                  placeholder="e.g. 62"
                  class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <!-- Age Check -->
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Age (Years)</label>
                <input 
                  type="number" 
                  [(ngModel)]="age" 
                  placeholder="e.g. 21"
                  class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <!-- Recent Illness Check -->
              <div class="flex items-center gap-2 pt-1">
                <input 
                  type="checkbox" 
                  [(ngModel)]="recentIllness" 
                  id="recent-illness-checkbox"
                  class="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
                />
                <label for="recent-illness-checkbox" class="text-xs text-slate-655 dark:text-slate-400 font-semibold cursor-pointer">
                  Recent fever, flu, or infection?
                </label>
              </div>

              <!-- Last Donation Date -->
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Months Since Last Donation</label>
                <select 
                  [(ngModel)]="monthsSinceDonated"
                  class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="none">Never donated</option>
                  <option value="less-than-3">Less than 3 months ago</option>
                  <option value="more-than-3">3 months or longer ago</option>
                </select>
              </div>

              <button 
                (click)="evaluateEligibility()"
                class="w-full rounded-lg bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-2 text-xs transition cursor-pointer"
              >
                Validate Health Status
              </button>

              <!-- Diagnostic Result Indicator -->
              <div 
                *ngIf="screenerEvaluated()"
                class="rounded-xl border p-4 text-center transition-all duration-300"
                [ngClass]="{
                  'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-850 dark:text-emerald-350': screenerResult() === 'eligible',
                  'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-850 dark:text-rose-350': screenerResult() === 'ineligible'
                }"
              >
                <span class="text-3xl block mb-2">{{ screenerResult() === 'eligible' ? '🎉' : '⚠️' }}</span>
                <h4 class="font-bold text-xs">
                  {{ screenerResult() === 'eligible' ? 'Condition Approved' : 'Not Eligible Yet' }}
                </h4>
                <p class="text-[10px] mt-1.5 leading-relaxed">
                  {{ screenerMessage() }}
                </p>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  `
})
export class EducationComponent {
  
  // Screener states
  public weight?: number;
  public age?: number;
  public recentIllness = false;
  public monthsSinceDonated = "none";

  public screenerEvaluated = signal(false);
  public screenerResult = signal<"eligible" | "ineligible">("eligible");
  public screenerMessage = signal("");

  public donationSteps = [
    {
      id: 1,
      title: "Registration & Profile",
      time: "10 Mins",
      desc: "Register on BloodLink, specify your blood group, and set up your availability status. This lets recipients find you."
    },
    {
      id: 2,
      title: "Diagnostic Screening",
      time: "15 Mins",
      desc: "Our university clinical doctors evaluate your blood pressure, hemoglobin count, body temperature, and pulse rate."
    },
    {
      id: 3,
      title: "The Donation",
      time: "10 Mins",
      desc: "About 350ml - 450ml of blood is collected using highly sterile single-use equipment. Your body naturally recovers this fast."
    },
    {
      id: 4,
      title: "Refreshment & Rest",
      time: "15 Mins",
      desc: "Enjoy refreshments, rest for a few minutes, download your digital BUP donor card, and start your 90-day cooldown countdown."
    }
  ];

  public myths = [
    {
      myth: "Donating blood makes the donor weak and vulnerable to illnesses.",
      fact: "The human body is highly active. Fluid volume is replenished within 24-48 hours with normal hydration, and white cells recover quickly."
    },
    {
      myth: "The donation process is extremely painful and takes hours.",
      fact: "The actual pinch lasts only a second. The complete process, including rest and refreshments, takes under an hour."
    },
    {
      myth: "I can't donate because I take prescription medications.",
      fact: "Most daily medications, like blood pressure or allergy meds, do not disqualify you. Discuss with our clinic doc before starting."
    }
  ];

  public evaluateEligibility() {
    this.screenerEvaluated.set(true);

    if (!this.weight || !this.age) {
      this.screenerResult.set("ineligible");
      this.screenerMessage.set("Please specify both your current body weight and age to run the health screen.");
      return;
    }

    if (this.age < 18 || this.age > 60) {
      this.screenerResult.set("ineligible");
      this.screenerMessage.set("Campus blood drives require donors to be between 18 and 60 years old for cardiovascular safety.");
      return;
    }

    if (this.weight < 50) {
      this.screenerResult.set("ineligible");
      this.screenerMessage.set("Donors must weigh at least 50 kg (110 lbs) to safely donate one unit of whole blood without side effects.");
      return;
    }

    if (this.recentIllness) {
      this.screenerResult.set("ineligible");
      this.screenerMessage.set("We recommend waiting 7 to 14 days after recovering from any active fever or flu before donating.");
      return;
    }

    if (this.monthsSinceDonated === "less-than-3") {
      this.screenerResult.set("ineligible");
      this.screenerMessage.set("Medical guidelines mandate a 90-day (3 month) cooldown period between whole blood donations to protect iron reserves.");
      return;
    }

    this.screenerResult.set("eligible");
    this.screenerMessage.set("Excellent! You meet the primary health criteria. Check active SOS emergencies or log your donation today!");
  }
}