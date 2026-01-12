import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Item } from '../models/item.model';
import { LocalStorageService } from './local-storage.service';
import { MockApiService } from './mock-api.service';

const ITEMS_KEY = 'items';

@Injectable({
    providedIn: 'root'
})
export class InventoryService {

    constructor(
        private ls: LocalStorageService,
        private mockApi: MockApiService
    ) {
        this.seedItems();
    }

    private seedItems() {
        const items = this.ls.getItem<Item[]>(ITEMS_KEY);
        if (!items || items.length === 0) {
            const dummyItems: Item[] = [
                { id: 'item_1', name: 'Laptop', price: 999, stock: 10, itemCode: 'LPT-001', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
                { id: 'item_2', name: 'Mouse', price: 29, stock: 50, itemCode: 'MSE-002', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
                { id: 'item_3', name: 'Keyboard', price: 89, stock: 20, itemCode: 'KBD-003', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
            ];
            this.ls.setItem(ITEMS_KEY, dummyItems);
        }
    }

    getItems(): Observable<Item[]> {
        const items = this.ls.getItem<Item[]>(ITEMS_KEY) || [];
        return this.mockApi.simulateLatency(items);
    }

    getItem(id: string): Observable<Item | undefined> {
        const items = this.ls.getItem<Item[]>(ITEMS_KEY) || [];
        const item = items.find(i => i.id === id);
        return this.mockApi.simulateLatency(item);
    }

    createItem(item: Item): Observable<Item> {
        const items = this.ls.getItem<Item[]>(ITEMS_KEY) || [];
        if (items.some(i => i.itemCode === item.itemCode)) {
            return this.mockApi.simulateError('Item Code already exists');
        }

        item.id = item.id || 'item_' + new Date().getTime();
        item.createdAt = new Date().toISOString();
        item.updatedAt = new Date().toISOString();
        items.push(item);
        this.ls.setItem(ITEMS_KEY, items);
        return this.mockApi.simulateLatency(item);
    }

    updateItem(item: Item): Observable<Item> {
        const items = this.ls.getItem<Item[]>(ITEMS_KEY) || [];
        const index = items.findIndex(i => i.id === item.id);
        if (index !== -1) {
            if (items.some(i => i.itemCode === item.itemCode)) {
                return this.mockApi.simulateError('Item already exists');
            }

            item.updatedAt = new Date().toISOString();
            items[index] = { ...items[index], ...item };
            this.ls.setItem(ITEMS_KEY, items);
            return this.mockApi.simulateLatency(item);
        }
        return this.mockApi.simulateError('Item not found');
    }

    deleteItem(id: string): Observable<boolean> {
        const items = this.ls.getItem<Item[]>(ITEMS_KEY) || [];
        const newItems = items.filter(i => i.id !== id);
        this.ls.setItem(ITEMS_KEY, newItems);
        return this.mockApi.simulateLatency(true);
    }

    updateStock(itemId: string, quantitySold: number): Observable<boolean> {
        const items = this.ls.getItem<Item[]>(ITEMS_KEY) || [];
        const index = items.findIndex(i => i.id === itemId);

        if (index !== -1) {
            if (items[index].stock >= quantitySold) {
                items[index].stock -= quantitySold;
                items[index].updatedAt = new Date().toISOString();
                this.ls.setItem(ITEMS_KEY, items);
                return this.mockApi.simulateLatency(true);
            } else {
                return this.mockApi.simulateError('Insufficient stock');
            }
        }
        return this.mockApi.simulateError('Item not found');
    }
}
