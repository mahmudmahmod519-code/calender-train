import { Request as ExpressRequest } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthController {
    private auth;
    constructor(auth: AuthService);
    login(dto: LoginDto): Promise<{
        user: any;
        token: string;
    }>;
    register(dto: RegisterDto): Promise<{
        user: any;
        token: string;
    }>;
    me(req: ExpressRequest): Express.User | undefined;
}
