import { Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class SpinnerService {
    isLoading = signal(false);
    message = signal<string>('');

    show(msg: string = 'Loading...') {
        this.message.set(msg);
        this.isLoading.set(true);
    }

    hide() {
        this.isLoading.set(false);
        this.message.set('');
    }
}
