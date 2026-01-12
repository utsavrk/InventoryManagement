import { Component, computed, inject, OnInit, signal, ViewChild, TemplateRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ReactiveFormsModule, FormControl, FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs/operators';
import { InventoryService } from '../../../core/services/inventory.service';
import { SalesService } from '../../../core/services/sales.service';
import { AuthService } from '../../../core/services/auth.service';
import { Item } from '../../../core/models/item.model';
import { Sale, SaleItem } from '../../../core/models/sale.model';
import { TableComponent, TableColumn } from '../../../core/components/table/table.component';
import { take } from 'rxjs';

interface CartItem {
    item: Item;
    quantity: number;
}

@Component({
    selector: 'app-sales-entry',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule, TableComponent],
    templateUrl: './sales-entry.component.html',
    styleUrl: './sales-entry.component.scss'
})
export class SalesEntryComponent implements OnInit, AfterViewInit {
    private inventoryService = inject(InventoryService);
    private salesService = inject(SalesService);
    private authService = inject(AuthService);
    private router = inject(Router);

    @ViewChild('qtyTpl') qtyTpl!: TemplateRef<any>;
    @ViewChild('totalTpl') totalTpl!: TemplateRef<any>;
    @ViewChild('actionsTpl') actionsTpl!: TemplateRef<any>;

    columns: TableColumn[] = [];

    cart = signal<CartItem[]>([]);
    isProcessing = signal<boolean>(false);
    isLoadingItems = signal<boolean>(false);
    items = signal<Item[]>([]);

    searchControl = new FormControl('', { nonNullable: true });
    private searchTerm = toSignal(
        this.searchControl.valueChanges.pipe(startWith('')),
        { initialValue: '' }
    );

    filteredItems = computed(() => {
        const term = this.searchTerm().toLowerCase();
        return this.items().filter(item =>
            item.name.toLowerCase().includes(term) ||
            item.itemCode.toLowerCase().includes(term)
        );
    });

    cartTotal = computed(() => {
        return this.cart().reduce((sum, current) => sum + (current.item.price * current.quantity), 0);
    });

    ngOnInit(): void {
        this.loadItems();
    }

    ngAfterViewInit() {
        setTimeout(() => {
            this.columns = [
                { header: 'Item', key: 'itemName' },
            ];

            this.columns = [
                { header: 'Item', template: this.nameTpl },
                { header: 'Qty', template: this.qtyTpl, width: '100px' },
                { header: 'Total', template: this.totalTpl },
                { header: '', template: this.actionsTpl }
            ];
        });
    }

    @ViewChild('nameTpl') nameTpl!: TemplateRef<any>;

    loadItems() {
        this.isLoadingItems.set(true);
        this.inventoryService.getItems().pipe(take(1)).subscribe({
            next: (data) => {
                this.items.set(data);
                this.isLoadingItems.set(false);
            },
            error: (err) => {
                console.error(err);
                this.isLoadingItems.set(false);
            }
        });
    }

    addToCart(item: Item) {
        this.cart.update(currentCart => {
            const existing = currentCart.find(x => x.item.id === item.id);
            if (existing) {
                if (existing.quantity < item.stock) {
                    return currentCart.map(x => x.item.id === item.id ? { ...x, quantity: x.quantity + 1 } : x);
                }
                return currentCart;
            } else {
                return [...currentCart, { item, quantity: 1 }];
            }
        });
    }

    removeFromCart(cartItem: CartItem) {
        this.cart.update(current => current.filter(x => x !== cartItem));
    }

    updateQuantity(cartItem: CartItem, qty: number) {
        if (qty > cartItem.item.stock) qty = cartItem.item.stock;
        if (qty < 1) qty = 1;

        this.cart.update(current =>
            current.map(x => x === cartItem ? { ...x, quantity: qty } : x)
        );
    }

    processSale() {
        if (this.cart().length === 0) return;

        this.isProcessing.set(true);
        const currentUser = this.authService.currentUser();
        const currentCart = this.cart();

        const saleItems: SaleItem[] = currentCart.map(c => ({
            itemId: c.item.id,
            itemName: c.item.name,
            quantity: c.quantity,
            priceAtSale: c.item.price
        }));

        const sale: Sale = {
            id: '',
            saleItems: saleItems,
            totalAmount: this.cartTotal(),
            soldByUserId: currentUser?.id || 'unknown',
            soldByUserName: currentUser?.fullName || 'Unknown',
            date: ''
        };

        this.salesService.processSale(sale).pipe(take(1)).subscribe({
            next: () => {
                alert('Sale processed successfully!');
                this.cart.set([]);
                this.isProcessing.set(false);
                this.loadItems();
            },
            error: (err) => {
                alert('Error processing sale: ' + err);
                this.isProcessing.set(false);
            }
        });
    }
}
