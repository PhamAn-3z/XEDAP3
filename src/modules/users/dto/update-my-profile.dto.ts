import { IsDateString, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateMyProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  bio?: string;

  @IsOptional()
  @IsDateString()
  birthday?: string; // YYYY-MM-DD

  @IsOptional()
  @IsString()
  @MaxLength(20)
  gender?: string;
}
