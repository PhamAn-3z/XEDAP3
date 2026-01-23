import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';

export type AccessPayload = {
  sub: string; // bigint -> string
  role: string;
  email: string;
  v: number;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
  ) {
    const secret = config.get<string>('JWT_ACCESS_SECRET');
    if (!secret) throw new Error('JWT_ACCESS_SECRET is missing');

    console.log('JWT_ACCESS_SECRET:', config.get('JWT_ACCESS_SECRET'));

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: secret,
    });
  }

  async validate(payload: AccessPayload) {
    // Check payload có sub
    if (!payload?.sub) throw new UnauthorizedException('Invalid token');

    // Lấy user thật từ DB
    const user = await this.usersRepo.findOne({
      where: { id: payload.sub },
      relations: { role: true },
    });
    if (!user) throw new UnauthorizedException('User not found');
    // Check active
    if (!user.isActive) throw new UnauthorizedException('User is inactive');
    // Check tokenVersion để “revoke” token cũ
    if (user.tokenVersion !== payload.v)
      throw new UnauthorizedException('Token version mismatch');

    // trả về object gọn cho req.user (dễ dùng)
    return {
      sub: user.id,
      email: user.email,
      role: user.role.code,
    };
    // Nó chỉ trả kết quả cho Passport.
  }
}
