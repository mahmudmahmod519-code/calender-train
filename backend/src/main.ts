import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Request logging middleware
  const express = require('express');
  const fs = require('fs');
  app.use(express.json());
  app.use((req: any, res: any, next: any) => {
    fs.appendFileSync('/tmp/debug.log', `MIDDLEWARE: ${req.method} ${req.url} body=${JSON.stringify(req.body)}\n`);
    next();
  });

  // Enable CORS for Flutter mobile and Admin web dashboard
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  });

  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`🚀 Backend running on http://localhost:${port}`);
}
bootstrap();
