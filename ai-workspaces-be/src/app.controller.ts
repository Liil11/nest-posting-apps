import { Body, Controller, Get, Res } from '@nestjs/common';
import { AppService } from './app.service.js';
import { get } from 'http';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
  @Get('/api')
  getApi(): string {
    return this.appService.getApi();
  }
}
