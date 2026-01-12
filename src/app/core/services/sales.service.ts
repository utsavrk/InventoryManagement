import { Injectable } from '@angular/core';
import { Observable, forkJoin, throwError, of } from 'rxjs';
import { switchMap, map, catchError } from 'rxjs/operators';
import { Sale } from '../models/sale.model';
import { InventoryService } from './inventory.service';
import { LocalStorageService } from './local-storage.service';
import { MockApiService } from './mock-api.service';

const SALES_KEY = 'sales';

@Injectable({
    providedIn: 'root'
})
export class SalesService {

    constructor(
        private ls: LocalStorageService,
        private mockApi: MockApiService,
        private inventoryService: InventoryService
    ) { }

    getSales(): Observable<Sale[]> {
        const sales = this.ls.getItem<Sale[]>(SALES_KEY) || [];
        const sorted = sales.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        return this.mockApi.simulateLatency(sorted);
    }

    processSale(sale: Sale): Observable<Sale> {
        const stockUpdates: Observable<boolean>[] = sale.saleItems.map(item =>
            this.inventoryService.updateStock(item.itemId, item.quantity)
        );

        return forkJoin(stockUpdates).pipe(
            switchMap(() => {
                const sales = this.ls.getItem<Sale[]>(SALES_KEY) || [];
                sale.id = 'sale_' + new Date().getTime();
                sale.date = new Date().toISOString();
                sales.push(sale);
                this.ls.setItem(SALES_KEY, sales);
                return this.mockApi.simulateLatency(sale);
            }),
            catchError(err => {
                return throwError(() => 'Sale failed: ' + err);
            })
        );
    }
}
