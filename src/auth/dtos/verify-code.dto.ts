import {
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

import { VERIFICATION_CODE_LENGTH } from '../constants';

export class VerifyCodeDto {
  @IsNumberString({ no_symbols: true })
  @Length(VERIFICATION_CODE_LENGTH, VERIFICATION_CODE_LENGTH)
  code: string;

  @IsNumber()
  id: number;

  @IsString()
  @IsOptional()
  name?: string;
}
