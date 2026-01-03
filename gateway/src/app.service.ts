// src/app.service.ts
import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { ProductDto } from './product.dto';

@Injectable()
export class AppService {
  constructor(
    @Inject('INVENTORY_SERVICE') private readonly client: ClientProxy,
  ) {}

  getHello(): string {
    return 'Hello World!';
  }

  async getProducts(): Promise<ProductDto[]> {
    // 👇 FIX: We add <ProductDto[]> here
    const response = await firstValueFrom(
      this.client.send<ProductDto[]>('get_products', {}),
    );
    return response;
  }
}
