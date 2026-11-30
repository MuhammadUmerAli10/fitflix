import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { ClassesService } from './classes.service.js';
import { ClassQueryDto } from './dto/index.js';
import { Public } from '../auth/decorators/public.decorator.js';

@ApiTags('Classes')
@Controller()
@Public() // All discovery endpoints are public
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  /**
   * GET /api/v1/classes
   * List classes with filters
   */
  @Get('classes')
  @ApiOperation({
    summary: 'List classes',
    description: 'Get list of available classes with filters for location, date, category, and level',
  })
  @ApiResponse({ status: 200, description: 'Classes retrieved successfully' })
  async findAll(@Query() query: ClassQueryDto) {
    return this.classesService.findAll(query);
  }

  /**
   * GET /api/v1/classes/:classSlotId
   * Get class slot details
   */
  @Get('classes/:classSlotId')
  @ApiOperation({
    summary: 'Get class details',
    description: 'Get detailed information about a specific class slot',
  })
  @ApiParam({ name: 'classSlotId', description: 'Class slot ID', type: 'string' })
  @ApiResponse({ status: 200, description: 'Class details retrieved' })
  @ApiResponse({ status: 404, description: 'Class not found' })
  async findOne(@Param('classSlotId') classSlotId: string) {
    return this.classesService.findOne(classSlotId);
  }

  /**
   * GET /api/v1/filter-options
   * Get available filter options for class discovery
   */
  @Get('filter-options')
  @ApiOperation({
    summary: 'Get filter options',
    description: 'Get available categories, levels, formats, and cities for filtering classes',
  })
  @ApiResponse({ status: 200, description: 'Filter options retrieved successfully' })
  async getFilterOptions() {
    return this.classesService.getFilterOptions();
  }

  /**
   * GET /api/v1/categories
   * Get available class categories
   */
  @Get('categories')
  @ApiOperation({
    summary: 'Get categories',
    description: 'Get list of available class categories',
  })
  @ApiResponse({ status: 200, description: 'Categories retrieved successfully' })
  async getCategories() {
    return this.classesService.getCategories();
  }
}
