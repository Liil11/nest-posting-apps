import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Issue Tracker API';
  }

  getHealth(): { status: string; service: string } {
    return {
      status: 'ok',
      service: 'issue-tracker-backend',
    };
  }
}
