import { Component, OnInit, signal, ViewChild, TemplateRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SalesService } from '../../../core/services/sales.service';
import { Sale } from '../../../core/models/sale.model';
import { TableComponent, TableColumn } from '../../../core/components/table/table.component';
import { take } from 'rxjs';

@Component({
    selector: 'app-sales-history',
    standalone: true,
    imports: [CommonModule, RouterModule, TableComponent],
    templateUrl: './sales-history.component.html',
    styleUrl: './sales-history.component.scss'
})
export class SalesHistoryComponent implements OnInit, AfterViewInit {
    sales = signal<Sale[]>([]);
    isLoading = signal<boolean>(true);

    @ViewChild('dateTpl') dateTpl!: TemplateRef<any>;
    @ViewChild('itemsTpl') itemsTpl!: TemplateRef<any>;
    @ViewChild('amountTpl') amountTpl!: TemplateRef<any>;

    columns: TableColumn[] = [];

    constructor(private salesService: SalesService) { }

    ngOnInit(): void {
        this.isLoading.set(true);
        this.salesService.getSales().pipe(take(1)).subscribe({
            next: (data) => {
                this.sales.set(data);
                this.isLoading.set(false);
            },
            error: () => this.isLoading.set(false)
        });
    }

    ngAfterViewInit() {
        setTimeout(() => {
            this.columns = [
                { header: 'Date', template: this.dateTpl },
                { header: 'Sold By', key: 'soldByUserName' },
                { header: 'Items', template: this.itemsTpl },
                { header: 'Total Amount', template: this.amountTpl }
            ];
        });
    }
}
