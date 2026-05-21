import { IsOptional, IsString, IsInt, IsBoolean, IsDateString } from 'class-validator';

export class CreateAttendeeMappingDto {
  @IsOptional() @IsInt() contractEmployeeID?: number;
  @IsOptional() @IsInt() cardID?: number;

  @IsOptional() @IsString() attendeeType?: string;
  @IsOptional() @IsString() fullName?: string;

  @IsOptional() @IsString() mobileNo?: string;
  @IsOptional() @IsString() email?: string;

  @IsOptional() @IsString() idProofType?: string;
  @IsOptional() @IsString() idNo?: string;

  @IsOptional() @IsDateString() wef?: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
}
