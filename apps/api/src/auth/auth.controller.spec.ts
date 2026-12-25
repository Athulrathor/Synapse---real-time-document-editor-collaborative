import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { EmailQueue } from '../jobs/email/email.queue.js';
import { ConfigService } from '@nestjs/config';
import { AppException } from '../common/exceptions/app.exception.js';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { GoogleAuthGuard } from './strategies/google-auth-oauth.guard.js';

describe('AuthController', () => {
  let controller: AuthController;

  const authService = {
    registerUser: vi.fn(),
    verifyEmail: vi.fn(),
    loginUser: vi.fn(),
    refreshToken: vi.fn(),
    logoutCurrentSession: vi.fn(),
    logoutAllSessions: vi.fn(),
    changePassword: vi.fn(),
    forgetPassword: vi.fn(),
    verifyResetPasswordOtp: vi.fn(),
    resetPassword: vi.fn(),
    loginWithGoogle: vi.fn(),
  };

  const emailQueue = {};

  const configService = {
    get: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: EmailQueue, useValue: emailQueue },
        { provide: ConfigService, useValue: configService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: vi.fn(() => true) })
      .overrideGuard(GoogleAuthGuard)
      .useValue({ canActivate: vi.fn(() => true) })
      .compile();

    controller = module.get<AuthController>(AuthController);
  });

  // 1. Register

  it('1. should register a user and pass DTO and avatar to AuthService', async () => {
    const dto = { email: 'test@example.com' };
    const avatar = { originalname: 'avatar.png' };

    authService.registerUser.mockResolvedValue({ id: 'user-1' });

    const result = await controller.register(dto as any, avatar as any);

    expect(authService.registerUser).toHaveBeenCalledWith(dto, avatar);
    expect(result).toEqual({ id: 'user-1' });
  });

  // 2. Verify email

  it('2. should verify email by delegating the DTO to AuthService', async () => {
    const dto = { token: 'verification-token' };

    authService.verifyEmail.mockResolvedValue({ success: true });

    const result = await controller.verifyEmail(dto as any);

    expect(authService.verifyEmail).toHaveBeenCalledWith(dto);
    expect(result).toEqual({ success: true });
  });

  // 3. Login

  it('3. should login successfully and set the refresh token cookie', async () => {
    const dto = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    const req = {
      headers: { 'user-agent': 'Mozilla/5.0 Windows NT 10.0' },
      ip: '127.0.0.1',
    };

    const res = { cookie: vi.fn() };

    const serviceResult = {
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      user: { id: 'user-1', email: dto.email },
    };

    authService.loginUser.mockResolvedValue(serviceResult);

    const result = await controller.login(dto, res as any, req as any);

    expect(authService.loginUser).toHaveBeenCalledWith(
      dto,
      '127.0.0.1',
      req.headers['user-agent'],
      'Windows PC',
    );

    expect(res.cookie).toHaveBeenCalledWith(
      'refresh_token',
      'refresh-token',
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        path: '/api/v1/auth',
      }),
    );

    expect(result).toEqual({
      accessToken: 'access-token',
      user: serviceResult.user,
    });
  });

  it('4. should reject login when AuthService returns no result', async () => {
    const dto = {
      email: 'test@example.com',
      password: 'wrong-password',
    };

    const req = {
      headers: { 'user-agent': 'Android' },
      ip: '127.0.0.1',
    };

    const res = { cookie: vi.fn() };

    authService.loginUser.mockResolvedValue(null);

    await expect(
      controller.login(dto, res as any, req as any),
    ).rejects.toMatchObject({
      status: 401,
      response: {
        error: { code: 'INVALID_CREDENTIALS' },
      },
    });

    expect(res.cookie).not.toHaveBeenCalled();
  });

  // 5. Current user

  it('5. should return the authenticated user profile', () => {
    const user = {
      userId: 'user-1',
      name: 'Athul',
      email: 'test@example.com',
      avatar: 'avatar-url',
    };

    const result = controller.getCurrentUser(user as any);

    expect(result).toEqual({
      user: {
        id: 'user-1',
        name: 'Athul',
        email: 'test@example.com',
        avatar: 'avatar-url',
      },
    });
  });

  // 6–8. Refresh token

  it('6. should refresh tokens using the cookie when available', async () => {
    const req = {
      cookies: { refresh_token: 'cookie-token' },
    };

    const res = { cookie: vi.fn() };

    const serviceResult = {
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
      user: { id: 'user-1' },
    };

    authService.refreshToken.mockResolvedValue(serviceResult);

    const result = await controller.refreshTokens(
      { refreshToken: 'body-token' } as any,
      req as any,
      res as any,
    );

    expect(authService.refreshToken).toHaveBeenCalledWith({
      refreshToken: 'cookie-token',
    });

    expect(res.cookie).toHaveBeenCalledWith(
      'refresh_token',
      'new-refresh-token',
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        path: '/api/v1/auth',
      }),
    );

    expect(result).toEqual({
      accessToken: 'new-access-token',
      user: serviceResult.user,
    });
  });

  it('7. should use the refresh token from the request body when cookie is missing', async () => {
    const req = { cookies: {} };
    const res = { cookie: vi.fn() };

    authService.refreshToken.mockResolvedValue({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
      user: { id: 'user-1' },
    });

    await controller.refreshTokens(
      { refreshToken: 'body-token' } as any,
      req as any,
      res as any,
    );

    expect(authService.refreshToken).toHaveBeenCalledWith({
      refreshToken: 'body-token',
    });
  });

  it('8. should reject refresh when no refresh token is provided', async () => {
    const req = { cookies: {} };
    const res = { cookie: vi.fn() };

    await expect(
      controller.refreshTokens({} as any, req as any, res as any),
    ).rejects.toMatchObject({
      status: 401,
      response: {
        error: { code: 'REFRESH_TOKEN_MISSING' },
      },
    });

    expect(authService.refreshToken).not.toHaveBeenCalled();
    expect(res.cookie).not.toHaveBeenCalled();
  });

  // 9–10. Logout

  it('9. should logout the current session and clear the refresh cookie', async () => {
    const user = {
      userId: 'user-1',
      sessionId: 'session-1',
    };

    const res = { clearCookie: vi.fn() };

    authService.logoutCurrentSession.mockResolvedValue({
      success: true,
    });

    const result = await controller.logout(user as any, res as any);

    expect(authService.logoutCurrentSession).toHaveBeenCalledWith(
      'user-1',
      'session-1',
    );

    expect(res.clearCookie).toHaveBeenCalledWith(
      'refresh_token',
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'none',
        path: '/api/v1/auth',
      }),
    );

    expect(result).toEqual({ success: true });
  });

  it('10. should logout all sessions and clear the refresh cookie', async () => {
    const user = { userId: 'user-1' };
    const res = { clearCookie: vi.fn() };

    authService.logoutAllSessions.mockResolvedValue({
      success: true,
    });

    const result = await controller.logoutAll(user as any, res as any);

    expect(authService.logoutAllSessions).toHaveBeenCalledWith('user-1');

    expect(res.clearCookie).toHaveBeenCalledWith(
      'refresh_token',
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'none',
        path: '/api/v1/auth',
      }),
    );

    expect(result).toEqual({ success: true });
  });

  // 11. Change password

  it('11. should change password and clear the refresh cookie', async () => {
    const user = { userId: 'user-1' };

    const dto = {
      currentPassword: 'OldPassword123!',
      newPassword: 'NewPassword123!',
      confirmPassword: 'NewPassword123!',
    };

    const res = { clearCookie: vi.fn() };

    authService.changePassword.mockResolvedValue(undefined);

    const result = await controller.changePassword(
      user as any,
      dto as any,
      res as any,
    );

    expect(authService.changePassword).toHaveBeenCalledWith('user-1', dto);
    expect(res.clearCookie).toHaveBeenCalledWith(
      'refresh_token',
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'none',
        path: '/api/v1/auth',
      }),
    );

    expect(result).toBeUndefined();
  });

  // 12–14. Password reset

  it('12. should delegate forgot password request to AuthService', async () => {
    const dto = { email: 'test@example.com' };

    authService.forgetPassword.mockResolvedValue(undefined);

    const result = await controller.forgotPassword(dto as any);

    expect(authService.forgetPassword).toHaveBeenCalledWith(dto);
    expect(result).toBeUndefined();
  });

  it('13. should delegate password reset OTP verification to AuthService', async () => {
    const dto = {
      email: 'test@example.com',
      otp: '123456',
    };

    authService.verifyResetPasswordOtp.mockResolvedValue({
      resetToken: 'reset-token',
    });

    const result = await controller.verifyPasswordResetOtp(dto as any);

    expect(authService.verifyResetPasswordOtp).toHaveBeenCalledWith(dto);
    expect(result).toEqual({ resetToken: 'reset-token' });
  });

  it('14. should delegate password reset to AuthService', async () => {
    const dto = {
      resetToken: 'reset-token',
      newPassword: 'NewPassword123!',
      confirmPassword: 'NewPassword123!',
    };

    authService.resetPassword.mockResolvedValue({
      success: true,
    });

    const result = await controller.resetPassword(dto as any);

    expect(authService.resetPassword).toHaveBeenCalledWith(dto);
    expect(result).toEqual({ success: true });
  });

  // 15–18. Google OAuth

  it('15. should reject Google callback when frontend URL is missing', async () => {
    configService.get.mockReturnValue(undefined);

    const req = {
      headers: {},
      user: {},
    };

    const res = {
      cookie: vi.fn(),
      redirect: vi.fn(),
    };

    await expect(
      controller.googleCallback(req as any, res as any),
    ).rejects.toMatchObject({
      status: 500,
      response: {
        error: { code: 'GOOGLE_FAILED' },
      },
    });

    expect(authService.loginWithGoogle).not.toHaveBeenCalled();
    expect(res.redirect).not.toHaveBeenCalled();
  });

  it('16. should complete Google callback successfully', async () => {
    configService.get.mockReturnValue('https://frontend.example.com');

    const req = {
      headers: {
        'user-agent': 'Mozilla/5.0 Windows NT 10.0',
      },
      ip: '127.0.0.1',
      user: {
        id: 'google-1',
        email: 'test@example.com',
      },
    };

    const res = {
      cookie: vi.fn(),
      redirect: vi.fn(),
    };

    authService.loginWithGoogle.mockResolvedValue({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      user: { id: 'user-1' },
    });

    await controller.googleCallback(req as any, res as any);

    expect(authService.loginWithGoogle).toHaveBeenCalledWith(
      req.user,
      '127.0.0.1',
      req.headers['user-agent'],
      'Windows PC',
    );

    expect(res.cookie).toHaveBeenCalledWith(
      'refresh_token',
      'refresh-token',
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        path: '/api/v1/auth',
      }),
    );

    expect(res.redirect).toHaveBeenCalledWith(
      'https://frontend.example.com/google/callback?status=success',
    );
  });

  it('17. should redirect with account link required reason for Google conflict', async () => {
    configService.get.mockReturnValue('https://frontend.example.com');

    const req = {
      headers: {},
      ip: '127.0.0.1',
      user: { id: 'google-1' },
    };

    const res = {
      cookie: vi.fn(),
      redirect: vi.fn(),
    };

    authService.loginWithGoogle.mockRejectedValue(
      new AppException({
        code: 'GOOGLE_ACCOUNT_LINK_REQUIRED',
        message: 'Google account must be linked.',
        status: 409,
      }),
    );

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await controller.googleCallback(req as any, res as any);

    expect(res.redirect).toHaveBeenCalledWith(
      'https://frontend.example.com/google/callback?status=error&reason=google_account_link_required',
    );

    expect(res.cookie).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('18. should redirect with generic error reason when Google login fails', async () => {
    configService.get.mockReturnValue('https://frontend.example.com');

    const req = {
      headers: {},
      ip: '127.0.0.1',
      user: { id: 'google-1' },
    };

    const res = {
      cookie: vi.fn(),
      redirect: vi.fn(),
    };

    authService.loginWithGoogle.mockRejectedValue(
      new Error('Google login failed'),
    );

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await controller.googleCallback(req as any, res as any);

    expect(res.redirect).toHaveBeenCalledWith(
      'https://frontend.example.com/google/callback?status=error&reason=google_login_failed',
    );

    expect(res.cookie).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
