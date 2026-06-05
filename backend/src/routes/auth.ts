import { Router } from 'express';
import { asyncHandler, createError } from '../middleware/errorHandler.js';
import { authenticate } from '../middleware/auth.js';
import { 
  login, 
  refreshToken, 
  logout, 
  getCurrentUser, 
  changePassword,
  initializeUsers 
} from '../services/authService.js';

const router = Router();

// 初始化用户密码哈希
initializeUsers().catch(console.error);

// 登录（无需认证）
router.post('/login', asyncHandler(login));

// 刷新 Token（无需认证）
router.post('/refresh', asyncHandler(refreshToken));

// 登出（需要认证）
router.post('/logout', authenticate, asyncHandler(logout));

// 获取当前用户信息（需要认证）
router.get('/me', authenticate, asyncHandler(getCurrentUser));

// 修改密码（需要认证）
router.post('/password', authenticate, asyncHandler(changePassword));

export { router as authRoutes };
