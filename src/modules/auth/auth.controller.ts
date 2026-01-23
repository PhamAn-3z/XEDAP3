import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  // Nhận email, password, fullName
  // Tạo user mới
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  // Check email/password
  // Trả về accessToken, refreshToken
  // Cách này đang beginner
  // Production thường để refresh token trong httpOnly cookie
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  // Client gửi refresh token
  // Server verify + rotate
  // Trả token mới
  @Post('refresh')
  refresh(@Body('refreshToken') refreshToken: string) {
    return this.auth.refresh(refreshToken);
  }

  // Chỉ user đã đăng nhập mới logout được
  // Xóa refreshTokenHash
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout(@CurrentUser() user: any) {
    return this.auth.logout(user.sub);
  }

  // Test JWT
  // Lấy thông tin user hiện tại
  // Dùng cho: “Check login”, “Lấy profile nhanh”
  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: any) {
    return user; // payload
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout-all')
  logoutAll(@CurrentUser() user: any) {
    return this.auth.logoutAll(user.sub);
  }
}
