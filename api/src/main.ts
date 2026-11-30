import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { AppModule } from './module';
import { ApiExceptionFilter } from './errors';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.setGlobalPrefix('api/v1');
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cookieParser());
  // CORS must be registered before the limiter so throttled responses still carry CORS headers
  // (otherwise the browser reports a blocked request instead of a readable 429).
  app.enableCors({ origin: (process.env.WEB_ORIGIN || 'http://localhost:5173').split(','), credentials: true });
  // Separate limiters keep independent counters: heavy public browsing must not consume the
  // budget for admin/CMS traffic, and each page view fetches ~14 public records.
  const isPublicRead = (req: any) => req.method === 'GET' && req.path.startsWith('/api/v1/public/');
  app.use(rateLimit({ windowMs: 60_000, limit: 600, standardHeaders: true, legacyHeaders: false, skip: (req: any) => !isPublicRead(req) }));
  app.use(rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: true, legacyHeaders: false, skip: (req: any) => isPublicRead(req) }));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
  app.useGlobalFilters(new ApiExceptionFilter());
  const document=SwaggerModule.createDocument(app,new DocumentBuilder().setTitle('TECHNOEXPERT API').setDescription('Public website content and protected CMS API').setVersion('1.0').addCookieAuth('te_admin').build());
  SwaggerModule.setup('api/docs',app,document);
  await app.listen(Number(process.env.PORT || 4000));
}
bootstrap();
