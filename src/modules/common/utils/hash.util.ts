// Đoạn code đó dùng để biến mật khẩu (và một số dữ liệu nhạy cảm khác) thành hash để không bao giờ lưu mật khẩu dạng thường (plain text).
import * as bcrypt from 'bcrypt';

// biến mật khẩu thành hash
export async function hashValue(raw: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(raw, saltRounds);
}

// so sánh mật khẩu người dùng nhập với hash trong DB
export async function compareHash(raw: string, hash: string): Promise<boolean> {
  return bcrypt.compare(raw, hash);
}

