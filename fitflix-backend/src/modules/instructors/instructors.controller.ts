import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { InstructorsService } from './instructors.service.js';
import { Public } from '../auth/decorators/public.decorator.js';

@ApiTags('Instructors')
@Controller('instructors')
@Public()
export class InstructorsController {
  constructor(private readonly instructorsService: InstructorsService) {}

  @Get(':instructorId')
  @ApiOperation({ summary: 'Get instructor details' })
  @ApiParam({ name: 'instructorId', type: 'string' })
  @ApiResponse({ status: 200, description: 'Instructor details retrieved' })
  @ApiResponse({ status: 404, description: 'Instructor not found' })
  async findOne(@Param('instructorId') instructorId: string) {
    return this.instructorsService.findOne(instructorId);
  }
}
