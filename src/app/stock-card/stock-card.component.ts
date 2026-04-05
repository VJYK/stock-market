// stock-angular-app/src/app/components/stock-card/stock-card.component.ts
import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockData } from '../stock.service';

@Component({
  selector: 'app-stock-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-card.component.html',
  styleUrls: ['./stock-card.component.scss'],
})
export class StockCardComponent implements OnChanges {
  @Input() stock!: StockData;
  @Output() toggle = new EventEmitter<string>();

  flash = false;

  ngOnChanges(): void {
    if (this.stock?.active && this.stock?.trend !== 'flat') {
      this.flash = true;
      setTimeout(() => (this.flash = false), 600);
    }
  }

  onToggle(): void {
    this.toggle.emit(this.stock.symbol);
  }

  get cardClass(): string {
    if (!this.stock.active) return 'card--off';
    if (this.stock.trend === 'up') return 'card--up';
    if (this.stock.trend === 'down') return 'card--down';
    return 'card--flat';
  }

  get trendIcon(): string {
    if (!this.stock.active) return '—';
    if (this.stock.trend === 'up') return '▲';
    if (this.stock.trend === 'down') return '▼';
    return '●';
  }

  formatPrice(val: number | null): string {
    if (val == null) return 'N/A';
    return '$' + val.toFixed(2);
  }
}