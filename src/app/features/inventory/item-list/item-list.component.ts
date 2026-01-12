import { Component, computed, inject, OnInit, signal, ViewChild, TemplateRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { startWith } from 'rxjs/operators';
import { InventoryService } from '../../../core/services/inventory.service';
import { AuthService } from '../../../core/services/auth.service';
import { Item } from '../../../core/models/item.model';
import { toSignal } from '@angular/core/rxjs-interop';
import { take } from 'rxjs';
import { TableComponent, TableColumn } from '../../../core/components/table/table.component';

@Component({
    selector: 'app-item-list',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule, TableComponent],
    templateUrl: './item-list.component.html',
    styleUrl: './item-list.component.scss'
})
export class ItemListComponent implements OnInit, AfterViewInit {
    private inventoryService = inject(InventoryService);
    private authService = inject(AuthService);

    @ViewChild('priceTpl') priceTpl!: TemplateRef<any>;
    @ViewChild('stockTpl') stockTpl!: TemplateRef<any>;
    @ViewChild('dateTpl') dateTpl!: TemplateRef<any>;
    @ViewChild('actionsTpl') actionsTpl!: TemplateRef<any>;

    columns: TableColumn[] = [];

    items = signal<Item[]>([]);

    searchControl = new FormControl('', { nonNullable: true });
    private searchTerm = toSignal(
        this.searchControl.valueChanges.pipe(startWith('')),
        { initialValue: '' }
    );

    filteredItems = computed(() => {
        const term = this.searchTerm().toLowerCase();
        const currentItems = this.items();

        return currentItems.filter(item =>
            item.name.toLowerCase().includes(term) ||
            item.itemCode.toLowerCase().includes(term)
        );
    });

    isLoading = signal<boolean>(true);

    canManage = this.authService.hasPermission('manage_items');

    ngOnInit(): void {
        this.loadItems();
    }

    ngAfterViewInit() {
        setTimeout(() => {
            this.columns = [
                { header: 'Item Code', key: 'itemCode' },
                { header: 'Name', key: 'name' },
                { header: 'Price', template: this.priceTpl },
                { header: 'Stock', template: this.stockTpl },
                { header: 'Last Updated', template: this.dateTpl }
            ];

            if (this.canManage) {
                this.columns.push({ header: 'Actions', template: this.actionsTpl });
            }
        });
    }

    loadItems(): void {
        this.isLoading.set(true);
        this.inventoryService.getItems().pipe(take(1)).subscribe({
            next: (data) => {
                this.items.set(data);
                this.isLoading.set(false);
            },
            error: () => this.isLoading.set(false)
        });
    }

    deleteItem(item: Item): void {
        if (confirm(`Are you sure you want to delete ${item.name}?`)) {
            this.inventoryService.deleteItem(item.id).pipe(take(1)).subscribe(() => {
                this.loadItems();
            });
        }
    }
}
