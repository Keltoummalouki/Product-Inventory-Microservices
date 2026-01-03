import { Injectable } from '@nestjs/common';
import { Product } from './product.entity';

@Injectable()
export class AppService {
  // 1. Create our fake database (Mock Data)
  private readonly products: Product[] = [
    { id: 1, name: 'Laptop', price: 999 },
    { id: 2, name: 'Mouse', price: 25 },
    { id: 3, name: 'Keyboard', price: 50 },
  ];

  // 2. A method to get all products
  getProducts(): Product[] {
    return this.products;
  }
}
