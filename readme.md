# Microservices Architecture with NestJS

**Tech Stack:** NestJS, TypeScript, RabbitMQ, Docker.

## 1. Architecture Overview

We built a system where two applications talk to each other using a message queue.

- **Gateway (The Waiter):** Receives HTTP requests from the user on Port 3000.
- **RabbitMQ (The Mailman):** Passes messages between the apps on Port 5672.
- **Inventory Service (The Chef):** Holds the data and listens for messages on Port 3001.

```
User/Browser → Gateway API :3000 → RabbitMQ :5672 → Inventory Service :3001
```

## 2. Prerequisites

Before starting, ensure you have:

- **Node.js** installed.
- **NestJS CLI** installed (`npm i -g @nestjs/cli`).
- **Docker** installed and running (for RabbitMQ).

## 3. Step-by-Step Implementation

### Step 1: Setup the Workspace

```bash
mkdir microservices-app
cd microservices-app
```

### Step 2: Start RabbitMQ

```bash
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

- **GUI Address:** `http://localhost:15672` (User: `guest`, Pass: `guest`)

### Step 3: The Inventory Service (The Chef)

#### 3.1 Create the App

```bash
nest new service-inventory
cd service-inventory
```

#### 3.2 Install Dependencies

```bash
npm install --save @nestjs/microservices amqplib amqp-connection-manager
```

#### 3.3 Create the Data Shape

Create `src/product.entity.ts`:

```typescript
export class Product {
  id: number;
  name: string;
  price: number;
}
```

#### 3.4 Create the Logic (Service)

Update `src/app.service.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { Product } from './product.entity';

@Injectable()
export class AppService {
  private readonly products: Product[] = [
    { id: 1, name: 'Laptop', price: 999 },
    { id: 2, name: 'Mouse', price: 25 },
    { id: 3, name: 'Keyboard', price: 50 },
  ];

  getProducts(): Product[] {
    return this.products;
  }
}
```

#### 3.5 Connect to RabbitMQ (Main)

Update `src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: ['amqp://guest:guest@127.0.0.1:5672'],
        queue: 'inventory_queue',
        queueOptions: {
          durable: false
        },
      },
    },
  );
  await app.listen();
  console.log('Microservice (Inventory) is listening on RabbitMQ...');
}
bootstrap();
```

#### 3.6 Receive Messages (Controller)

Update `src/app.controller.ts`:

```typescript
import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { AppService } from './app.service';
import { Product } from './product.entity';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @MessagePattern('get_products')
  getProducts(): Product[] {
    return this.appService.getProducts();
  }
}
```

### Step 4: The Gateway (The Waiter)

#### 4.1 Create the App

```bash
nest new gateway
cd gateway
```

#### 4.2 Install Dependencies

```bash
npm install --save @nestjs/microservices amqplib amqp-connection-manager
```

#### 4.3 Configure the Connection (Module)

Update `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'INVENTORY_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://guest:guest@127.0.0.1:5672'],
          queue: 'inventory_queue',
          queueOptions: {
            durable: false
          },
        },
      },
    ]),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

#### 4.4 Create the Data Shape (DTO)

Create `src/product.dto.ts`:

```typescript
export class ProductDto {
  id: number;
  name: string;
  price: number;
}
```

#### 4.5 Send Messages (Service)

Update `src/app.service.ts`:

```typescript
import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { ProductDto } from './product.dto';

@Injectable()
export class AppService {
  constructor(
    @Inject('INVENTORY_SERVICE') private readonly client: ClientProxy,
  ) {}

  async getProducts(): Promise<ProductDto[]> {
    const response = await firstValueFrom(
      this.client.send<ProductDto[]>('get_products', {}),
    );
    return response;
  }
}
```

#### 4.6 Serve the User (Controller)

Update `src/app.controller.ts`:

```typescript
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ProductDto } from './product.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('products')
  async getProducts(): Promise<ProductDto[]> {
    return this.appService.getProducts();
  }
}
```

## 4. How to Run & Test

1. **Start RabbitMQ:**
   
   Ensure Docker is running and http://localhost:15672 is accessible.

2. **Start Inventory Service (Terminal 1):**
   
   ```bash
   cd service-inventory
   npm run start:dev
   ```
   
   Wait for: "Microservice (Inventory) is listening on RabbitMQ..."

3. **Start Gateway (Terminal 2):**
   
   ```bash
   cd gateway
   npm run start:dev
   ```
   
   Wait for: "Nest application successfully started"

4. **Test in Browser:**
   
   Open: http://localhost:3000/products
   
   **Expected Result:**
   
   ```json
   [
     {"id":1,"name":"Laptop","price":999},
     {"id":2,"name":"Mouse","price":25},
     {"id":3,"name":"Keyboard","price":50}
   ]
   ```

Great job! You have fully documented your first Microservices project.
