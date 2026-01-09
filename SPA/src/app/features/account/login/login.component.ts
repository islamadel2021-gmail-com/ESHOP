import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import { MatFormField } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { AccountService } from '../../../core/services/account.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CryptoService } from '../../../shared/helpers/crypto';
import { environment } from '../../../../environments/environment';
import {
  GoogleSigninButtonModule,
  SocialAuthService,
} from '@abacritt/angularx-social-login';
import { GoogleUser } from '../../../shared/models/googleUser';
import { SnackbarService } from '../../../core/services/snackbar.service';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    MatCard,
    MatFormField,
    MatInput,
    MatButton,
    GoogleSigninButtonModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private accountService = inject(AccountService);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private socialAuthService = inject(SocialAuthService);
  private snackbarService = inject(SnackbarService);
  returnUrl = '/catalog';

  constructor() {
    const url = this.activatedRoute.snapshot.queryParamMap.get('returnUrl');
    if (url) this.returnUrl = url;
    if (this.socialAuthService.authState)
      this.socialAuthService.authState.subscribe((user) => {
        const googleUser = user as GoogleUser;
        this.accountService.googleLogin(googleUser).subscribe({
          next: () => {
            this.accountService.getUserInfo();
            const secret = CryptoService.encryptData(environment.secretKey);
            localStorage.setItem('e-d', secret);
            this.router.navigateByUrl(this.returnUrl);
          },
          error: (error) => this.snackbarService.error('Login failed'),
        });
      });
  }

  loginForm = this.fb.group({
    email: '',
    password: '',
  });

  onSubmit() {
    this.accountService.login(this.loginForm.value).subscribe({
      next: () => {
        this.accountService.getUserInfo();
        const secret = CryptoService.encryptData(environment.secretKey);
        localStorage.setItem('e-d', secret);
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (error) => console.log(error),
    });
  }
}
