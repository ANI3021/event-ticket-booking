import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { UsersRepository } from '../users/users.repository.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { jwtSecret } from './jwt-secret.js';

@Module({
  imports: [JwtModule.registerAsync({ useFactory: () => ({ secret: jwtSecret(), signOptions: { expiresIn: '8h' } }) })],
  controllers: [AuthController],
  providers: [AuthService, UsersRepository],
})
export class AuthModule {}
