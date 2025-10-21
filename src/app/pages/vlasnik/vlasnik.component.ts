import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { UserService } from '../../services/user.service';
import { MediaService } from '../../services/media.service';
import { ReservationService } from '../../services/reservation.service';
import { CottageService } from '../../services/cottage.service';

@Component({
  selector: 'app-vlasnik',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './vlasnik.component.html',
  styleUrl: './vlasnik.component.css'
})
export class VlasnikComponent implements OnInit {
  activeTab: 'profile' | 'rezervacije' | 'vikendice' = 'profile';
  
  korisnik: any = {
    korisnickoIme: '', ime: '', prezime: '', adresa: '', kontaktTelefon: '', email: '', profilSlika: ''
  };
  editing = false;
  message = '';
  loading = false;
  selectedFile: File | null = null;

  reservations: any[] = [];
  reservationsLoading = false;
  rejectionComment = '';
  selectedReservation: any = null;

  cottages: any[] = [];
  cottagesLoading = false;
  showAddCottageForm = false;
  showEditCottageForm = false;
  selectedCottage: any = null;
  cottageImages: File[] = [];
  cottageImagePreviews: string[] = [];
  fileInputId: string = 'cottage-images-' + Math.random().toString(36).substr(2, 9);

  newCottage = {
    naziv: '',
    mesto: '',
    usluge: '',
    telefon: '',
    latitude: 0,
    longitude: 0
  };

