import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { UserService } from '../../services/user.service';
import { MediaService } from '../../services/media.service';
import { CottageService } from '../../services/cottage.service';
import { ReservationService } from '../../services/reservation.service';
import { StarRatingComponent } from '../../components/star-rating/star-rating.component';
import { RatingFormComponent } from '../../components/rating-form/rating-form.component';

@Component({
  selector: 'app-turista',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StarRatingComponent, RatingFormComponent],
  templateUrl: './turista.component.html',
  styleUrl: './turista.component.css'
})
export class TuristaComponent implements OnInit {
  activeTab: 'profile' | 'vikendice' | 'rezervacije' = 'profile';
  
  korisnik: any = {
    korisnickoIme: '', ime: '', prezime: '', adresa: '', kontaktTelefon: '', email: '', brojKartice: '', profilSlika: ''
  };
  editing = false;
  message = '';
  loading = false;
  selectedFile: File | null = null;

  cottages: any[] = [];
  searchNaziv: string = '';
  searchMesto: string = '';
  sortBy: string = 'naziv';
  sortDirection: string = 'asc';
  cottagesLoading = false;

  currentReservations: any[] = [];
  archivedReservations: any[] = [];
  reservationsLoading = false;
  showRatingForm = false;
  selectedReservation: any = null;

  constructor(
    private userService: UserService, 
    private media: MediaService,
    private cottageService: CottageService,
    private reservationService: ReservationService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    const s = sessionStorage.getItem('user');
    const username = s ? s : '';
    if (!username) return;
    this.userService.dohvatiKorisnika(username).subscribe({
      next: (u: any) => {
        this.korisnik = u || this.korisnik;
        if (this.korisnik && this.korisnik.profilSlika) {
          this.korisnik.profilSlika = this.toAbsolute(this.korisnik.profilSlika);
        }
      },
      error: () => { this.message = 'Greška pri učitavanju profila.'; }
    });
  }

  loadCottages(): void {
    this.cottagesLoading = true;
    const searchDto = {
      naziv: this.searchNaziv || null,
      mesto: this.searchMesto || null,
      sortBy: this.sortBy,
      sortDirection: this.sortDirection
    };

    this.cottageService.searchCottages(searchDto).subscribe({
      next: (cottages: any[]) => {
        this.cottages = cottages;
        this.cottagesLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading cottages:', err);
        this.cottagesLoading = false;
      }
    });
  }

  setActiveTab(tab: 'profile' | 'vikendice' | 'rezervacije'): void {
    this.activeTab = tab;
    if (tab === 'vikendice') {
      this.loadCottages();
    } else if (tab === 'rezervacije') {
      this.loadReservations();
    }
  }

  onCottageSearch(): void {
    this.loadCottages();
  }

  onCottageSort(field: string): void {
    if (this.sortBy === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortDirection = 'asc';
    }
    this.loadCottages();
  }

  clearCottageSearch(): void {
    this.searchNaziv = '';
    this.searchMesto = '';
    this.sortBy = 'naziv';
    this.sortDirection = 'asc';
    this.loadCottages();
  }

  getSortIcon(field: string): string {
    if (this.sortBy !== field) return '↕️';
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  viewCottageDetails(cottageId: number): void {
    this.router.navigate(['/cottage-detail', cottageId]);
  }

  logout(): void {
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }

  goToChangePassword(): void {
    this.router.navigate(['/change-password']);
  }

  toggleEdit() {
    this.editing = !this.editing;
    this.message = '';
    if (!this.editing) {
      this.selectedFile = null;
    }
  }

  onFileSelected(event: any) {
    const file: File | undefined = event?.target?.files?.[0];
    if (!file) { this.selectedFile = null; return; }
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      this.message = 'Dozvoljeni formati: JPG/PNG';
      return;
    }
    this.selectedFile = file;
  }

