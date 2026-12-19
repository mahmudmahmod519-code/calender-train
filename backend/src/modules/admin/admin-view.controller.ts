import { Controller, Get, Render } from '@nestjs/common';

@Controller()
export class AdminViewController {
  @Get(['/', '/login', '/admin/login'])
  @Render('login')
  loginPage() {
    return {
      title: 'تسجيل دخول الأدمن | calender-train',
      apiBaseUrl: '',
    };
  }

  @Get(['/dashboard', '/admin', '/admin/dashboard'])
  @Render('dashboard')
  dashboardPage() {
    return {
      title: 'لوحة تحكم الأدمن | calender-train',
      apiBaseUrl: '',
    };
  }
}
