// src/app.controller.ts
import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices'; // 👈 Import this
import { AppService } from './app.service';
import { Product } from './product.entity';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // 👇 RabbitMQ Handler
  // This matches the 'get_products' message we sent from the Gateway
  @MessagePattern('get_products')
  getProducts(): Product[] {
    console.log('Chef: I received a message asking for products!');
    return this.appService.getProducts();
  }
}
