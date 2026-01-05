import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get<AppService>(AppService);
  });

  describe('getProducts', () => {
    it('should return an array of products', async () => {
      const mockProducts = [
        { id: 1, name: 'Laptop', price: 999 },
        { id: 2, name: 'Mouse', price: 25 },
        { id: 3, name: 'Keyboard', price: 50 },
      ];
      jest.spyOn(appService, 'getProducts').mockResolvedValue(mockProducts);

      const result = await appController.getProducts();
      expect(result).toEqual(mockProducts);
    });
  });
});
