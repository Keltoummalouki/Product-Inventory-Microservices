// src/app.module.ts
import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices'; // 👈 New Import
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // 👇 Register the RabbitMQ Client
    ClientsModule.register([
      {
        name: 'INVENTORY_SERVICE', // We give it a name to use later
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://guest:guest@127.0.0.1:5672'], // Same address as the Chef
          queue: 'inventory_queue', // Same queue name
          queueOptions: {
            durable: false,
          },
        },
      },
    ]),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
