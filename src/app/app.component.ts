// stock-angular-app/src/app/app.component.ts
import { Component, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockService, StockData } from './stock.service';
import { StockCardComponent } from './stock-card/stock-card.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, StockCardComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  stocks = this.stockService.stocks;

  lastUpdated = new Date();

  constructor(private stockService: StockService) {
    effect(() => {
      this.stocks(); // track changes
      this.lastUpdated = new Date();
    });
  }

  onToggle(symbol: string): void {
    this.stockService.toggleStock(symbol);
  }

  trackBySymbol(_: number, s: StockData): string {
    return s.symbol;
  }
}