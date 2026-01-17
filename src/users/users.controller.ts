import { Controller, Get, Post } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('roles')
  listRoles() {
    return this.usersService.listRoles();
  }

  @Post('test-create')
  createTestUser() {
    return this.usersService.createTestUser();
  }
}
