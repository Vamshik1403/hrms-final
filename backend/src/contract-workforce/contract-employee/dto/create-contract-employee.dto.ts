import { IsOptional, IsString, IsInt, IsBoolean, IsDateString } from 'class-validator';

export class CreateContractEmployeeDto {
  @IsOptional() @IsInt() serviceProviderID?: number;
  @IsOptional() @IsInt() companyID?: number;
  @IsOptional() @IsInt() branchesID?: number;
  @IsOptional() @IsInt() contractorID?: number;

  @IsOptional() @IsString() employeeCode?: string;

  @IsString() firstName: string;
  @IsOptional() @IsString() lastName?: string;

  @IsOptional() @IsString() mobileNo?: string;
  @IsOptional() @IsString() email?: string;

  @IsOptional() @IsString() idProofType?: string;
  @IsOptional() @IsString() idNo?: string;

  @IsOptional() @IsString() skill?: string;
  @IsOptional() @IsString() remark?: string;

  @IsOptional() @IsDateString() wef?: string;

  @IsOptional() @IsBoolean() status?: boolean;
}
