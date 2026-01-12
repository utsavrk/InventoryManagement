import { Component, input, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TableColumn {
    header: string;
    key?: string;
    template?: TemplateRef<any>;
    width?: string;
}

@Component({
    selector: 'app-table',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './table.component.html',
    styleUrl: './table.component.scss'
})
export class TableComponent {
    data = input<any[]>([]);
    columns = input<TableColumn[]>([]);
    isLoading = input(false);
    emptyMessage = input('No records found.');
}
