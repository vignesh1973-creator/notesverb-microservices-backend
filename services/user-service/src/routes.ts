import {validateRequest} from '@notes/shared/middleware';
import * as userController from './userController.js';
import {Router} from 'express';
import { updateProfileSchema } from './validation.js';

const router = Router();


router.get("/profile", 
            userController.getProfile);

router.put("/profile",
            validateRequest(updateProfileSchema),
            userController.updateProfile);

router.delete("/profile",
            userController.deleteProfile
)

export default router;