  constructor(
    private userService: UserService, 
    private media: MediaService,
    private reservationService: ReservationService,
    private cottageService: CottageService,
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

  setActiveTab(tab: 'profile' | 'rezervacije' | 'vikendice'): void {
    this.activeTab = tab;
    if (tab === 'rezervacije') {
      this.loadReservations();
    } else if (tab === 'vikendice') {
      this.loadCottages();
    }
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

  getCottageImageUrl(imagePath: string): string {
    return this.toAbsolute(imagePath);
  }

  loadReservations(): void {
    if (!this.korisnik.id) {
      return;
    }
    
    this.reservationsLoading = true;
    this.reservationService.getOwnerReservations(this.korisnik.id).subscribe({
      next: (reservations: any[]) => {
        this.reservations = reservations
          .filter(r => r.status === 'na_cekanju')
          .sort((a, b) => new Date(b.datumRezervacije).getTime() - new Date(a.datumRezervacije).getTime());
        
        this.reservationsLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading reservations:', err);
        this.reservationsLoading = false;
      }
    });
  }

  acceptReservation(reservation: any): void {
    if (confirm('Da li ste sigurni da želite da prihvatite ovu rezervaciju?')) {
      this.reservationService.acceptReservation(reservation.id).subscribe({
        next: () => {
          this.loadReservations(); // Reload reservations
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error accepting reservation:', err);
        }
      });
    }
  }

  rejectReservation(reservation: any): void {
    if (!this.rejectionComment.trim()) {
      this.message = 'Komentar je obavezan prilikom odbijanja rezervacije.';
      return;
    }

    if (confirm('Da li ste sigurni da želite da odbijete ovu rezervaciju?')) {
      this.reservationService.rejectReservation(reservation.id, this.rejectionComment).subscribe({
        next: () => {
          this.rejectionComment = '';
          this.selectedReservation = null;
          this.loadReservations(); // Reload reservations
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error rejecting reservation:', err);
        }
      });
    }
  }

  showRejectionForm(reservation: any): void {
    this.selectedReservation = reservation;
    this.rejectionComment = '';
  }

  hideRejectionForm(): void {
    this.selectedReservation = null;
    this.rejectionComment = '';
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('sr-RS');
  }

  formatDateTime(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('sr-RS');
  }

  loadCottages(): void {
    if (!this.korisnik.id) {
      return;
    }
    
    this.cottagesLoading = true;
    this.cottageService.getOwnerCottages(this.korisnik.id).subscribe({
      next: (cottages: any[]) => {
        this.cottages = cottages;
        this.cottages.forEach(cottage => {
          this.cottageService.getCottageImages(cottage.id).subscribe({
            next: (images: any[]) => {
              cottage.images = images;
            },
            error: (err: HttpErrorResponse) => {
              console.error('Error loading cottage images:', err);
              cottage.images = [];
            }
          });
        });
        this.cottagesLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading cottages:', err);
        this.cottagesLoading = false;
      }
    });
  }

  showAddCottage(): void {
    this.showAddCottageForm = true;
    this.showEditCottageForm = false;
    this.resetCottageForm();
    this.resetFileInput();
  }

  showEditCottage(cottage: any): void {
    this.selectedCottage = cottage;
    this.showEditCottageForm = true;
    this.showAddCottageForm = false;
    this.newCottage = {
      naziv: cottage.naziv,
      mesto: cottage.mesto,
      usluge: cottage.usluge,
      telefon: cottage.telefon,
      latitude: cottage.latitude,
      longitude: cottage.longitude
    };
    
    this.cottageImages = [];
    this.cottageImagePreviews = [];
    this.resetFileInput();
    
    console.log('Editing cottage:', cottage);
  }

  hideCottageForms(): void {
    this.showAddCottageForm = false;
    this.showEditCottageForm = false;
    this.selectedCottage = null;
    this.cottageImages = [];
    this.resetCottageForm();
  }

  resetFileInput(): void {
    this.fileInputId = 'cottage-images-' + Math.random().toString(36).substr(2, 9);
    console.log('File input reset with new ID:', this.fileInputId);
  }

  resetCottageForm(): void {
    this.newCottage = {
      naziv: '',
      mesto: '',
      usluge: '',
      telefon: '',
      latitude: 0,
      longitude: 0
    };
    this.cottageImages = [];
    this.cottageImagePreviews = [];
  }

  onCottageImagesSelected(event: any): void {
    const files: FileList = event.target.files;
    this.cottageImages = Array.from(files);
    this.cottageImagePreviews = [];
    
    console.log('File input changed. Selected files:', this.cottageImages.length);
    console.log('Files:', this.cottageImages);
    
    this.cottageImages.forEach((file, index) => {
      console.log(`Processing file ${index}:`, file.name, file.type, file.size);
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.cottageImagePreviews.push(e.target.result);
        console.log(`Preview created for file ${index}`);
      };
      reader.readAsDataURL(file);
    });
    
    console.log('Selected cottage images:', this.cottageImages.length);
  }

  validateCottageForm(): boolean {
    if (!this.newCottage.naziv.trim()) {
      this.message = 'Naziv vikendice je obavezan.';
      return false;
    }
    if (!this.newCottage.mesto.trim()) {
      this.message = 'Mesto je obavezno.';
      return false;
    }
    if (!this.newCottage.usluge.trim()) {
      this.message = 'Usluge su obavezne.';
      return false;
    }
    if (!this.newCottage.telefon.trim()) {
      this.message = 'Telefon je obavezan.';
      return false;
    }
    if (this.newCottage.latitude === 0 || this.newCottage.longitude === 0) {
      this.message = 'Koordinate su obavezne.';
      return false;
    }
    return true;
  }

  saveCottage(): void {
    console.log('saveCottage called');
    console.log('Form validation result:', this.validateCottageForm());
    console.log('Selected images:', this.cottageImages.length);
    console.log('Cottage data:', this.newCottage);
    
    if (!this.validateCottageForm()) {
      console.log('Form validation failed');
      return;
    }

    this.loading = true;
    this.message = '';

    if (this.cottageImages.length > 0) {
      console.log('Starting image upload process...');
      this.uploadCottageImages().then(imagePaths => {
        console.log('Image upload completed. Paths:', imagePaths);
        this.createOrUpdateCottage(imagePaths);
      }).catch(error => {
        console.error('Image upload failed:', error);
        this.message = 'Greška pri upload-u slika: ' + error;
        this.loading = false;
      });
    } else {
      console.log('No images to upload, proceeding with cottage creation/update');
      this.createOrUpdateCottage([]);
    }
  }

  private async uploadCottageImages(): Promise<string[]> {
    const imagePaths: string[] = [];
    
    console.log('Starting to upload', this.cottageImages.length, 'images');
    
    for (const file of this.cottageImages) {
      try {
        console.log('Uploading image:', file.name);
        const response = await firstValueFrom(this.media.uploadCottageImage(file));
        console.log('Upload response:', response);
        if (response && response.path) {
          imagePaths.push(response.path);
          console.log('Image uploaded successfully:', response.path);
        }
      } catch (error) {
        console.error('Error uploading image:', error);
        throw new Error('Greška pri upload-u slike: ' + file.name);
      }
    }
    
    console.log('All images uploaded. Paths:', imagePaths);
    return imagePaths;
  }

  private createOrUpdateCottage(imagePaths: string[]): void {
    const cottageData = {
      ...this.newCottage,
      vlasnikId: this.korisnik.id,
      imagePaths: imagePaths
    };

    if (this.showEditCottageForm && this.selectedCottage) {
      this.cottageService.updateCottage(this.selectedCottage.id, cottageData).subscribe({
        next: () => {
          this.message = 'Vikendica je uspešno ažurirana.';
          this.loading = false;
          this.hideCottageForms();
          this.loadCottages();
        },
        error: (err: HttpErrorResponse) => {
          this.message = err.error?.message || 'Greška pri ažuriranju vikendice.';
          this.loading = false;
        }
      });
    } else {
      this.cottageService.createCottage(cottageData).subscribe({
        next: () => {
          this.message = 'Vikendica je uspešno dodana.';
          this.loading = false;
          this.hideCottageForms();
          this.loadCottages();
        },
        error: (err: HttpErrorResponse) => {
          this.message = err.error?.message || 'Greška pri dodavanju vikendice.';
          this.loading = false;
        }
      });
    }
  }

  deleteCottage(cottage: any): void {
    if (confirm(`Da li ste sigurni da želite da obrišete vikendicu "${cottage.naziv}"?`)) {
      this.cottageService.deleteCottage(cottage.id).subscribe({
        next: () => {
          this.message = 'Vikendica je uspešno obrisana.';
          this.loadCottages();
        },
        error: (err: HttpErrorResponse) => {
          this.message = err.error?.message || 'Greška pri brisanju vikendice.';
        }
      });
    }
  }
}
