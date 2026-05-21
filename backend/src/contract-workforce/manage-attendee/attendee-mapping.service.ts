import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAttendeeMappingDto } from './dto/create-attendee-mapping.dto';
import { UpdateAttendeeMappingDto } from './dto/update-attendee-mapping.dto';

const mappingInclude = {
  contractEmployee: {
    include: {
      contractor: {
        select: { id: true, contractorName: true, companyID: true, serviceProviderID: true },
      },
    },
  },
  attendanceCard: { select: { id: true, cardNumber: true, cardType: true } },
} as const;

@Injectable()
export class AttendeeMappingService {
  constructor(private prisma: PrismaService) {}

  private toCreateData(dto: CreateAttendeeMappingDto) {
    return {
      contractEmployeeID: dto.contractEmployeeID,
      cardID: dto.cardID,
      attendeeType: dto.attendeeType,
      fullName: dto.fullName,
      mobileNo: dto.mobileNo,
      email: dto.email,
      idProofType: dto.idProofType,
      idNo: dto.idNo,
      wef: dto.wef ? new Date(dto.wef) : null,
      isActive: dto.isActive ?? true,
    };
  }

  private toUpdateData(dto: UpdateAttendeeMappingDto) {
    const data: Record<string, unknown> = {};
    if (dto.contractEmployeeID !== undefined) data.contractEmployeeID = dto.contractEmployeeID;
    if (dto.cardID !== undefined) data.cardID = dto.cardID;
    if (dto.attendeeType !== undefined) data.attendeeType = dto.attendeeType;
    if (dto.fullName !== undefined) data.fullName = dto.fullName;
    if (dto.mobileNo !== undefined) data.mobileNo = dto.mobileNo;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.idProofType !== undefined) data.idProofType = dto.idProofType;
    if (dto.idNo !== undefined) data.idNo = dto.idNo;
    if (dto.wef !== undefined) data.wef = dto.wef ? new Date(dto.wef) : null;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    return data;
  }

  create(dto: CreateAttendeeMappingDto) {
    return this.prisma.attendeeMapping.create({
      data: this.toCreateData(dto),
      include: mappingInclude,
    });
  }

  findAll() {
    return this.prisma.attendeeMapping.findMany({
      orderBy: { id: 'desc' },
      include: mappingInclude,
    });
  }

  findOne(id: number) {
    return this.prisma.attendeeMapping.findUnique({
      where: { id },
      include: mappingInclude,
    });
  }

  update(id: number, dto: UpdateAttendeeMappingDto) {
    return this.prisma.attendeeMapping.update({
      where: { id },
      data: this.toUpdateData(dto),
      include: mappingInclude,
    });
  }

  remove(id: number) {
    return this.prisma.attendeeMapping.delete({ where: { id } });
  }
}
