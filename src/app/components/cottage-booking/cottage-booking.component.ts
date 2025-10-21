import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { UserService } from '../../services/user.service';
import { CottageService } from '../../services/cottage.service';

@Component({
  selector: 'app-cottage-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cottage-booking.component.html',
  styleUrl: './cottage-booking.component.css'
})
export class CottageBookingComponent implements OnInit {
  @Input() cottage: any = null;
  @Input() cottageId: number | null = null;
  @Output() reservationCreated = new EventEmitter<void>();

  currentStep: number = 1;
  totalSteps: number = 2;

  startDate: string = '';
  endDate: string = '';
  startTime: string = '14:00'; // Default 2 PM
  endTime: string = '10:00';  // Default 10 AM
  adults: number = 1;
  children: number = 0;

  cardNumber: string = '';
  additionalRequirements: string = '';
  calculatedPrice: number = 0;
  numberOfNights: number = 0;

  user: any = null;
  loading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  pricing: any[] = [];

  constructor(
    private userService: UserService,
    private cottageService: CottageService
  ) {}

  ngOnInit(): void {
    this.loadUserInfo();
    this.loadPricing();
    this.setMinDate();
  }

  setMinDate(): void {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.startDate = tomorrow.toISOString().split('T')[0];
  }

  loadUserInfo(): void {
    const username = sessionStorage.getItem('user');
    if (username) {
      this.userService.dohvatiKorisnika(username).subscribe({
        next: (user: any) => {
          this.user = user;
          this.cardNumber = user.brojKartice || '';
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error loading user info:', err);
        }
      });
    }
  }

  loadPricing(): void {
    if (!this.cottageId) return;
    
    this.cottageService.getCottagePricing(this.cottageId).subscribe({
      next: (pricing: any[]) => {
        this.pricing = pricing.map(p => ({
          period: p.tipPerioda,
          pricePerNight: p.cenaPoNocenju,
          months: p.tipPerioda === 'letnji' ? [5, 6, 7, 8, 9] : [10, 11, 12, 1, 2, 3, 4]
        }));
        console.log('Loaded pricing for booking:', this.pricing);
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading pricing:', err);
        this.pricing = [];
      }
    });
  }

