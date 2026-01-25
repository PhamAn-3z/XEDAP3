import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserProfile } from './entities/user-profile.entity';
import { UpdateMeDto } from './dto/update-me.dto';
import { UpdateMyProfileDto } from './dto/update-my-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    @InjectRepository(UserProfile)
    private readonly profilesRepo: Repository<UserProfile>,
  ) {}

  private sanitizeUser(user: User) {
    // Không bao giờ trả hash ra ngoài
    // (passwordHash + refreshTokenHash)
    const { passwordHash, refreshTokenHash, ...safe } = user as any;
    return safe;
  }

  async getMe(userId: string) {
    // query DB tìm user, role, profile theo id
    const user = await this.usersRepo.findOne({
      where: { id: userId },
      relations: { role: true, profile: true },
    });
    if (!user) throw new NotFoundException('User not found');

    return this.sanitizeUser(user);
  }

  // Cập nhật thông tin bản thân người dùng
  async updateMe(userId: string, dto: UpdateMeDto) {
    const user = await this.usersRepo.findOne({
      where: { id: userId },
      relations: { role: true, profile: true },
    });
    if (!user) throw new NotFoundException('User not found');

    // Chỉ update field nào được gửi lên (tránh ghi đè bừa)
    // undefined nghĩa là client không gửi field đó → không thay đổi
    if (dto.fullName !== undefined) user.fullName = dto.fullName;
    if (dto.phone !== undefined) user.phone = dto.phone;
    if (dto.avatarUrl !== undefined) user.avatarUrl = dto.avatarUrl;

    // updatedAt sẽ tự cập nhật nếu entity dùng @UpdateDateColumn
    await this.usersRepo.save(user);

    return this.sanitizeUser(user);
  }

  // upsert profile (có thì update, không có thì create)
  async updateMyProfile(userId: string, dto: UpdateMyProfileDto) {
    await this.getMe(userId); // đảm bảo user tồn tại, nếu không tồn tại -> throw 404
    let profile = await this.profilesRepo.findOne({
      where: { userId }, // camelCase đúng entity
    });

    if (!profile) {
      profile = this.profilesRepo.create({
        userId,
        bio: dto.bio ?? null,
        birthday: dto.birthday ?? null,
        gender: dto.gender ?? null,
      });
    } else {
      // Chỉ update field nào được gửi lên
      if (dto.bio !== undefined) profile.bio = dto.bio;
      if (dto.birthday !== undefined) profile.birthday = dto.birthday;
      if (dto.gender !== undefined) profile.gender = dto.gender;
    }

    return this.profilesRepo.save(profile);
  }
}
