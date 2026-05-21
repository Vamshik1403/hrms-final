import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AttendanceCardService } from './attendance-card.service';
import { CreateAttendanceCardDto } from './dto/create-attendance-card.dto';
import { UpdateAttendanceCardDto } from './dto/update-attendance-card.dto';

@Controller('attendance-cards')
export class AttendanceCardController {
  constructor(private readonly service: AttendanceCardService) {}

  @Post()
  create(@Body() dto: CreateAttendanceCardDto) {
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
  update(@Param('id') id: string, @Body() dto: UpdateAttendanceCardDto) {
    return this.service.update(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(+id);
  }
}
