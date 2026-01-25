import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';

import { User } from './modules/users/entities/user.entity';
import { Role } from './modules/users/entities/role.entity';
import { UserProfile } from './modules/users/entities/user-profile.entity';
@Module({
  // imports dùng để kết nối từ NestJS với PostgreSQL
  imports: [
    // để mọi module đều dùng được ConfigService
    TypeOrmModule.forFeature([User, Role, UserProfile]),
    ConfigModule.forRoot({ isGlobal: true }),

    //“Async” vì nó đợi ConfigService đọc xong .env
    TypeOrmModule.forRootAsync({
      //Bảo NestJS: “hãy đưa ConfigService vào useFactory cho tôi”
      inject: [ConfigService],
      //Đây là hàm tạo cấu hình DB. TypeORM sẽ dùng object trả về để connect.
      useFactory: (cfg: ConfigService) => ({
        type: 'postgres',
        host: cfg.get<string>('DB_HOST'),
        port: Number(cfg.get<string>('DB_PORT')),
        username: cfg.get<string>('DB_USER'),
        password: cfg.get<string>('DB_PASS'),
        database: cfg.get<string>('DB_NAME'),
        // Khi sau này bạn tạo entity Listing, User, … thì TypeORM tự “nhìn thấy” mà không cần liệt kê thủ công.
        autoLoadEntities: true,
        // true: TypeORM tự tạo/đổi bảng theo entity mỗi lần chạy app
        // false: không tự tạo, bạn dùng migration
        // Production: phải false + migration
        synchronize: false, // CHỈ DEV/HỌC
        migrationsRun: false,
      }),
    }),
    AuthModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
