import { Body, Injectable} from '@nestjs/common';
import { TracerService } from '@nestjs/observe';
import { json } from 'stream/consumers';

@Injectable()
export class AppService {
  constructor(private readonly tracerService:TracerService) {}
  getHello(): string {
    return 'Hello!';
  }
  getApi(): string{
    return "damn bruh"
  }
  
}
