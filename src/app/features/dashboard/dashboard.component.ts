import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { SalesService } from '../../core/services/sales.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  private salesService = inject(SalesService);

  private metricsData = toSignal(
    this.salesService.getSales().pipe(
      map(sales => {
        let totalItemsSold = 0;
        let itemsSoldToday = 0;
        const itemCounts: { [name: string]: number } = {};
        const today = new Date().toDateString();

        sales.forEach(sale => {
          const saleDate = new Date(sale.date).toDateString();
          const isToday = saleDate === today;

          sale.saleItems.forEach(item => {
            totalItemsSold += item.quantity;
            if (isToday) itemsSoldToday += item.quantity;
            itemCounts[item.itemName] = (itemCounts[item.itemName] || 0) + item.quantity;
          });
        });

        let popularItem = 'N/A';
        let maxCount = 0;
        for (const [name, count] of Object.entries(itemCounts)) {
          if (count > maxCount) {
            maxCount = count;
            popularItem = name;
          }
        }

        return { totalItemsSold, itemsSoldToday, popularItem };
      })
    )
  );

  cards = computed(() => {
    const m = this.metricsData();
    if (!m) return [];

    return [
      {
        title: 'Total Items Sold',
        value: m.totalItemsSold,
        description: 'All time volume',
        bgClass: 'bg-primary'
      },
      {
        title: 'Items Sold Today',
        value: m.itemsSoldToday,
        description: 'Since midnight',
        bgClass: 'bg-success'
      },
      {
        title: 'Most Popular Item',
        value: m.popularItem,
        description: 'Best selling product',
        bgClass: 'bg-info'
      }
    ];
  });
}