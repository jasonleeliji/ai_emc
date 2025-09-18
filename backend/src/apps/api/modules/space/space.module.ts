// ai_emc/backend/src/modules/space/space.module.ts

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Building } from './entities/building.entity';
import { Drawing } from './entities/drawing.entity';
import { Floor } from './entities/floor.entity';
import { SpaceController } from './space.controller';
import { SpaceService } from './space.service';
import { Contour } from './entities/contour.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Building, Floor, Drawing, Contour]), // <-- ADD Contour HERE
    ClientsModule.registerAsync([
      {
        name: 'PARSE_SERVICE',
        imports: [ConfigModule],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [configService.get<string>('RABBITMQ_URL') || 'amqp://user:password@localhost:5672'],
            queue: 'parse_drawing_queue',
            queueOptions: {
              durable: true,
            },
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [SpaceController],
  providers: [SpaceService],
})
export class SpaceModule {}