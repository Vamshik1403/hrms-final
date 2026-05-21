import { Module } from '@nestjs/common';
import { ContractEmployeeService } from './contract-employee/contract-employee.service';
import { ContractEmployeeController } from './contract-employee/contract-employee.controller';
import { AttendanceCardService } from './manage-card/attendance-card.service';
import { AttendanceCardController } from './manage-card/attendance-card.controller';
import { AttendeeMappingService } from './manage-attendee/attendee-mapping.service';
import { AttendeeMappingController } from './manage-attendee/attendee-mapping.controller';

@Module({
  controllers: [ContractEmployeeController, AttendanceCardController, AttendeeMappingController],
  providers: [ContractEmployeeService, AttendanceCardService, AttendeeMappingService],
})
export class ContractWorkforceModule {}
