import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';

import { User } from '../users/entities/user.entity';
import { Role } from '../users/entities/role.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { compareHash, hashValue } from '../common/utils/hash.util';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    @InjectRepository(Role) private readonly rolesRepo: Repository<Role>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  // 1) REGISTER
  async register(dto: RegisterDto) {
    // Check email đã tồn tại chưa
    const exists = await this.usersRepo.findOne({
      where: { email: dto.email },
    });
    if (exists) throw new BadRequestException('Email already exists');

    // Lấy role USER
    const buyerRole = await this.rolesRepo.findOne({
      where: { code: 'BUYER' },
    });
    if (!buyerRole) throw new BadRequestException('Role USER not found');

    // Hash mật khẩu
    const passwordHash = await hashValue(dto.password);

    // Tạo user và save
    const user = this.usersRepo.create({
      email: dto.email,
      passwordHash,
      fullName: dto.fullName,
      role: buyerRole,
      isActive: true,
      emailVerified: false,
    });

    await this.usersRepo.save(user);

    return { id: user.id, email: user.email };
  }

  // helper: sign tokens
  private signAccessToken(user: User) {
    const payload = {
      sub: user.id,
      role: user.role.code,
      email: user.email,
      v: user.tokenVersion,
    };

    return this.jwt.sign(payload, {
      secret: this.config.get('JWT_ACCESS_SECRET'),
      expiresIn: this.config.get('JWT_ACCESS_EXPIRES_IN') || '15m',
    });
  }

  private signRefreshToken(user: User) {
    const payload = { sub: user.id, v: user.tokenVersion };

    return this.jwt.sign(payload, {
      secret: this.config.get('JWT_REFRESH_SECRET'),
      expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN') || '7d',
      // Để sau khi refresh thì refresh cũ không thể dùng được.
      // Mặc dù jwtid vô dụng vì refresh vẫn đang bị lỗi
      jwtid: randomUUID(),
    });
  }

  // 2) LOGIN
  async login(dto: LoginDto) {
    // Tìm user theo email (kèm role)
    const user = await this.usersRepo.findOne({
      where: { email: dto.email },
      relations: { role: true },
    });

    if (!user) throw new UnauthorizedException('Invalid email/password');
    if (!user.isActive) throw new UnauthorizedException('User is inactive');

    // So sánh password
    const ok = await compareHash(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid email/password');

    // Nếu đúng, Tạo accessToken, Tạo refreshToken
    const accessToken = this.signAccessToken(user);
    const refreshToken = this.signRefreshToken(user);

    // Lưu refreshTokenHash vào DB
    user.refreshTokenHash = await hashValue(refreshToken);
    await this.usersRepo.save(user);

    return { accessToken, refreshToken };
  }

  // 3) REFRESH
  // Bước này không hiểu lắm nên bây giờ bỏ qua
  async refresh(refreshToken: string) {
    try {
      // verify refresh token bằng secret refresh
      const payload = this.jwt.verify(refreshToken, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
      });

      // tìm user theo payload.sub
      const user = await this.usersRepo.findOne({
        where: { id: payload.sub },
        relations: { role: true },
      });
      if (!user) throw new UnauthorizedException('User not found');
      // bắt buộc user có refreshTokenHash trong DB
      if (!user.refreshTokenHash)
        throw new UnauthorizedException('No refresh token stored');

      // check tokenVersion
      if (payload.v !== user.tokenVersion)
        throw new UnauthorizedException('Token version mismatch');

      // so sánh refresh token với hash đã lưu
      const ok = await compareHash(refreshToken, user.refreshTokenHash);
      if (!ok) throw new UnauthorizedException('Invalid refresh token');

      // rotate refresh token (khuyến nghị)
      // phát hành newAccess + newRefresh
      const newAccess = this.signAccessToken(user);
      const newRefresh = this.signRefreshToken(user);

      // lưu lại hash của newRefresh
      // refresh cũ thành “đồ bỏ”
      user.refreshTokenHash = await hashValue(newRefresh);
      await this.usersRepo.save(user);

      return { accessToken: newAccess, refreshToken: newRefresh };
    } catch {
      throw new UnauthorizedException('Refresh token invalid/expired');
    }
  }

  // 4) LOGOUT (revoke refresh)
  // Đây cũng là thứ mình chưa hiểu
  // Logout này có nhược điểm là khi vừa logout thì không refresh được
  async logout(userId: string) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) return { ok: true };

    user.refreshTokenHash = null;
    await this.usersRepo.save(user);
    return { ok: true };
  }

  // Logout này mạnh hơn
  async logoutAll(userId: string) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) return { ok: true };

    user.refreshTokenHash = null;
    user.tokenVersion += 1;
    await this.usersRepo.save(user);

    return { ok: true };
  }
}
