import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-adminlogin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent implements OnInit {

  username: string = '';
  password: string = '';
  message: string = 'nista';
  greska: string = '';

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.message = 'nista';
  }

  login() {
    if (!this.username || !this.password) {
      this.message = 'Unesite korisničko ime i lozinku.';
      return;
    }

    this.userService.prijava(this.username, this.password).subscribe({
      next: (kor: any) => {
        if (kor) {
          localStorage.setItem('ulogovan', JSON.stringify(kor));

          const tip = kor?.tip || kor?.tipKorisnika || kor?.role || '';

          if (String(tip).toLowerCase().includes('admin') || String(tip).toLowerCase().includes('administrator')) {
            sessionStorage.setItem('admin', this.username);
            this.router.navigate(['/admin']);
          } else {
            this.message = 'Niste administrator.';
            return;
          }
        } else {
          this.greska = 'Pogrešno korisničko ime ili lozinka.';
        }
      },
      error: (err: HttpErrorResponse | any) => {
        console.error(err);
        this.greska = err?.error?.message || err?.error || 'Greška pri prijavi.';
      }
    });
  }
}
