// @CurrentUser() là decorator dùng để LẤY dữ liệu từ req.user ra một cách gọn gàng và đúng chuẩn NestJS.
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    return req.user; // payload từ JwtStrategy.validate
  },
);
