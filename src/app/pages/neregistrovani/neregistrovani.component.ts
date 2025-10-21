import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { CottageService } from '../../services/cottage.service';

@Component({
  selector: 'app-neregistrovani',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './neregistrovani.component.html',
  styleUrl: './neregistrovani.component.css'
})
export class NeregistrovaniComponent implements OnInit {
  
  statistics: any = {
    totalCottages: 0,
    totalOwners: 0,
    totalTourists: 0,
    reservationsLast24Hours: 0,
    reservationsLast7Days: 0,
    reservationsLast30Days: 0
  };

  cottages: any[] = [];
  searchNaziv: string = '';
  searchMesto: string = '';
  sortBy: string = 'naziv';
  sortDirection: string = 'asc';
  
  loading: boolean = false;
  errorMessage: string = '';

  constructor(private cottageService: CottageService, private router: Router) {}

  ngOnInit(): void {
    this.loadStatistics();
    this.loadCottages();
  }

  loadStatistics(): void {
    this.cottageService.getStatistics().subscribe({
      next: (stats: any) => {
        this.statistics = stats;
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading statistics:', err);
        this.errorMessage = 'Greška pri učitavanju statistika.';
      }
    });
  }

  loadCottages(): void {
    this.loading = true;
    const searchDto = {
      naziv: this.searchNaziv || null,
      mesto: this.searchMesto || null,
      sortBy: this.sortBy,
      sortDirection: this.sortDirection
    };

    this.cottageService.searchCottages(searchDto).subscribe({
      next: (cottages: any[]) => {
        this.cottages = cottages;
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading cottages:', err);
        this.errorMessage = 'Greška pri učitavanju vikendica.';
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    this.loadCottages();
  }

  onSort(field: string): void {
    if (this.sortBy === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortDirection = 'asc';
    }
    this.loadCottages();
  }

  clearSearch(): void {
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
}
