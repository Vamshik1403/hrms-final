import { PartialType } from '@nestjs/mapped-types';
import { CreateAttendanceCardDto } from './create-attendance-card.dto';

export class UpdateAttendanceCardDto extends PartialType(CreateAttendanceCardDto) {}
