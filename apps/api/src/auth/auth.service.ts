import { ConflictException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash } from '@node-rs/argon2';
import { isUniqueViolation } from '../database/unique-violation.js';
import { UsersRepository, type User } from '../users/users.repository.js';
import type { RegisterInput } from './auth.schemas.js';
import type { AuthResult, PublicUser } from './auth.types.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly jwt: JwtService,
  ) {}

  async register({ name, email, password }: RegisterInput): Promise<AuthResult> {
    const passwordHash = await hash(password);
    try {
      return await this.signIn(await this.users.create({ name, email, passwordHash }));
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException('This email is already registered');
      throw error;
    }
  }

  private async signIn({ id, name, email, role }: User): Promise<AuthResult> {
    const user: PublicUser = { id, name, email, role };
    return { token: await this.jwt.signAsync({ ...user }), user };
  }
}
