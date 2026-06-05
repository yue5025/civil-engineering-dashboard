import { type ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';

/**
 * 权限守卫 - 仅在用户有指定权限时渲染子元素
 */
export function Can({
  permission,
  permissions,
  role,
  fallback = null,
  children,
}: {
  /** 单个权限 */
  permission?: string;
  /** 多个权限（满足任一即可） */
  permissions?: string[];
  /** 指定角色 */
  role?: string;
  /** 无权限时显示的内容 */
  fallback?: ReactNode;
  children: ReactNode;
}) {
  const { user, hasPermission, hasRole } = useAuth();

  if (!user) return <>{fallback}</>;

  if (role && !hasRole(role)) return <>{fallback}</>;

  if (permission && !hasPermission(permission)) return <>{fallback}</>;

  if (permissions && !permissions.some((p) => hasPermission(p))) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

/**
 * 权限按钮 - 无权限时禁用按钮
 */
export function CanButton({
  permission,
  children,
  ...props
}: {
  permission: string;
  children: ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { hasPermission } = useAuth();
  const disabled = !hasPermission(permission);

  return (
    <button disabled={disabled || props.disabled} {...props}>
      {children}
    </button>
  );
}
