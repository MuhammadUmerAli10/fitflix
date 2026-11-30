import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { StudiosService } from './studios.service.js';
import { StudioQueryDto, StudioClassesQueryDto } from './dto/index.js';
import { Public } from '../auth/decorators/public.decorator.js';

@ApiTags('Studios')
@Controller('studios')
@Public()
export class StudiosController {
  constructor(private readonly studiosService: StudiosService) {}

  @Get()
  @ApiOperation({ summary: 'List studios' })
  @ApiResponse({ status: 200, description: 'Studios retrieved' })
  async findAll(@Query() query: StudioQueryDto) {
    return this.studiosService.findAll(query);
  }

  @Get(':idOrSlug')
  @ApiOperation({ summary: 'Get studio details' })
  @ApiParam({ name: 'idOrSlug', type: 'string' })
  @ApiResponse({ status: 200, description: 'Studio details retrieved' })
  @ApiResponse({ status: 404, description: 'Studio not found' })
  async findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.studiosService.findOne(idOrSlug);
  }

  @Get(':studioId/classes')
  @ApiOperation({ summary: 'Get studio classes' })
  @ApiParam({ name: 'studioId', type: 'string' })
  @ApiResponse({ status: 200, description: 'Classes retrieved' })
  async findClasses(
    @Param('studioId') studioId: string,
    @Query() query: StudioClassesQueryDto,
  ) {
    return this.studiosService.findClasses(studioId, query);
  }

  @Get(':studioId/instructors')
  @ApiOperation({ summary: 'Get studio instructors' })
  @ApiParam({ name: 'studioId', type: 'string' })
  @ApiResponse({ status: 200, description: 'Instructors retrieved' })
  async findInstructors(@Param('studioId') studioId: string) {
    return this.studiosService.findInstructors(studioId);
  }
}