  save() {
    this.loading = true;
    this.message = '';
    const username = this.korisnik.korisnickoIme || sessionStorage.getItem('user') || '';
    if (!username) {
      this.message = 'Korisnik nije prijavljen.';
      this.loading = false;
      return;
    }

    const refreshUser = () => {
      this.userService.dohvatiKorisnika(username).subscribe({
        next: (u: any) => { this.korisnik = u || this.korisnik; },
        error: () => {}
      });
    };

    const finishUpdateInfo = () => {
      const payload = {
        username: username,
        ime: this.korisnik.ime,
        prezime: this.korisnik.prezime,
        telefon: this.korisnik.kontaktTelefon,
        adresa: this.korisnik.adresa,
        email: this.korisnik.email,
        brojKartice: this.korisnik.brojKartice
      };

      this.userService.updateInfo(payload).subscribe({
        next: () => { 
          this.message = 'Podaci su sačuvani.'; 
          this.editing = false; 
          this.loading = false; 
          refreshUser(); 
        },
        error: (err: HttpErrorResponse) => { 
          this.message = err.error || 'Greška pri čuvanju podataka.'; 
          this.loading = false; 
        }
      });
    };

    if (this.selectedFile) {
      this.media.uploadProfile(this.selectedFile).subscribe({
        next: (res: any) => {
          const path = res?.path;
          if (path) {
            this.userService.updateImagePath(username, path).subscribe({
              next: () => { 
                this.korisnik.profilSlika = this.toAbsolute(path); 
                finishUpdateInfo(); 
              },
              error: () => { 
                this.message = 'Greška pri čuvanju slike.'; 
                this.loading = false; 
              }
            });
          } else { 
            finishUpdateInfo(); 
          }
        },
        error: () => { 
          this.message = 'Greška pri upload-u slike.'; 
          this.loading = false; 
        }
      });
    } else {
      finishUpdateInfo();
    }
  }

  toAbsolute(p: string): string {
    if (!p) return p;
    if (p.startsWith('http')) return p;
    return `http://localhost:8080${p}`;
  }

  loadReservations(): void {
    if (!this.korisnik.id) {
      return;
    }
    
    this.reservationsLoading = true;
    this.reservationService.getUserReservations(this.korisnik.id).subscribe({
      next: (reservations: any[]) => {
        const now = new Date();
        this.currentReservations = reservations.filter(r => {
          const endDate = new Date(r.datumKraja);
          return (r.status === 'prihvacena' || r.status === 'na_cekanju') && endDate >= now;
        });
        
        this.archivedReservations = reservations.filter(r => {
          const endDate = new Date(r.datumKraja);
          return (r.status === 'prihvacena' || r.status === 'na_cekanju') && endDate < now;
        }).sort((a, b) => new Date(b.datumKraja).getTime() - new Date(a.datumKraja).getTime());
        
        this.reservationsLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading reservations:', err);
        this.reservationsLoading = false;
      }
    });
  }

  canCancelReservation(reservation: any): boolean {
    if (reservation.status !== 'na_cekanju') {
      return false;
    }
    
    const startDate = new Date(reservation.datumPocetka);
    const now = new Date();
    const diffTime = startDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 1;
  }

  cancelReservation(reservation: any): void {
    if (confirm('Da li ste sigurni da želite da otkažete ovu rezervaciju?')) {
      this.reservationService.cancelReservation(reservation.id).subscribe({
        next: () => {
          this.loadReservations(); // Reload reservations
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error cancelling reservation:', err);
        }
      });
    }
  }

  showRatingFormForReservation(reservation: any): void {
    this.selectedReservation = reservation;
    this.showRatingForm = true;
  }

  hideRatingForm(): void {
    this.showRatingForm = false;
    this.selectedReservation = null;
  }

  onRatingSubmitted(ratingData: any): void {
    this.reservationService.addRatingAndComment(ratingData).subscribe({
      next: () => {
        this.hideRatingForm();
        this.loadReservations(); // Reload to show the new rating
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error submitting rating:', err);
      }
    });
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('sr-RS');
  }

  getStars(rating: number): string {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '★'.repeat(fullStars);
    if (hasHalfStar) stars += '☆';
    return stars;
  }
}