  nextStep(): void {
    if (this.currentStep === 1) {
      if (this.validateStep1()) {
        this.calculatePrice();
        this.currentStep = 2;
      }
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  validateStep1(): boolean {
    this.errorMessage = '';

    if (!this.startDate || !this.endDate) {
      this.errorMessage = 'Molimo unesite datum početka i kraja boravka.';
      return false;
    }

    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      this.errorMessage = 'Datum početka ne može biti u prošlosti.';
      return false;
    }

    if (end <= start) {
      this.errorMessage = 'Datum kraja mora biti posle datuma početka.';
      return false;
    }

    if (this.startTime) {
      const [hours, minutes] = this.startTime.split(':').map(Number);
      const startTimeMinutes = hours * 60 + minutes;
      const checkInTimeMinutes = 14 * 60; // 2 PM = 14:00

      if (startTimeMinutes < checkInTimeMinutes) {
        this.errorMessage = 'Ulazak u vikendicu je moguć od 14:00h.';
        return false;
      }
    }

    if (this.endTime) {
      const [hours, minutes] = this.endTime.split(':').map(Number);
      const endTimeMinutes = hours * 60 + minutes;
      const checkOutTimeMinutes = 10 * 60; // 10 AM = 10:00

      if (endTimeMinutes > checkOutTimeMinutes) {
        this.errorMessage = 'Izlazak iz vikendice je moguć do 10:00h.';
        return false;
      }
    }

    if (this.adults < 1) {
      this.errorMessage = 'Broj odraslih mora biti najmanje 1.';
      return false;
    }

    if (this.children < 0) {
      this.errorMessage = 'Broj dece ne može biti negativan.';
      return false;
    }

    if (this.adults + this.children > 8) {
      this.errorMessage = 'Maksimalno 8 osoba može boraviti u vikendici.';
      return false;
    }

    return true;
  }

  calculatePrice(): void {
    if (!this.startDate || !this.endDate) return;

    const start = new Date(this.startDate);
    const end = new Date(this.endDate);

    const timeDiff = end.getTime() - start.getTime();
    this.numberOfNights = Math.floor(timeDiff / (1000 * 60 * 60 * 24));

    if (this.numberOfNights < 1) {
      this.numberOfNights = 1;
    }

    const month = start.getMonth() + 1; // getMonth() returns 0-11
    const season = this.pricing.find(p => p.months.includes(month));
    const pricePerNight = season ? season.pricePerNight : (this.pricing.length > 0 ? this.pricing[0].pricePerNight : 0);

    this.calculatedPrice = this.numberOfNights * pricePerNight;

    console.log('Price calculation:', {
      startDate: this.startDate,
      endDate: this.endDate,
      start: start,
      end: end,
      timeDiff: timeDiff,
      numberOfNights: this.numberOfNights,
      month: month,
      season: season,
      pricePerNight: pricePerNight,
      calculatedPrice: this.calculatedPrice
    });
  }

  validateStep2(): boolean {
    this.errorMessage = '';

    if (!this.cardNumber || this.cardNumber.length < 15) {
      this.errorMessage = 'Broj kartice mora imati najmanje 15 cifara.';
      return false;
    }

    if (this.additionalRequirements && this.additionalRequirements.length > 500) {
      this.errorMessage = 'Dodatni zahtevi ne mogu biti duži od 500 karaktera.';
      return false;
    }

    return true;
  }

  submitBooking(): void {
    if (!this.validateStep2()) return;

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const bookingData = {
      cottageId: this.cottageId,
      startDate: this.startDate,
      endDate: this.endDate,
      startTime: this.startTime,
      endTime: this.endTime,
      adults: this.adults,
      children: this.children,
      cardNumber: this.cardNumber,
      additionalRequirements: this.additionalRequirements,
      totalPrice: this.calculatedPrice,
      numberOfNights: this.numberOfNights,
      username: sessionStorage.getItem('user') // Add username for backend
    };

    console.log('Checking availability for:', {
      cottageId: this.cottageId,
      startDate: this.startDate,
      endDate: this.endDate
    });

    this.cottageService.checkAvailability(this.cottageId!, this.startDate, this.endDate).subscribe({
      next: (availability: any) => {
        if (!availability.available) {
          this.errorMessage = availability.message || 'Vikendica nije dostupna za izabrane datume.';
          this.loading = false;
          return;
        }

        this.cottageService.createReservation(bookingData).subscribe({
          next: (response: any) => {
            this.loading = false;
            this.successMessage = response.message || 'Rezervacija je uspešno poslata! Čeka se odobrenje vlasnika vikendice. Možete je videti u sekciji "Rezervacije".';
            this.resetForm();
            this.reservationCreated.emit();
          },
          error: (err: HttpErrorResponse) => {
            this.loading = false;
            this.errorMessage = err.error?.message || 'Greška pri slanju rezervacije.';
          }
        });
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        console.error('Availability check error:', err);
        this.errorMessage = `Greška pri proveri dostupnosti: ${err.error?.message || err.message || 'Nepoznata greška'}`;
      }
    });
  }

  resetForm(): void {
    this.currentStep = 1;
    this.startDate = '';
    this.endDate = '';
    this.startTime = '14:00';
    this.endTime = '10:00';
    this.adults = 1;
    this.children = 0;
    this.cardNumber = this.user?.brojKartice || '';
    this.additionalRequirements = '';
    this.calculatedPrice = 0;
    this.numberOfNights = 0;
    this.errorMessage = '';
    this.setMinDate();
  }

  getStepTitle(): string {
    switch (this.currentStep) {
      case 1: return 'Korak 1: Datum i broj gostiju';
      case 2: return 'Korak 2: Plaćanje i dodatni zahtevi';
      default: return '';
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('sr-RS');
  }

  getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  onDateChange(): void {
    if (this.startDate && this.endDate) {
      this.calculatePrice();
    }
  }

  getMinEndDate(): string {
    return this.startDate || this.getTodayDate();
  }
}
