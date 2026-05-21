import { IsOptional, IsString, IsBoolean } from 'class-validator';

export class CreateAttendanceCardDto {
  @IsString() cardNumber: string;
  @IsOptional() @IsString() cardType?: string;
  @IsOptional() @IsString() attendeeType?: string;
  @IsOptional() @IsBoolean() status?: boolean;
}
