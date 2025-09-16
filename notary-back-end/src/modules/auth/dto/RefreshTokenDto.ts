import { ApiProperty } from '@nestjs/swagger';
import { IsJWT, IsOptional } from 'class-validator';

export class RefreshTokenPayload {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR...', nullable: true })
  @IsOptional()
  @IsJWT()
  refreshToken?: string;
}
