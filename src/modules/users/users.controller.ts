import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UpdateMeDto } from './dto/update-me.dto';
import { UpdateMyProfileDto } from './dto/update-my-profile.dto';

// Tất cả route trong class này sẽ có prefix: /users/...
@Controller('users')
// Guard được áp dụng cho toàn bộ controller
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /users/me
  @Get('me')
  getMe(@Req() req: any) {
    return this.usersService.getMe(String(req.user.sub));
  }

  // PATCH /users/me
  @Patch('me')
  updateMe(@Req() req: any, @Body() dto: UpdateMeDto) {
    return this.usersService.updateMe(String(req.user.sub), dto);
  }

  // PATCH /users/me/profile
  @Patch('me/profile')
  updateMyProfile(@Req() req: any, @Body() dto: UpdateMyProfileDto) {
    return this.usersService.updateMyProfile(String(req.user.sub), dto);
  }
}
