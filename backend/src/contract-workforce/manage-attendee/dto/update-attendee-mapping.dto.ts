import { PartialType } from '@nestjs/mapped-types';
import { CreateAttendeeMappingDto } from './create-attendee-mapping.dto';

export class UpdateAttendeeMappingDto extends PartialType(CreateAttendeeMappingDto) {}
