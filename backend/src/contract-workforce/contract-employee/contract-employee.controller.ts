import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ContractEmployeeService } from './contract-employee.service';
import { CreateContractEmployeeDto } from './dto/create-contract-employee.dto';
import { UpdateContractEmployeeDto } from './dto/update-contract-employee.dto';

@Controller('contract-employees')
export class ContractEmployeeController {
  constructor(private readonly service: ContractEmployeeService) {}

  @Post()
  create(@Body() dto: CreateContractEmployeeDto) {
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
  update(@Param('id') id: string, @Body() dto: UpdateContractEmployeeDto) {
    return this.service.update(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(+id);
  }
}
