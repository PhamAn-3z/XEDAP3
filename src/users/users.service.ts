import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { Role } from '../roles/role.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    @InjectRepository(Role) private readonly rolesRepo: Repository<Role>,
  ) {}

  // HÀM TEST 100%
  async listRoles() {
    return this.rolesRepo.find({ order: { id: 'ASC' } });
  }

  // Hàm tạo User
  async createTestUser() {
    const buyerRole = await this.rolesRepo.findOne({
      where: { code: 'BUYER' },
      // Tương tự như SELECT * FROM roles WHERE code='BUYER';
    });
    // Nếu không có Role -> lỗi
    if (!buyerRole)
      throw new Error('Role BUYER not found. Did you seed roles?');

    // Tạo email giả
    const email = `test_${Date.now()}@example.com`;

    const user = this.usersRepo.create({
      role: buyerRole,
      email,
      passwordHash: 'dummy_hash', // lát Auth sẽ hash thật
      fullName: 'Test User',
      isActive: true,
      emailVerified: false,
    });

    // Ghi database
    return this.usersRepo.save(user);
  }
}
