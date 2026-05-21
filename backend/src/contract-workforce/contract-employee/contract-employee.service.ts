import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateContractEmployeeDto } from './dto/create-contract-employee.dto';
import { UpdateContractEmployeeDto } from './dto/update-contract-employee.dto';

const contractorInclude = {
  contractor: {
    select: { id: true, contractorName: true, companyID: true, serviceProviderID: true },
  },
} as const;

@Injectable()
export class ContractEmployeeService {
  constructor(private prisma: PrismaService) {}

  private toCreateData(dto: CreateContractEmployeeDto) {
    return {
      serviceProviderID: dto.serviceProviderID,
      companyID: dto.companyID,
      branchesID: dto.branchesID,
      contractorID: dto.contractorID,
      employeeCode: dto.employeeCode,
      firstName: dto.firstName,
      lastName: dto.lastName,
      mobileNo: dto.mobileNo,
      email: dto.email,
      idProofType: dto.idProofType,
      idNo: dto.idNo,
      skill: dto.skill,
      remark: dto.remark,
      wef: dto.wef ? new Date(dto.wef) : null,
      status: dto.status ?? true,
    };
  }

  private toUpdateData(dto: UpdateContractEmployeeDto) {
    const data: Record<string, unknown> = {};
    if (dto.serviceProviderID !== undefined) data.serviceProviderID = dto.serviceProviderID;
    if (dto.companyID !== undefined) data.companyID = dto.companyID;
    if (dto.branchesID !== undefined) data.branchesID = dto.branchesID;
    if (dto.contractorID !== undefined) data.contractorID = dto.contractorID;
    if (dto.employeeCode !== undefined) data.employeeCode = dto.employeeCode;
    if (dto.firstName !== undefined) data.firstName = dto.firstName;
    if (dto.lastName !== undefined) data.lastName = dto.lastName;
    if (dto.mobileNo !== undefined) data.mobileNo = dto.mobileNo;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.idProofType !== undefined) data.idProofType = dto.idProofType;
    if (dto.idNo !== undefined) data.idNo = dto.idNo;
    if (dto.skill !== undefined) data.skill = dto.skill;
    if (dto.remark !== undefined) data.remark = dto.remark;
    if (dto.wef !== undefined) data.wef = dto.wef ? new Date(dto.wef) : null;
    if (dto.status !== undefined) data.status = dto.status;
    return data;
  }

  private async contextFromContractor(contractorID?: number) {
    if (!contractorID) return {};
    const contractor = await this.prisma.contractors.findUnique({
      where: { id: contractorID },
      select: { companyID: true, serviceProviderID: true },
    });
    if (!contractor) return {};
    return {
      companyID: contractor.companyID ?? undefined,
      serviceProviderID: contractor.serviceProviderID ?? undefined,
    };
  }

  async create(dto: CreateContractEmployeeDto) {
    const base = this.toCreateData(dto);
    const fromContractor = await this.contextFromContractor(dto.contractorID);
    return this.prisma.contractEmployee.create({
      data: {
        ...base,
        companyID: base.companyID ?? dto.companyID ?? fromContractor.companyID,
        serviceProviderID:
          base.serviceProviderID ?? dto.serviceProviderID ?? fromContractor.serviceProviderID,
        branchesID: base.branchesID ?? dto.branchesID,
      },
      include: contractorInclude,
    });
  }

  findAll() {
    return this.prisma.contractEmployee.findMany({
      orderBy: { id: 'desc' },
      include: contractorInclude,
    });
  }

  findOne(id: number) {
    return this.prisma.contractEmployee.findUnique({
      where: { id },
      include: contractorInclude,
    });
  }

  async update(id: number, dto: UpdateContractEmployeeDto) {
    const data = this.toUpdateData(dto);
    if (
      dto.contractorID !== undefined &&
      dto.companyID === undefined &&
      dto.serviceProviderID === undefined
    ) {
      const fromContractor = await this.contextFromContractor(dto.contractorID);
      if (fromContractor.companyID != null) data.companyID = fromContractor.companyID;
      if (fromContractor.serviceProviderID != null) {
        data.serviceProviderID = fromContractor.serviceProviderID;
      }
    }
    return this.prisma.contractEmployee.update({
      where: { id },
      data,
      include: contractorInclude,
    });
  }

  remove(id: number) {
    return this.prisma.contractEmployee.delete({ where: { id } });
  }
}
