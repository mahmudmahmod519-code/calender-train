import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from '../../database/database.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private db: DatabaseService,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.db.findOne(
      'SELECT id FROM "AdminUser" WHERE email = $1',
      [dto.email],
    );
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.db.findOne(
      `INSERT INTO "AdminUser" (email, name, password)
       VALUES ($1, $2, $3)
       RETURNING id, email, name, "createdAt"`,
      [dto.email, dto.name, passwordHash],
    );

    return { user, token: this.signToken(user.id) };
  }

  async login(dto: LoginDto) {
    const user = await this.db.findOne(
      'SELECT id, email, name, password FROM "AdminUser" WHERE email = $1',
      [dto.email],
    );
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { password: _, ...result } = user;
    return {
      user: result,
      token: this.signToken(result.id),
    };
  }

  async validateUser(email: string, password: string) {
    const user = await this.db.findOne(
      'SELECT id, email, name, password FROM "AdminUser" WHERE email = $1',
      [email],
    );
    if (!user) return null;
    const matches = await bcrypt.compare(password, user.password);
    if (!matches) return null;
    const { password: _, ...result } = user;
    return result;
  }

  private signToken(userId: string): string {
    const payload = { sub: userId };
    return this.jwt.sign(payload, {
      secret: process.env.JWT_SECRET ?? 'dev-secret',
      expiresIn: (process.env.JWT_EXPIRES_IN ?? '7d') as any,
    });
  }
}
