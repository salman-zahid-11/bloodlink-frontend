import { Component, OnInit, signal, effect, inject } from "@angular/core";
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from "@angular/router";
import { CommonModule } from "@angular/common";
import { AuthService } from "./services/auth.service";
import { SocketService } from "./services/socket.service";
import { NotificationService, DbNotification } from "./services/notification.service";
import { SosButtonComponent } from "./components/sos-button";
import { filter } from "rxjs/operators";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, SosButtonComponent],
  templateUrl: "./app.html",
  styleUrl: "./app.css"
})
export class App implements OnInit {
  public authService = inject(AuthService);
  public socketService = inject(SocketService);
  public notificationService = inject(NotificationService);
  private router = inject(Router);

  public isDark = signal(false);
  public isNotificationOpen = signal(false);
  public isProfileDropdownOpen = signal(false);

  constructor() {
    // Sync dark mode style on component initialization
    const theme = localStorage.getItem("theme");
    const isDarkSystem = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (theme === "dark" || (!theme && isDarkSystem)) {
      this.isDark.set(true);
      document.documentElement.classList.add("dark");
    } else {
      this.isDark.set(false);
      document.documentElement.classList.remove("dark");
    }

    // Effect to register user to websocket room once they log in
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.socketService.registerUser(user.id);
        this.notificationService.loadNotifications();
      }
    });
  }

  ngOnInit() {
    // Real-time socket notification handler
    this.socketService.onEvent<any>("notification").subscribe((data) => {
      // Append to local DB notifications
      const newNotif: DbNotification = {
        _id: data.requestId || Math.random().toString(),
        userId: this.authService.currentUser()?.id || "",
        title: data.title,
        message: data.message,
        type: data.type || "SOS",
        read: false,
        createdAt: new Date().toISOString()
      };
      
      this.notificationService.dbNotifications.update(current => [newNotif, ...current]);
      this.notificationService.unreadCount.update(c => c + 1);

      // Trigger beautiful screen toast alerts
      if (data.type === "SOS") {
        this.notificationService.showEmergency(data.title, data.message);
      } else {
        this.notificationService.showSuccess(data.title, data.message);
      }
    });

    // Listen to admin announcements
    this.socketService.onEvent<any>("announcement").subscribe((data) => {
      this.notificationService.showInfo(data.title, data.message);
      this.notificationService.loadNotifications();
    });

    // Close dropdowns on route changes
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.isNotificationOpen.set(false);
      this.isProfileDropdownOpen.set(false);
    });
  }

  public toggleDarkMode() {
    const next = !this.isDark();
    this.isDark.set(next);
    localStorage.setItem("theme", next ? "dark" : "light");
    if (next) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }

  public toggleNotifications() {
    this.isNotificationOpen.update(v => !v);
    this.isProfileDropdownOpen.set(false);
  }

  public toggleProfile() {
    this.isProfileDropdownOpen.update(v => !v);
    this.isNotificationOpen.set(false);
  }

  public async markRead(notif: DbNotification) {
    if (!notif.read) {
      await this.notificationService.markAsRead(notif._id);
    }
  }

  public logout() {
    this.authService.logout();
    this.isProfileDropdownOpen.set(false);
  }
}