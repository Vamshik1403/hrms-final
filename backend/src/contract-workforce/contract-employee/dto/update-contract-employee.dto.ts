import { PartialType } from '@nestjs/mapped-types';
import { CreateContractEmployeeDto } from './create-contract-employee.dto';

export class UpdateContractEmployeeDto extends PartialType(CreateContractEmployeeDto) {}
