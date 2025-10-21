import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import {User} from "../../models/user.model"

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  username: string = '';
  password: string = '';
  tip: string = 'turista';

  message: string = 'nista';
  greska: string = '';

  constructor(private userService: UserService, private router: Router) {}

  ngOnInit(): void {
    this.message = 'nista';
  }

  login() {
    if (!this.username || !this.password || !this.tip) {
      this.message = 'Unesite sva polja';
      return;
    }

    this.userService.prijava(this.username, this.password).subscribe({
      next: (kor: User | null) => {
        if (kor) {
          sessionStorage.clear();
          const role = (kor as any).tip || (kor as any).tipKorisnika || '';
          
          const selectedType = this.tip.toLowerCase();
          const actualType = role.toLowerCase();
          
          console.log('Selected type:', selectedType);
          console.log('Actual user type:', actualType);
          
          if (!actualType.includes(selectedType)) {
            this.greska = `Pogrešan tip korisnika. Ovaj korisnik je ${actualType}, a vi ste odabrali ${selectedType}.`;
            return;
          }

          if (role.includes('turista') || role.includes('citalac')) {
            sessionStorage.setItem('user', kor.korisnickoIme || (kor as any).username || '');
            this.router.navigate(['/turista']);
          } else if (role.includes('vlasnik')) {
            sessionStorage.setItem('user', kor.korisnickoIme || (kor as any).username || '');
            this.router.navigate(['/vlasnik']);
          } else if (role.includes('administrator')) {
            sessionStorage.setItem('user', kor.korisnickoIme || (kor as any).username || '');
            this.router.navigate(['/admin']);
          } else {
            sessionStorage.setItem('user', kor.korisnickoIme || (kor as any).username || '');
            this.router.navigate(['/turista']);
          }
        } else {
          this.greska = 'Pogrešno korisničko ime ili lozinka.';
        }
      },
      error: (err) => {
        console.error(err);
        this.greska = err?.error || 'Greška pri prijavi.';
      }
    });
  }
}
