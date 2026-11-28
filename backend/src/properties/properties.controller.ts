import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PropertiesService } from './properties.service.js';
import { CreatePropertyDto } from './dto/create-property.dto.js';
import { UpdatePropertyDto } from './dto/update-property.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RoleName } from '../common/enums/role-name.enum.js';

interface RequestUser {
  user: {
    userId: number;
    email: string;
    role: RoleName;
  };
}

@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.LANDLORD, RoleName.ADMIN)
  create(
    @Body() createPropertyDto: CreatePropertyDto,
    @Req() request: RequestUser,
  ) {
    return this.propertiesService.create(
      createPropertyDto,
      request.user.userId,
    );
  }

  @Get()
  findAll(
    @Query('maxDistance') maxDistance?: string,
    @Query('maxPrice') maxPrice?: string,
  ) {
    const filters: {
      maxDistance?: number;
      maxPrice?: number;
    } = {};

    if (maxDistance !== undefined) {
      const distance = Number(maxDistance);

      if (isNaN(distance)) {
        throw new BadRequestException(
          'maxDistance debe ser un número',
        );
      }

      filters.maxDistance = distance;
    }

    if (maxPrice !== undefined) {
      const price = Number(maxPrice);

      if (isNaN(price)) {
        throw new BadRequestException(
          'maxPrice debe ser un número',
        );
      }

      filters.maxPrice = price;
    }

    return this.propertiesService.findAll(filters);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.LANDLORD, RoleName.ADMIN)
  findMyProperties(@Req() request: RequestUser) {
    return this.propertiesService.findByLandlord(
      request.user.userId,
      request.user.role,
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.propertiesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.LANDLORD, RoleName.ADMIN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePropertyDto: UpdatePropertyDto,
    @Req() request: RequestUser,
  ) {
    return this.propertiesService.update(
      id,
      updatePropertyDto,
      request.user.userId,
      request.user.role,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.LANDLORD, RoleName.ADMIN)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: RequestUser,
  ) {
    return this.propertiesService.remove(
      id,
      request.user.userId,
      request.user.role,
    );
  }
}