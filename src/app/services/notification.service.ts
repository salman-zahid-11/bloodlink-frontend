import { Injectable, signal } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { firstValueFrom } from "rxjs";

export interface Toast {
  id: string;
  title: string;
  message: string;
  type: "success" | "error" | "info" | "emergency";
  duration?: number;
}

export interface DbNotification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: "SOS" | "Eligibility" | "Announcement" | "Milestone";
  read: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: "root"
})
export class NotificationService {
  private apiUrl = '/api/notifications';
  
  // List of active toasts on screen
  public toasts = signal<Toast[]>([]);
  // Database notifications list
  public dbNotifications = signal<DbNotification[]>([]);
  public unreadCount = signal<number>(0);

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem("token");
    return new HttpHeaders({
      "Authorization": `Bearer ${token}`
    });
  }

  // Toast System
  public show(toast: Omit<Toast, "id">) {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: Toast = { ...toast, id };
    
    this.toasts.update(current => [...current, newToast]);

    const duration = toast.duration || 5000;
    setTimeout(() => {
      this.removeToast(id);
    }, duration);
  }

  public showSuccess(title: string, message: string) {
    this.show({ title, message, type: "success" });
  }

  public showError(title: string, message: string) {
    this.show({ title, message, type: "error" });
  }

  public showInfo(title: string, message: string) {
    this.show({ title, message, type: "info" });
  }

  public showEmergency(title: string, message: string) {
    this.show({ title, message, type: "emergency", duration: 8000 });
  }

  public removeToast(id: string) {
    this.toasts.update(current => current.filter(t => t.id !== id));
  }

  // DB Notifications
  public async loadNotifications() {
    try {
      const list = await firstValueFrom(
        this.http.get<DbNotification[]>(this.apiUrl, { headers: this.getHeaders() })
      );
      if (list) {
        this.dbNotifications.set(list);
        this.unreadCount.set(list.filter(n => !n.read).length);
      }
    } catch (err) {
      console.error("Failed to load notifications:", err);
    }
  }

  public async markAsRead(id: string) {
    try {
      await firstValueFrom(
        this.http.put<DbNotification>(`${this.apiUrl}/read/${id}`, {}, { headers: this.getHeaders() })
      );
      this.dbNotifications.update(current => 
        current.map(n => n._id === id ? { ...n, read: true } : n)
      );
      this.unreadCount.update(count => Math.max(0, count - 1));
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  }
}
