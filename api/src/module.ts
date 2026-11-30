import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Database } from './oracle';
import { ApiController } from './routes';
import { Mailer } from './mailer';

@Module({ imports: [ConfigModule.forRoot({ isGlobal: true })], controllers: [ApiController], providers: [Database,Mailer] })
export class AppModule {}
