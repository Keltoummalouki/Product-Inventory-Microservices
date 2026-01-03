import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ProductDto } from './product.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {} // Inject Service

  @Get() // Listen for GET requests
  getHello(): string {
    return this.appService.getHello(); // Ask the service for the message
  }

  // 👇 2. New Endpoint: Customer visits /products
  @Get('products')
  async getProducts(): Promise<ProductDto[]> {
    return this.appService.getProducts(); // 👈 Call the Service
  }
}
