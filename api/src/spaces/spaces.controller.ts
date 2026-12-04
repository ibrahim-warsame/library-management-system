import { Controller, Get } from '@nestjs/common';
import { SpacesService } from './spaces.service.js';

@Controller('spaces')
export class SpacesController {
  constructor(private spacesService: SpacesService) {}

  // Public: the booking form needs the list of bookable spaces.
  @Get()
  findAll() {
    return this.spacesService.findAll();
  }
}
