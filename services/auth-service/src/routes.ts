import { Router } from "express";
import { registerSchema,loginSchema, refreshTokenSchema } from "./validation.js";
import { authenticateToken,validateRequest } from "@notes/shared/middleware";
import * as authController from './authController.js';


const router = Router();

router.post(
    "/register",
    validateRequest(registerSchema),
    authController.register
);

router.post(
    "/login",
    validateRequest(loginSchema),
    authController.login
);

router.post(
    "/refresh",
    validateRequest(refreshTokenSchema),
    authController.refreshTokens
);

router.post(
    "/validate",
    authController.validateToken
)

router.post(
    "/logout",
    validateRequest(refreshTokenSchema),
    authController.logout
);


router.delete(
    "/account",
    authenticateToken, 
    authController.deleteAccount
);


export default router;