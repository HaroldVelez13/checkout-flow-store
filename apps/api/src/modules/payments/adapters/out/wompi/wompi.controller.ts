import {
  Controller,
  Get,
  Inject,
  InternalServerErrorException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { WompiMerchantsService } from './wompi-merchants.service.js';

@ApiTags('wompi')
@Controller('wompi')
export class WompiController {
  constructor(
    @Inject(WompiMerchantsService)
    private readonly wompiMerchantsService: WompiMerchantsService,
  ) {}

  @Get('acceptance-token')
  @ApiOperation({ summary: 'Get Wompi acceptance token' })
  @ApiResponse({
    status: 200,
    description: 'Acceptance token retrieved successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getAcceptanceToken() {
    const result = await this.wompiMerchantsService.getAcceptanceToken();
    if (result.isErr()) {
      throw new InternalServerErrorException(result.error.message);
    }
    return {
      acceptance_token: result.value.acceptance_token,
      permalink: result.value.presigned_acceptance,
    };
  }
}
