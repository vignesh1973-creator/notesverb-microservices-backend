import { AuthTokens, JwtPayload, ServiceError } from '@notes/shared/types';
import prisma from './database.js';
import { createServiceError } from '@notes/shared/utils';
import bcrypt from 'bcryptjs'
import { StringValue } from 'ms';
import jwt, { SignOptions } from 'jsonwebtoken';

export class AuthService {
    private readonly jwtSecret: string;
    private readonly jwtRefreshSecret: string;
    private readonly jwtExpiresIn: string;
    private readonly jwtRefreshExpiresIn: string;
    private readonly bcryptSaltRounds: number;


    constructor() {
        this.jwtSecret = process.env.JWT_SECRET!;
        this.jwtRefreshSecret = process.env.JWT_REFRESH_SECRET!;
        this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || '15m';
        this.jwtRefreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
        this.bcryptSaltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);

        if (!this.jwtSecret || !this.jwtRefreshSecret) {
            throw new Error("JWT secrets are not defined in environment variables");
        }
    }

    async register(email: string, password: string): Promise<void> {

        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            throw createServiceError("User already exists", 409);
        }

        const hashedPassword = await bcrypt.hash(password, this.bcryptSaltRounds);

        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
            }
        });

       
    }


    async login(email: string, password: string): Promise<AuthTokens> {

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            throw createServiceError("Invalid email or password", 401);
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            throw createServiceError("Invalid email or password", 401);
        }

        return this.generateTokens(user.id)
    }

    async logout(refreshToken: string): Promise<void> {
        await prisma.refreshToken.delete({
            where: { token: refreshToken }
        })
    }


    async refreshToken(refreshToken: string): Promise<AuthTokens> {
        try {
            const decoded = jwt.verify(
                refreshToken,
                this.jwtRefreshSecret
            ) as JwtPayload;

            const storedToken = await prisma.refreshToken.findUnique({
                where: { token: refreshToken },
                include: { user: true }
            });

            if (!storedToken || storedToken.expiresAt < new Date()) {
                throw createServiceError("Invaild or expired refresh token", 401);
            }

            if (decoded.userId !== storedToken.user.id) {
                throw createServiceError("Invalid refresh token", 401);
            }

            await prisma.refreshToken.delete({
                where: { id: storedToken.id }
            })

            const tokens = await this.generateTokens(
                storedToken.user.id
            );

            return tokens;
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }

            if(error instanceof jwt.TokenExpiredError){
                throw createServiceError("Refresh token expired",401)
            }

            if(error instanceof jwt.JsonWebTokenError){
                throw createServiceError("Invalid refresh token", 401)
            }
            throw createServiceError("Something went wrong", 500)
        }
    }

    async validateToken(accessToken: string): Promise<JwtPayload> {
        try {
            const decoded = jwt.verify(accessToken, this.jwtSecret) as JwtPayload;

            const user = await prisma.user.findUnique({
                where: { id: decoded.userId }
            });

            if (!user) {
                throw createServiceError("User not found", 404)
            }
            return {
                userId : user.id
            };
        } catch (error) {
            if (error instanceof jwt.JsonWebTokenError) {
                throw createServiceError("Invalid token", 401);
            }
            throw createServiceError("Token validation failed", 500)
        }
    }

    private async generateTokens(userId: string): Promise<AuthTokens> {
        const payload = { userId };

        const accessTokenOptions: SignOptions = {
            expiresIn: this.jwtExpiresIn as StringValue
        };

        const accessToken = jwt.sign(
            payload,
            this.jwtSecret,
            accessTokenOptions
        ) as string;


        const refreshTokenOptions: SignOptions = {
            expiresIn: this.jwtRefreshExpiresIn as StringValue,
        };

        const refreshToken = jwt.sign(
            payload,
            this.jwtRefreshSecret,
            refreshTokenOptions
        ) as string;

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await prisma.refreshToken.create({
            data: {
                userId,
                token: refreshToken,
                expiresAt,
            },
        });

        return {
            accessToken,
            refreshToken
        }
    }


    async deleteUser(userId: string): Promise<void> {
        await prisma.user.delete({
            where: { id: userId }
        })
    }
}