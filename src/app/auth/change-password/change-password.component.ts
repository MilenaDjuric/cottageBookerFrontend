import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css'] // optional
})
export class ChangePasswordComponent implements OnInit {
  korisnik: any = { ime: '', prezime: '', slikaUrl: '' };

  stara: string = '';
  password1: string = '';
  password2: string = '';

  message: string = 'nista';

  pswPattern = new RegExp(
    '^(?=^[A-Za-z][A-Za-z\\d\\W]{5,9}$)(?=(?:.*[a-z]){3,})(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).*$'
  );

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const s = sessionStorage.getItem('user');
    if (s) {
      try {
        const parsed = JSON.parse(s);
        this.korisnik.ime = parsed?.ime || parsed?.firstName || parsed?.name || '';
        this.korisnik.prezime = parsed?.prezime || parsed?.lastName || '';
        this.korisnik.slikaUrl = parsed?.profilSlika || parsed?.slikaUrl || '/assets/default-profile.png';
      } catch {
        this.korisnik.ime = String(s).slice(0, 15);
      }
    }
  }

  change() {
    if (!this.password1 || !this.password2 || !this.stara) {
      this.message = 'Sva polja su obavezna.';
      return;
    }
    if (this.password1 !== this.password2) {
      this.message = 'Lozinke se ne slažu.';
      return;
    }
    if (!this.pswPattern.test(this.password1)) {
      this.message = 'Nova lozinka nije u odgovarajućem formatu.';
      return;
    }

    const korisnickoIme = (sessionStorage.getItem('user')) ? (() => {
      try { const p = JSON.parse(sessionStorage.getItem('user')!); return p?.korisnickoIme || p?.username || ''; }
      catch { return sessionStorage.getItem('user') || ''; }
    })() : '';

    const payload = {
      korisnickoIme: korisnickoIme,
      staraLozinka: this.stara,
      novaLozinka: this.password1
    };

    this.userService.promeniLoz(payload).subscribe({
      next: () => {
        this.message = 'Lozinka uspešno promenjena. Bićete prebačeni na prijavu.';
        setTimeout(() => {
          sessionStorage.clear();
          this.router.navigate(['/login']);
        }, 1200);
      },
      error: (err: HttpErrorResponse) => {
        this.message = err.error?.message || err.error || 'Greška pri promeni lozinke.';
      }
    });
  }

  logout() {
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }
}
