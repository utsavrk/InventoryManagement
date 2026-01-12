import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { InventoryService } from '../../../core/services/inventory.service';
import { Item } from '../../../core/models/item.model';
import { SpinnerService } from '../../../core/services/spinner.service';
import { take } from 'rxjs';

@Component({
    selector: 'app-item-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './item-form.component.html',
    styleUrl: './item-form.component.scss'
})
export class ItemFormComponent implements OnInit {
    itemForm: FormGroup;
    isEditMode = false;
    isSubmitting = false;
    itemId: string | null = null;
    private spinnerService = inject(SpinnerService);

    constructor(
        private fb: FormBuilder,
        private inventoryService: InventoryService,
        private route: ActivatedRoute,
        private router: Router
    ) {
        this.itemForm = this.fb.group({
            name: ['', Validators.required],
            itemCode: ['', Validators.required],
            price: [0, [Validators.required, Validators.min(0)]],
            stock: [0, [Validators.required, Validators.min(0)]]
        });
    }

    ngOnInit(): void {
        this.itemId = this.route.snapshot.paramMap.get('id');
        if (this.itemId) {
            this.isEditMode = true;
            this.spinnerService.show('Loading item details...');
            this.inventoryService.getItem(this.itemId).pipe(take(1)).subscribe({
                next: (item) => {
                    if (item) {
                        this.itemForm.patchValue(item);
                    }
                    this.spinnerService.hide();
                },
                error: (err) => {
                    console.error('Error loading item', err);
                    this.spinnerService.hide();
                }
            });
        }
    }

    onSubmit(): void {
        if (this.itemForm.valid) {
            this.isSubmitting = true;
            const item: Item = {
                ...this.itemForm.value,
                id: this.itemId || ''
            };

            const request$ = this.isEditMode
                ? this.inventoryService.updateItem(item)
                : this.inventoryService.createItem(item);

            request$.pipe(take(1)).subscribe({
                next: () => {
                    this.isSubmitting = false;
                    this.router.navigate(['/main/inventory']);
                },
                error: (err) => {
                    console.error(err);
                    this.isSubmitting = false;
                    alert(err);
                }
            });
        }
    }
}
