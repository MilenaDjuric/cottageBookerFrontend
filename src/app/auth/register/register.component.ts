import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { UserService } from '../../services/user.service';
import { MediaService } from '../../services/media.service';


@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  korisnickoIme = '';
  lozinka = '';
  lozinkaPonovo = '';
  ime = '';
  prezime = '';
  pol: 'M' | 'Z' = 'M';
  adresa = '';
  kontaktTelefon = '';
  email = '';
  brojKartice = '';
  tipKorisnika = 'turista';
  profilSlikaBase64: string | null = null;
  selectedFile: File | null = null;

  serverMsg = '';
  statusCode = 0; // 0=greska, 1=info, 2=uspeh

  private PASS_PATTERN = new RegExp(
    '^(?=^[A-Za-z][A-Za-z\\d\\W]{5,9}$)(?=(?:.*[a-z]){3,})(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).*$'
  );

  private TELEFON_PATTERN = new RegExp('^[0]{1}[6]{1}[0-6]{1}[0-9]{7}$');
  private EMAIL_PATTERN = new RegExp('^[a-z][a-z0-9]*@[a-z]+\\.[a-z]+$');

  cardTypeLabel = 'UNKNOWN';

  constructor(
    private userService: UserService,
    private media: MediaService,
    private router: Router
  ) {}

  private detectCardType(n: string): 'DINA' | 'MASTERCARD' | 'VISA' | 'UNKNOWN' {
    const s = (n || '').replace(/\D/g, '');
    if (/^(300|301|302|303|36|38)\d{12}$/.test(s)) return 'DINA';
    if (/^(51|52|53|54|55)\d{14}$/.test(s)) return 'MASTERCARD';
    if (/^(4539|4556|4916|4532|4929|4485|4716)\d{12}$/.test(s)) return 'VISA';
    return 'UNKNOWN';
  }

  selectFile(event: any) {
    this.serverMsg = '';
    const file: File | undefined = event?.target?.files?.[0];
    if (!file) return;

    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      this.serverMsg = 'Dozvoljeni formati su JPG/PNG.';
      this.selectedFile = null;
      this.profilSlikaBase64 = null;
      return;
    }

    const url = window.URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (img.width < 100 || img.height < 100 || img.width > 300 || img.height > 300) {
        this.serverMsg = 'Dimenzije slike moraju biti između 100x100 i 300x300 px.';
        this.selectedFile = null;
        this.profilSlikaBase64 = null;
        window.URL.revokeObjectURL(url);
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev: any) => {
        this.profilSlikaBase64 = ev.target.result;
        this.selectedFile = file;
      };
      reader.readAsDataURL(file);
      window.URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      this.serverMsg = 'Neispravna slika.';
      this.selectedFile = null;
      this.profilSlikaBase64 = null;
      window.URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  onCardInput(ev: any) {
    const v = String(ev?.target?.value ?? '');
    this.cardTypeLabel = this.detectCardType(v);
  }

  register() {
    this.serverMsg = '';
    this.statusCode = 0;

    if (!this.korisnickoIme || !this.lozinka || !this.lozinkaPonovo || !this.ime || !this.prezime ||
      !this.adresa || !this.kontaktTelefon || !this.email) {
      this.serverMsg = 'Sva polja su obavezna (osim slike i kartice).';
      return;
    }

    if (this.lozinka !== this.lozinkaPonovo) {
      this.serverMsg = 'Lozinke se ne poklapaju.';
      return;
    }

    if (!this.PASS_PATTERN.test(this.lozinka)) {
      this.serverMsg = 'Lozinka nije u traženom formatu (pogledaj pravila).';
      return;
    }

    if (!this.EMAIL_PATTERN.test(this.email)) {
      this.serverMsg = 'Neispravan mejl.';
      return;
    }

    if (!this.TELEFON_PATTERN.test(this.kontaktTelefon)) {
      this.serverMsg = 'Telefon nije u odgovarajućem formatu (npr. 06xxxxxxxx).';
      return;
    }

    let brojKarticeNormalized: string | null = null;
    if (this.brojKartice && this.brojKartice.trim() !== '') {
      brojKarticeNormalized = this.brojKartice.replace(/\D/g, '');
      const type = this.detectCardType(brojKarticeNormalized);
      if (type === 'UNKNOWN') {
        this.serverMsg = 'Broj kartice nije validan prema pravilima (Diners/MasterCard/Visa).';
        return;
      }
    }

    if (this.selectedFile) {
      this.serverMsg = 'Učitavam sliku...';
      this.media.uploadProfile(this.selectedFile).subscribe({
        next: (res: any) => {
          const imagePath = (res && res.path) ? res.path : (typeof res === 'string' ? res : null);
          this.registerUser(imagePath, brojKarticeNormalized);
        },
        error: (err: HttpErrorResponse) => {
          this.serverMsg = 'Greška prilikom upload-a slike.';
          console.error(err);
        }
      });
    } else {
      this.registerUser(null, brojKarticeNormalized);
    }
  }

  private registerUser(imagePath: string | null, brojKarticeNormalized: string | null) {
    this.serverMsg = 'Registrujem korisnika...';

    const payload: any = {
      korisnickoIme: this.korisnickoIme,
      lozinka: this.lozinka,
      ime: this.ime,
      prezime: this.prezime,
      pol: this.pol,
      adresa: this.adresa,
      kontaktTelefon: this.kontaktTelefon,
      email: this.email,
      brojKartice: brojKarticeNormalized,
      tipKorisnika: this.tipKorisnika,
      profilSlika: imagePath // Include profile picture path in registration
    };

    this.userService.registrujSe(payload).subscribe({
      next: (res) => {
        this.statusCode = 2;
        this.serverMsg = 'Uspešna registracija. Sačekajte odobrenje administratora.';
        setTimeout(() => this.router.navigate(['/login']), 1600);
      },
      error: (err: HttpErrorResponse) => {
        console.error(err);
        this.statusCode = 0;
        this.serverMsg = err.error?.message || err.error || err.message || 'Greška pri registraciji.';
      }
    });
  }

}
