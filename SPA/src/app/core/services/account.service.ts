import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Address, User } from '../../shared/models/user';
import { tap } from 'rxjs';
import { SignalrService } from './signalr.service';
import { GoogleUser } from '../../shared/models/googleUser';

@Injectable({
  providedIn: 'root',
})
export class AccountService {
  private baseUrl = environment.apiUrl;
  private http = inject(HttpClient);
  private signalrService = inject(SignalrService);
  currentUser = signal<User | null>(null);
  isAdmin = computed(() => {
    const roles = this.currentUser()?.roles;
    return Array.isArray(roles) ? roles.includes('Admin') : roles === 'Admin';
  });

  register(values: any) {
    return this.http.post(this.baseUrl + 'account/register', values);
  }

  login(values: any) {
    let params = new HttpParams();
    params = params.append('useCookies', 'true');
    return this.http.post<User>(this.baseUrl + 'login', values, {
      params,
    });
  }

  getUserInfo() {
    return this.http.get<User>(this.baseUrl + 'account/user-info').subscribe({
      next: (user) => {
        this.currentUser.set(user);
        this.signalrService.createHubConnection();
      },
    });
  }

  logout() {
    return this.http.get(this.baseUrl + 'account/logout').pipe(
      tap(() => {
        this.signalrService.stopHubConnection();
        window.location.reload();
      })
    );
  }

  updateAddress(address: Address) {
    return this.http.post(this.baseUrl + 'account/address', address).pipe(
      tap(() => {
        this.currentUser.update((user) => user && { ...user, address });
      })
    );
  }

  googleLogin(user: GoogleUser) {
    return this.http.post(this.baseUrl + 'account/google-login', user);
  }
}
