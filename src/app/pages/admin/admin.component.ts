import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { UserService } from '../../services/user.service';
import { CottageService } from '../../services/cottage.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {

  activeTab: string = 'users';
  message: string = '';
  errorMessage: string = '';

  users: any[] = [];
  pendingUsers: any[] = [];
  selectedUser: any = null;
  showUserForm: boolean = false;
  isEditingUser: boolean = false;

  cottages: any[] = [];

  userForm = {
    id: null,
    korisnickoIme: '',
    lozinka: '',
    ime: '',
    prezime: '',
    email: '',
    kontaktTelefon: '',
    adresa: '',
    brojKartice: '',
    pol: 'M',
    tipKorisnika: 'turista',
    status: 'aktivan'
  };

  constructor(
    private userService: UserService,
    private cottageService: CottageService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadCottages();
    this.loadPendingUsers();
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
    this.message = '';
    this.errorMessage = '';
  }

  loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (users: any[]) => {
        this.users = users;
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = 'Greška pri učitavanju korisnika.';
        console.error(err);
      }
    });
  }

  loadPendingUsers(): void {
    this.userService.getPendingUsers().subscribe({
      next: (users: any[]) => {
        this.pendingUsers = users;
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = 'Greška pri učitavanju zahteva za registraciju.';
        console.error(err);
      }
    });
  }

  showAddUser(): void {
    this.resetUserForm();
    this.isEditingUser = false;
    this.showUserForm = true;
  }

  showEditUser(user: any): void {
    this.userForm = {
      id: user.id || null,
      korisnickoIme: user.korisnickoIme || '',
      lozinka: '',
      ime: user.ime || '',
      prezime: user.prezime || '',
      email: user.email || '',
      kontaktTelefon: user.kontaktTelefon || '',
      adresa: user.adresa || '',
      brojKartice: user.brojKartice || '',
      pol: user.pol || 'M',
      tipKorisnika: user.tipKorisnika || 'turista',
      status: user.status || 'aktivan'
    };
    this.isEditingUser = true;
    this.showUserForm = true;
  }

      saveUser(): void {
        if (!this.validateUserForm()) {
          return;
        }

        console.log('Saving user with data:', this.userForm);

        if (this.isEditingUser) {
          this.userService.updateUser(this.userForm).subscribe({
            next: () => {
              this.message = 'Korisnik je uspešno ažuriran.';
              this.loadUsers();
              this.hideUserForm();
            },
            error: (err: HttpErrorResponse) => {
              console.error('Error updating user:', err);
              this.errorMessage = err.error?.message || err.error?.error || 'Greška pri ažuriranju korisnika.';
            }
          });
        } else {
          this.userService.createUser(this.userForm).subscribe({
            next: () => {
              this.message = 'Korisnik je uspešno kreiran.';
              this.loadUsers();
              this.hideUserForm();
            },
            error: (err: HttpErrorResponse) => {
              console.error('Error creating user:', err);
              this.errorMessage = err.error?.message || err.error?.error || 'Greška pri kreiranju korisnika.';
            }
          });
        }
      }

  deleteUser(user: any): void {
    if (confirm(`Da li ste sigurni da želite da obrišete korisnika "${user.korisnickoIme}"?`)) {
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          this.message = 'Korisnik je uspešno obrisan.';
          this.loadUsers();
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage = err.error?.message || 'Greška pri brisanju korisnika.';
        }
      });
    }
  }

  toggleUserStatus(user: any): void {
    const newStatus = user.status === 'aktivan' ? 'neaktivan' : 'aktivan';
    const action = newStatus === 'aktivan' ? 'aktivirati' : 'deaktivirati';

    if (confirm(`Da li ste sigurni da želite da ${action} korisnika "${user.korisnickoIme}"?`)) {
      this.userService.updateUserStatus(user.id, newStatus).subscribe({
        next: () => {
          this.message = `Korisnik je uspešno ${action === 'aktivirati' ? 'aktivan' : 'deaktivan'}.`;
          this.loadUsers();
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage = err.error?.message || `Greška pri ${action} korisnika.`;
        }
      });
    }
  }

  approveUser(user: any): void {
    if (confirm(`Da li ste sigurni da želite da odobrite registraciju korisnika "${user.korisnickoIme}"?`)) {
      this.userService.approveUser(user.id).subscribe({
        next: () => {
          this.message = 'Registracija je uspešno odobrena.';
          this.loadPendingUsers();
          this.loadUsers();
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage = err.error?.message || 'Greška pri odobravanju registracije.';
        }
      });
    }
  }

  rejectUser(user: any): void {
    if (confirm(`Da li ste sigurni da želite da odbijete registraciju korisnika "${user.korisnickoIme}"?`)) {
      this.userService.rejectUser(user.id).subscribe({
        next: () => {
          this.message = 'Registracija je uspešno odbijena.';
          this.loadPendingUsers();
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage = err.error?.message || 'Greška pri odbijanju registracije.';
        }
      });
    }
  }

  hideUserForm(): void {
    this.showUserForm = false;
    this.resetUserForm();
  }

  resetUserForm(): void {
    this.userForm = {
      id: null,
      korisnickoIme: '',
      lozinka: '',
      ime: '',
      prezime: '',
      email: '',
      kontaktTelefon: '',
      adresa: '',
      brojKartice: '',
      pol: 'M',
      tipKorisnika: 'turista',
      status: 'aktivan'
    };
  }

  validateUserForm(): boolean {
    if (!this.userForm.korisnickoIme || !this.userForm.korisnickoIme.trim()) {
      this.errorMessage = 'Korisničko ime je obavezno.';
      return false;
    }
    if (!this.userForm.ime || !this.userForm.ime.trim()) {
      this.errorMessage = 'Ime je obavezno.';
      return false;
    }
    if (!this.userForm.prezime || !this.userForm.prezime.trim()) {
      this.errorMessage = 'Prezime je obavezno.';
      return false;
    }
    if (!this.userForm.email || !this.userForm.email.trim()) {
      this.errorMessage = 'Email je obavezan.';
      return false;
    }
    if (!this.isEditingUser && (!this.userForm.lozinka || !this.userForm.lozinka.trim())) {
      this.errorMessage = 'Lozinka je obavezna za nove korisnike.';
      return false;
    }
    return true;
  }

  loadCottages(): void {
    this.cottageService.getAllCottages().subscribe({
      next: (cottages: any[]) => {
        this.cottages = cottages;
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = 'Greška pri učitavanju vikendica.';
        console.error(err);
      }
    });
  }

  getCottageRowClass(cottage: any): string {
    if (cottage.prosecnaOcena < 2) {
      return 'table-danger';
    }
    return '';
  }

  logout(): void {
    sessionStorage.removeItem('admin');
    this.router.navigate(['/login/administrator']);
  }
}
