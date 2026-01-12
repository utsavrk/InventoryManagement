export interface SaleItem {
    itemId: string;
    itemName: string;
    quantity: number;
    priceAtSale: number;
}

export interface Sale {
    id: string;
    saleItems: SaleItem[];
    totalAmount: number;
    soldByUserId: string;
    soldByUserName: string;
    date: string;
}
