import { Module } from '@nestjs/common';
import { StudioManagementController } from './studio-management.controller.js';
import { StudioManagementService } from './studio-management.service.js';
import { StudioStaffGuard } from './guards/index.js';
@Module({
  imports: [],
  controllers: [StudioManagementController],
  providers: [StudioManagementService, StudioStaffGuard],
  exports: [StudioManagementService],
})
export class StudioManagementModule {}
