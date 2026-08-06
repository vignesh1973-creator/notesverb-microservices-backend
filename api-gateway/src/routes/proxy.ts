import { Router } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { servicesConfig } from "../config/services.js";



const router = Router();


router.use((req, res, next) => {
    console.log("Gateway Path:", req.originalUrl);
    console.log("Gateway URL :", req.url);
    next();
});


router.use(
    "/api/auth",
    createProxyMiddleware({
        target: servicesConfig.auth.url,
        changeOrigin: true,
        pathRewrite: (path) => {
            console.log("Incoming:", path);

            return "/auth" + path;
        }
    })
);

router.use(
    "/api/users",
    createProxyMiddleware({
        target: servicesConfig.users.url,
        changeOrigin: true,
        pathRewrite: (path) => {
            console.log("Incoming:", path);

            return "/users" + path;
        }
    })
);

router.use(
    "/api/notes",
    createProxyMiddleware({
        target: servicesConfig.notes.url,
        changeOrigin: true,
        pathRewrite: (path) => {
            console.log("Incoming:", path);

            return "/notes" + path;
        }
    })
);


router.use(
    "/api/tags",
    createProxyMiddleware({
        target: servicesConfig.tags.url,
        changeOrigin: true,
        pathRewrite: (path) => {
            console.log("Incoming:", path);

            return "/tags" + path;
        }
    })
);




export default router;