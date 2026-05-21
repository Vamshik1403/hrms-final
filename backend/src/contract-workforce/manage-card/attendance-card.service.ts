import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAttendanceCardDto } from './dto/create-attendance-card.dto';
import { UpdateAttendanceCardDto } from './dto/update-attendance-card.dto';

@Injectable()
export class AttendanceCardService {
  constructor(private prisma: PrismaService) {}

  create(data: CreateAttendanceCardDto) {
    return this.prisma.attendanceCard.create({ data });
  }

  findAll() {
    return this.prisma.attendanceCard.findMany({ orderBy: { id: 'desc' } });
  }

  findOne(id: number) {
    return this.prisma.attendanceCard.findUnique({ where: { id } });
  }

  update(id: number, data: UpdateAttendanceCardDto) {
    return this.prisma.attendanceCard.update({ where: { id }, data });
  }

  remove(id: number) {
    return this.prisma.attendanceCard.delete({ where: { id } });
  }
}
