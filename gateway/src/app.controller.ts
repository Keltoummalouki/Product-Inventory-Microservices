import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ProductDto } from './product.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {} // Inject Service

  // 2. New Endpoint: Customer visits /products
  @Get('products')
  async getProducts(): Promise<ProductDto[]> {
    return this.appService.getProducts(); // Call the Service
  }
}
