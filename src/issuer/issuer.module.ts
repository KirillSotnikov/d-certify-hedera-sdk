import { Module } from '@nestjs/common';

import { IpfsModule } from '../ipfs/ipfs.module';
import { MailModule } from '../mail/mail.module';
import { UserModule } from '../user/user.module';

import { CustomerController } from './customer.controller';
import { IssuerConfig } from './issuer.config';
import { IssuerController } from './issuer.controller';
import { IssuerListener } from './issuer.listener';
import { IssuerService } from './issuer.service';
import { VerificationController } from './verification.controller';

@Module({
  imports: [UserModule, IpfsModule, MailModule],
  providers: [IssuerService, IssuerListener, IssuerConfig],
  controllers: [IssuerController, CustomerController, VerificationController],
})
export class IssuerModule {}
