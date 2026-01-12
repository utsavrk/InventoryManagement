import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class MockApiService {

    constructor() { }

    simulateLatency<T>(data: T, ms?: number): Observable<T> {
        const latency = ms || Math.floor(Math.random() * (2500 - 500 + 1)) + 500;
        return of(data).pipe(delay(latency));
    }

    simulateError(error: any, ms?: number): Observable<never> {
        const latency = ms || Math.floor(Math.random() * (2500 - 500 + 1)) + 500;
        return throwError(() => error).pipe(delay(latency));
    }
}
