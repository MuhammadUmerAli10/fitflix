import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { StudioManagementService } from './studio-management.service.js';
import { StudioStaffGuard } from './guards/index.js';
import type { StudioContext } from './guards/index.js';
import { CurrentStudio } from './decorators/index.js';
import {
  CreateClassTypeDto,
  UpdateClassTypeDto,
  CreateInstructorDto,
  UpdateInstructorDto,
  CreateLocationDto,
  UpdateLocationDto,
  CreateClassSlotDto,
  UpdateClassSlotDto,
  UpdateSettingsDto,
  ClassSlotQueryDto,
} from './dto/index.js';

@ApiTags('Studio Management')
@ApiBearerAuth('JWT-auth')
@Controller('studio')
@UseGuards(StudioStaffGuard)
export class StudioManagementController {
  constructor(private readonly service: StudioManagementService) {}

  // ============================================
  // STUDIO INFO
  // ============================================

  @Get('me')
  @ApiOperation({ summary: 'Get studio info' })
  @ApiResponse({ status: 200, description: 'Studio info retrieved' })
  async getStudioInfo(@CurrentStudio() studio: StudioContext) {
    return this.service.getStudioInfo(studio);
  }

  // ============================================
  // CLASS TYPES
  // ============================================

  @Get('class-types')
  @ApiOperation({ summary: 'List class types' })
  @ApiResponse({ status: 200, description: 'Class types retrieved' })
  async getClassTypes(@CurrentStudio('studioId') studioId: string) {
    return this.service.getClassTypes(studioId);
  }

  @Post('class-types')
  @ApiOperation({ summary: 'Create class type' })
  @ApiBody({ type: CreateClassTypeDto })
  @ApiResponse({ status: 201, description: 'Class type created' })
  async createClassType(
    @CurrentStudio() studio: StudioContext,
    @Body() dto: CreateClassTypeDto,
  ) {
    return this.service.createClassType(studio, dto);
  }

  @Patch('class-types/:id')
  @ApiOperation({ summary: 'Update class type' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiBody({ type: UpdateClassTypeDto })
  @ApiResponse({ status: 200, description: 'Class type updated' })
  async updateClassType(
    @CurrentStudio() studio: StudioContext,
    @Param('id') classTypeId: string,
    @Body() dto: UpdateClassTypeDto,
  ) {
    return this.service.updateClassType(studio, classTypeId, dto);
  }

  // ============================================
  // INSTRUCTORS
  // ============================================

  @Get('instructors')
  @ApiOperation({ summary: 'List instructors' })
  @ApiResponse({ status: 200, description: 'Instructors retrieved' })
  async getInstructors(@CurrentStudio('studioId') studioId: string) {
    return this.service.getInstructors(studioId);
  }

  @Post('instructors')
  @ApiOperation({ summary: 'Create instructor' })
  @ApiBody({ type: CreateInstructorDto })
  @ApiResponse({ status: 201, description: 'Instructor created' })
  async createInstructor(
    @CurrentStudio() studio: StudioContext,
    @Body() dto: CreateInstructorDto,
  ) {
    return this.service.createInstructor(studio, dto);
  }

  @Patch('instructors/:id')
  @ApiOperation({ summary: 'Update instructor' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiBody({ type: UpdateInstructorDto })
  @ApiResponse({ status: 200, description: 'Instructor updated' })
  async updateInstructor(
    @CurrentStudio() studio: StudioContext,
    @Param('id') instructorId: string,
    @Body() dto: UpdateInstructorDto,
  ) {
    return this.service.updateInstructor(studio, instructorId, dto);
  }

  // ============================================
  // LOCATIONS
  // ============================================

  @Get('locations')
  @ApiOperation({ summary: 'List locations' })
  @ApiResponse({ status: 200, description: 'Locations retrieved' })
  async getLocations(@CurrentStudio('studioId') studioId: string) {
    return this.service.getLocations(studioId);
  }

  @Post('locations')
  @ApiOperation({ summary: 'Create location' })
  @ApiBody({ type: CreateLocationDto })
  @ApiResponse({ status: 201, description: 'Location created' })
  async createLocation(
    @CurrentStudio() studio: StudioContext,
    @Body() dto: CreateLocationDto,
  ) {
    return this.service.createLocation(studio, dto);
  }

  @Patch('locations/:id')
  @ApiOperation({ summary: 'Update location' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiBody({ type: UpdateLocationDto })
  @ApiResponse({ status: 200, description: 'Location updated' })
  async updateLocation(
    @CurrentStudio() studio: StudioContext,
    @Param('id') locationId: string,
    @Body() dto: UpdateLocationDto,
  ) {
    return this.service.updateLocation(studio, locationId, dto);
  }

  // ============================================
  // CLASS SLOTS
  // ============================================

  @Get('classes')
  @ApiOperation({ summary: 'List class slots' })
  @ApiResponse({ status: 200, description: 'Class slots retrieved' })
  async getClassSlots(
    @CurrentStudio('studioId') studioId: string,
    @Query() query: ClassSlotQueryDto,
  ) {
    return this.service.getClassSlots(studioId, query);
  }

  @Get('classes/:id')
  @ApiOperation({ summary: 'Get class slot detail' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Class slot retrieved' })
  async getClassSlot(
    @CurrentStudio('studioId') studioId: string,
    @Param('id') classSlotId: string,
  ) {
    return this.service.getClassSlot(studioId, classSlotId);
  }

  @Post('classes')
  @ApiOperation({ summary: 'Create class slot' })
  @ApiBody({ type: CreateClassSlotDto })
  @ApiResponse({ status: 201, description: 'Class slot created' })
  async createClassSlot(
    @CurrentStudio() studio: StudioContext,
    @Body() dto: CreateClassSlotDto,
  ) {
    return this.service.createClassSlot(studio, dto);
  }

  @Patch('classes/:id')
  @ApiOperation({ summary: 'Update class slot' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiBody({ type: UpdateClassSlotDto })
  @ApiResponse({ status: 200, description: 'Class slot updated' })
  async updateClassSlot(
    @CurrentStudio() studio: StudioContext,
    @Param('id') classSlotId: string,
    @Body() dto: UpdateClassSlotDto,
  ) {
    return this.service.updateClassSlot(studio, classSlotId, dto);
  }

  @Delete('classes/:id')
  @ApiOperation({ summary: 'Cancel class slot' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Class slot cancelled' })
  async cancelClassSlot(
    @CurrentStudio() studio: StudioContext,
    @Param('id') classSlotId: string,
    @Body('reason') reason?: string,
  ) {
    return this.service.cancelClassSlot(studio, classSlotId, reason);
  }

  // ============================================
  // SETTINGS
  // ============================================

  @Get('settings')
  @ApiOperation({ summary: 'Get settings' })
  @ApiResponse({ status: 200, description: 'Settings retrieved' })
  async getSettings(@CurrentStudio('studioId') studioId: string) {
    return this.service.getSettings(studioId);
  }

  @Patch('settings')
  @ApiOperation({ summary: 'Update settings' })
  @ApiBody({ type: UpdateSettingsDto })
  @ApiResponse({ status: 200, description: 'Settings updated' })
  async updateSettings(
    @CurrentStudio() studio: StudioContext,
    @Body() dto: UpdateSettingsDto,
  ) {
    return this.service.updateSettings(studio, dto);
  }

  // ============================================
  // DASHBOARD
  // ============================================

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard' })
  @ApiResponse({ status: 200, description: 'Dashboard retrieved' })
  async getDashboard(@CurrentStudio('studioId') studioId: string) {
    return this.service.getDashboard(studioId);
  }
}
