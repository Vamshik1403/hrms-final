import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AttendeeMappingService } from './attendee-mapping.service';
import { CreateAttendeeMappingDto } from './dto/create-attendee-mapping.dto';
import { UpdateAttendeeMappingDto } from './dto/update-attendee-mapping.dto';

@Controller('attendee-mappings')
export class AttendeeMappingController {
  constructor(private readonly service: AttendeeMappingService) {}

  @Post()
  create(@Body() dto: CreateAttendeeMappingDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAttendeeMappingDto) {
    return this.service.update(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(+id);
  }
}
