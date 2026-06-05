import type { Request, Response } from 'express';
import { 
  generateAccessToken, 
  generateRefreshToken,
  verifyRefreshToken,
  hashPassword, 
  verifyPassword,
  generateTokenId,
  type AccessTokenPayload,
  type RefreshTokenPayload 
} from '../utils/jwt.js';

// Mock 用户数据（实际应从数据库读取）
const users = new Map([
  ['admin', {
    id: 'user-001',
    username: 'admin',
    passwordHash: '', // 需要初始化
    role: 'admin',
    permissions: [
      'project:create', 'project:edit', 'project:delete', 'project:view',
      'equipment:create', 'equipment:edit', 'equipment:delete', 'equipment:view',
      'personnel:create', 'personnel:edit', 'personnel:delete', 'personnel:view',
      'safety:create', 'safety:edit', 'safety:delete', 'safety:view',
      'document:create', 'document:edit', 'document:delete', 'document:view',
      'analytics:view',
      'user:create', 'user:edit', 'user:delete', 'user:view',
      'role:create', 'role:edit', 'role:delete', 'role:view',
    ]
  }],
  ['manager', {
    id: 'user-002',
    username: 'manager',
    passwordHash: '',
    role: 'project_manager',
    permissions: [
      'project:view', 'project:edit',
      'equipment:view',
      'personnel:view',
      'safety:view', 'safety:edit',
      'document:view', 'document:create',
      'analytics:view',
    ]
  }],
  ['user', {
    id: 'user-003',
    username: 'user',
    passwordHash: '',
    role: 'engineer',
    permissions: [
      'project:view',
      'equipment:view',
      'personnel:view',
      'safety:view', 'safety:create',
      'document:view',
    ]
  }],
]);

// Token 黑名单（已登出的 Token）
const tokenBlacklist = new Set<string>();

/**
 * 初始化用户密码哈希
 */
export async function initializeUsers(): Promise<void> {
  for (const user of users.values()) {
    if (!user.passwordHash) {
      // 所有用户密码都是 'password123'
      user.passwordHash = await hashPassword('password123');
    }
  }
}

/**
 * 登录
 */
export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({ 
        success: false, 
        error: '用户名和密码不能为空' 
      });
      return;
    }

    const user = users.get(username);
    if (!user) {
      res.status(401).json({ 
        success: false, 
        error: '用户名或密码错误' 
      });
      return;
    }

    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({ 
        success: false, 
        error: '用户名或密码错误' 
      });
      return;
    }

    // 生成 Token
    const accessTokenPayload: AccessTokenPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
      permissions: user.permissions,
    };

    const tokenId = generateTokenId();
    const refreshTokenPayload: RefreshTokenPayload = {
      userId: user.id,
      tokenId,
    };

    const accessToken = generateAccessToken(accessTokenPayload);
    const refreshToken = generateRefreshToken(refreshTokenPayload);

    // 返回 Token
    res.status(200).json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          displayName: username === 'admin' ? '系统管理员' : username === 'manager' ? '项目经理' : '工程师',
        },
      },
      meta: {
        expiresIn: 900, // 15分钟
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ 
      success: false, 
      error: '服务器错误' 
    });
  }
}

/**
 * 刷新 Token
 */
export function refreshToken(req: Request, res: Response): void {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      res.status(400).json({ 
        success: false, 
        error: '需要提供 refreshToken' 
      });
      return;
    }

    // 检查 Token 是否在黑名单中
    if (tokenBlacklist.has(token)) {
      res.status(401).json({ 
        success: false, 
        error: 'Token 已被吊销' 
      });
      return;
    }

    const payload = verifyRefreshToken(token);
    if (!payload) {
      res.status(401).json({ 
        success: false, 
        error: 'Token 无效或已过期' 
      });
      return;
    }

    // 查找用户并重新生成 Access Token
    let userData = null;
    for (const user of users.values()) {
      if (user.id === payload.userId) {
        userData = user;
        break;
      }
    }

    if (!userData) {
      res.status(401).json({ 
        success: false, 
        error: '用户不存在' 
      });
      return;
    }

    const accessTokenPayload: AccessTokenPayload = {
      userId: userData.id,
      username: userData.username,
      role: userData.role,
      permissions: userData.permissions,
    };

    const newAccessToken = generateAccessToken(accessTokenPayload);

    res.status(200).json({
      success: true,
      data: {
        accessToken: newAccessToken,
      },
      meta: {
        expiresIn: 900,
      }
    });
  } catch (error) {
    console.error('刷新 Token 错误:', error);
    res.status(500).json({ 
      success: false, 
      error: '服务器错误' 
    });
  }
}

/**
 * 登出
 */
export function logout(req: Request, res: Response): void {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      tokenBlacklist.add(token);
    }

    res.status(200).json({
      success: true,
      message: '登出成功'
    });
  } catch (error) {
    console.error('登出错误:', error);
    res.status(500).json({ 
      success: false, 
      error: '服务器错误' 
    });
  }
}

/**
 * 获取当前用户信息
 */
export function getCurrentUser(req: Request, res: Response): void {
  try {
    if (!req.user) {
      res.status(401).json({ 
        success: false, 
        error: '未登录' 
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        userId: req.user.userId,
        username: req.user.username,
        role: req.user.role,
        permissions: req.user.permissions,
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ 
      success: false, 
      error: '服务器错误' 
    });
  }
}

/**
 * 修改密码
 */
export async function changePassword(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ 
        success: false, 
        error: '未登录' 
      });
      return;
    }

    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      res.status(400).json({ 
        success: false, 
        error: '旧密码和新密码不能为空' 
      });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({ 
        success: false, 
        error: '新密码至少需要 6 个字符' 
      });
      return;
    }

    // 查找用户
    let user = null;
    for (const u of users.values()) {
      if (u.id === req.user.userId) {
        user = u;
        break;
      }
    }

    if (!user) {
      res.status(404).json({ 
        success: false, 
        error: '用户不存在' 
      });
      return;
    }

    // 验证旧密码
    const isPasswordValid = await verifyPassword(oldPassword, user.passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({ 
        success: false, 
        error: '旧密码错误' 
      });
      return;
    }

    // 更新密码
    user.passwordHash = await hashPassword(newPassword);

    res.status(200).json({
      success: true,
      message: '密码修改成功'
    });
  } catch (error) {
    console.error('修改密码错误:', error);
    res.status(500).json({ 
      success: false, 
      error: '服务器错误' 
    });
  }
}
