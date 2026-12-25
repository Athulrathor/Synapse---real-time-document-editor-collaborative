import { AuthService } from './auth.service.js';
import { AppException } from '../common/exceptions/app.exception.js';

describe('AuthService', () => {
  let service: AuthService;

  const prismaService = {
    $transaction: vi.fn(),
    googleAccount: {
      findUnique: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  };

  // Mock repositories and services
  const authRepository = {
    create: vi.fn(),
    recordFailedLogin: vi.fn(),
    resetFailedLogins: vi.fn(),
    getTokenVersion: vi.fn(),
    incrementTokenVersion: vi.fn(),
    resetPasswordAndIncrementTokenVersion: vi.fn(),
    findPasswordHash: vi.fn(),
  };

  const userRepository = {
    create: vi.fn(),
    findByEmailWithAuth: vi.fn(),
    findByIdWithAuth: vi.fn(),
    activateUser: vi.fn(),
    findByEmail: vi.fn(),
  };

  const verificationRepository = {
    consumeRedisVerification: vi.fn(),
    createVerification: vi.fn(),
  };

  const passwordService = {
    verify: vi.fn(),
    hash: vi.fn(),
  };

  const tokenService = {
    createRandomUUID: vi.fn(),
    hashToken: vi.fn(),
    generateRandomToken: vi.fn(),
    generateDigitOtp: vi.fn(),
  };

  const jwtService = {
    generateAccessToken: vi.fn(),
    generateRefreshToken: vi.fn(),
    verifyRefreshToken: vi.fn(),
  };

  const sessionRepository = {
    create: vi.fn(),
    findByIdAndUserId: vi.fn(),
    rotateRefreshToken: vi.fn(),
    revokeAllUserSessions: vi.fn(),
  };

  const passwordResetRepository = {
    consume: vi.fn(),
    save: vi.fn(),
    saveResetToken: vi.fn(),
    findUserId: vi.fn(),
    clearFailedAttempts: vi.fn(),
    incrementFailedAttempts: vi.fn(),
    findUserIdResetToken: vi.fn(),
    consumeResetToken: vi.fn(),
  };

  const imagekitService = {
    uploadAvatar: vi.fn(),
    deleteImage: vi.fn(),
  };

  const outboxRepository = {
    create: vi.fn(),
  };

  const encryptionService = {
    encrypt: vi.fn(),
  };

  const loginWithGoogle = vi.fn();

  // Common mock user
  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
    status: 'ACTIVE',
    createdAt: new Date(),
    auth: {
      id: 'auth-123',
      passwordHash: 'hashed-password',
      emailVerified: true,
      lockedUntil: null,
    },
  };

  beforeEach(() => {
    vi.resetAllMocks();

    // Inject dependencies in constructor order
    service = new AuthService(
      authRepository as any,
      verificationRepository as any, // VerificationRepository
      userRepository as any,
      outboxRepository as any, // OutboxRepository
      passwordService as any,
      tokenService as any,
      encryptionService as any, // EncryptionService
      prismaService as any, // PrismaService
      jwtService as any,
      sessionRepository as any,
      passwordResetRepository as any, // PasswordResetRepository
      {} as any, // GoogleAccountRepository
      imagekitService as any, // ImageKitService
      loginWithGoogle as any,
    );
  });

  // Login user
  // TEST 1: Incorrect password
  it('should throw an error when password is incorrect', async () => {
    // ARRANGE
    userRepository.findByEmailWithAuth.mockResolvedValue(mockUser);

    passwordService.verify.mockResolvedValue(false);

    authRepository.recordFailedLogin.mockResolvedValue(undefined);

    // ACT + ASSERT
    await expect(
      service.loginUser(
        {
          email: 'test@example.com',
          password: 'wrong-password',
        },
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toThrow(AppException);

    // ASSERT
    expect(authRepository.recordFailedLogin).toHaveBeenCalledWith('user-123');

    expect(passwordService.verify).toHaveBeenCalledWith(
      'hashed-password',
      'wrong-password',
    );

    expect(sessionRepository.create).not.toHaveBeenCalled();
  });

  // TEST 2: Successful login
  it('should login successfully with correct password', async () => {
    // ARRANGE
    userRepository.findByEmailWithAuth.mockResolvedValue(mockUser);

    passwordService.verify.mockResolvedValue(true);

    tokenService.createRandomUUID.mockResolvedValue('session-123');

    authRepository.getTokenVersion.mockResolvedValue(1);

    jwtService.generateAccessToken.mockResolvedValue('mock-access-token');

    jwtService.generateRefreshToken.mockResolvedValue('mock-refresh-token');

    tokenService.hashToken.mockResolvedValue('hashed-refresh-token');

    sessionRepository.create.mockResolvedValue(undefined);

    authRepository.resetFailedLogins.mockResolvedValue(undefined);

    // ACT
    const result = await service.loginUser(
      {
        email: 'test@example.com',
        password: 'correct-password',
      },
      '127.0.0.1',
      'Mozilla/5.0',
      'Chrome',
    );

    // ASSERT: Returned values
    expect(result.accessToken).toBe('mock-access-token');
    expect(result.refreshToken).toBe('mock-refresh-token');

    expect(result.user.id).toBe('user-123');
    expect(result.user.email).toBe('test@example.com');

    // ASSERT: Password verification
    expect(passwordService.verify).toHaveBeenCalledWith(
      'hashed-password',
      'correct-password',
    );

    // ASSERT: Session creation
    expect(sessionRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'session-123',
        userId: 'user-123',
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0',
        deviceName: 'Chrome',
        refreshTokenHash: 'hashed-refresh-token',
        expiresAt: expect.any(Date),
      }),
    );

    // ASSERT: Failed login attempts reset
    expect(authRepository.resetFailedLogins).toHaveBeenCalledWith('user-123');

    expect(authRepository.recordFailedLogin).not.toHaveBeenCalled();
  });

  // TEST 3: No user
  it('should throw an error when user does not exist', async () => {
    // ARRANGE
    userRepository.findByEmailWithAuth.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(
      service.loginUser(
        {
          email: 'unknown@example.com',
          password: 'some-password',
        },
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toThrow(AppException);

    // ASSERT
    expect(passwordService.verify).not.toHaveBeenCalled();

    expect(authRepository.recordFailedLogin).not.toHaveBeenCalled();
  });

  // TEST 4: User exist but email not verified
  it('should throw an error when email is not verified', async () => {
    // ARRANGE
    userRepository.findByEmailWithAuth.mockResolvedValue({
      ...mockUser,
      status: 'PENDING',
      auth: {
        ...mockUser.auth,
        emailVerified: false,
      },
    });

    // ACT + ASSERT
    await expect(
      service.loginUser(
        {
          email: 'test@example.com',
          password: 'correct-password',
        },
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toThrow(AppException);

    // ASSERT
    expect(passwordService.verify).not.toHaveBeenCalled();
    expect(sessionRepository.create).not.toHaveBeenCalled();
  });

  // TEST 5: User account is suspended or deleted
  it('should throw an error when account is suspended', async () => {
    // ARRANGE
    userRepository.findByEmailWithAuth.mockResolvedValue({
      ...mockUser,
      status: 'SUSPENDED',
    });

    // ACT + ASSERT
    await expect(
      service.loginUser(
        {
          email: 'test@example.com',
          password: 'correct-password',
        },
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toThrow(AppException);

    // ASSERT
    expect(passwordService.verify).not.toHaveBeenCalled();
    expect(sessionRepository.create).not.toHaveBeenCalled();
  });

  //  TEST 6: Google-only test
  it('should throw an error when user has no password hash', async () => {
    // ARRANGE
    userRepository.findByEmailWithAuth.mockResolvedValue({
      ...mockUser,
      auth: {
        ...mockUser.auth,
        passwordHash: null,
      },
    });

    // ACT + ASSERT
    await expect(
      service.loginUser(
        {
          email: 'test@example.com',
          password: 'some-password',
        },
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toThrow(AppException);

    // ASSERT
    expect(passwordService.verify).not.toHaveBeenCalled();
    expect(sessionRepository.create).not.toHaveBeenCalled();
  });

  // TEST 7: Account is locked
  it('should throw an error when account is locked', async () => {
    // ARRANGE
    userRepository.findByEmailWithAuth.mockResolvedValue({
      ...mockUser,
      auth: {
        ...mockUser.auth,
        lockedUntil: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    // ACT + ASSERT
    await expect(
      service.loginUser(
        {
          email: 'test@example.com',
          password: 'correct-password',
        },
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toThrow(AppException);

    // ASSERT
    expect(passwordService.verify).not.toHaveBeenCalled();
    expect(sessionRepository.create).not.toHaveBeenCalled();
  });

  // TEST 8: Email normalizations
  it('should normalize email before searching user', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue(null);

    await expect(
      service.loginUser(
        {
          email: 'TEST@EXAMPLE.COM ',
          password: 'some-password',
        },
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toThrow(AppException);

    expect(userRepository.findByEmailWithAuth).toHaveBeenCalledWith(
      'test@example.com',
    );
  });

  // TEST 9: Invalid verifications
  it('should throw an error for an invalid verification token', async () => {
    tokenService.hashToken.mockResolvedValue('hashed-token');
    verificationRepository.consumeRedisVerification.mockResolvedValue(null);

    await expect(
      service.verifyEmail({ token: 'invalid-token' }),
    ).rejects.toMatchObject({
      response: {
        error: {
          code: 'INVALID_VERIFICATION_TOKEN',
        },
      },
    });

    expect(tokenService.hashToken).toHaveBeenCalledWith('invalid-token');
    expect(
      verificationRepository.consumeRedisVerification,
    ).toHaveBeenCalledWith('hashed-token');
  });

  // Verify email
  // TEST 10: User not found
  it('should throw USER_NOT_FOUND when the user does not exist', async () => {
    tokenService.hashToken.mockResolvedValue('hashed-token');

    verificationRepository.consumeRedisVerification.mockResolvedValue({
      userId: 'user-123',
    });

    prismaService.$transaction.mockImplementation(async (callback) => {
      const tx = {
        user: {
          findUnique: vi.fn().mockResolvedValue(null),
        },
      };

      return callback(tx);
    });

    await expect(
      service.verifyEmail({ token: 'valid-token' }),
    ).rejects.toMatchObject({
      response: {
        error: {
          code: 'USER_NOT_FOUND',
        },
      },
    });
  });

  // TEST 11: Auth record does not exist
  it('should throw USER_AUTH_NOT_FOUND when the user has no auth record', async () => {
    tokenService.hashToken.mockResolvedValue('hashed-token');

    verificationRepository.consumeRedisVerification.mockResolvedValue({
      userId: 'user-123',
    });

    prismaService.$transaction.mockImplementation(async (callback) => {
      const tx = {
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 'user-123',
            auth: null,
          }),
        },
      };

      return callback(tx);
    });

    await expect(
      service.verifyEmail({ token: 'valid-token' }),
    ).rejects.toMatchObject({
      response: {
        error: {
          code: 'USER_AUTH_NOT_FOUND',
        },
      },
    });
  });

  // TEST 12: Email is already verified
  it('should throw EMAIL_ALREADY_VERIFIED when email is already verified', async () => {
    tokenService.hashToken.mockResolvedValue('hashed-token');

    verificationRepository.consumeRedisVerification.mockResolvedValue({
      userId: 'user-123',
    });

    prismaService.$transaction.mockImplementation(async (callback) => {
      const tx = {
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 'user-123',
            auth: {
              emailVerified: true,
            },
          }),
        },
      };

      return callback(tx);
    });

    await expect(
      service.verifyEmail({ token: 'valid-token' }),
    ).rejects.toMatchObject({
      response: {
        error: {
          code: 'EMAIL_ALREADY_VERIFIED',
        },
      },
    });
  });

  // TEST 13: Successful email verification
  it('should verify email successfully', async () => {
    tokenService.hashToken.mockResolvedValue('hashed-token');

    verificationRepository.consumeRedisVerification.mockResolvedValue({
      userId: 'user-123',
    });

    const findUnique = vi.fn().mockResolvedValue({
      id: 'user-123',
      auth: {
        emailVerified: false,
      },
    });

    const update = vi.fn().mockResolvedValue({});
    const activateUser = vi.fn().mockResolvedValue(undefined);

    prismaService.$transaction.mockImplementation(async (callback) => {
      const tx = {
        user: { findUnique },
        userAuth: { update },
      };

      return callback(tx);
    });

    // Note: userRepository must be the same mock object used by AuthService.
    userRepository.activateUser = activateUser;

    await expect(
      service.verifyEmail({ token: 'valid-token' }),
    ).resolves.toBeUndefined();

    expect(update).toHaveBeenCalledWith({
      where: { userId: 'user-123' },
      data: { emailVerified: true },
    });

    expect(activateUser).toHaveBeenCalledWith('user-123', expect.any(Object));
  });

  // Register user
  // TEST 14: User already exist
  it('should throw USER_ALREADY_EXISTS when email is already registered', async () => {
    userRepository.findByEmail.mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
    });

    await expect(
      service.registerUser({
        name: 'Test User',
        email: '  TEST@EXAMPLE.COM  ',
        password: 'Password@123',
      } as any),
    ).rejects.toMatchObject({
      response: {
        error: {
          code: 'USER_ALREADY_EXISTS',
        },
      },
    });

    expect(userRepository.findByEmail).toHaveBeenCalledWith('test@example.com');

    expect(imagekitService.uploadAvatar).not.toHaveBeenCalled();
    expect(passwordService.hash).not.toHaveBeenCalled();
  });

  // TEST 15: Avatar is missing
  it('should throw an error when avatar is missing', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    await expect(
      service.registerUser({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password@123',
      } as any),
    ).rejects.toThrow('error imagekit?.');

    expect(imagekitService.uploadAvatar).not.toHaveBeenCalled();
    expect(passwordService.hash).not.toHaveBeenCalled();
  });

  // TEST 16: Avatar upload failed
  it('should throw an error when avatar upload returns no file ID', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    const avatar = {
      buffer: Buffer.from('fake-image'),
      originalname: 'avatar.png',
    } as Express.Multer.File;

    imagekitService.uploadAvatar.mockResolvedValue({
      fileId: '',
      filePath: '/avatars/test.png',
    });

    await expect(
      service.registerUser(
        {
          name: 'Test User',
          email: 'test@example.com',
          password: 'Password@123',
        } as any,
        avatar,
      ),
    ).rejects.toThrow('Avatar upload did not return a file ID.');

    expect(passwordService.hash).not.toHaveBeenCalled();
  });

  // TEST 17: No file path returned
  it('should throw an error when avatar upload returns no file path', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    const avatar = {
      buffer: Buffer.from('fake-image'),
      originalname: 'avatar.png',
    } as Express.Multer.File;

    imagekitService.uploadAvatar.mockResolvedValue({
      fileId: 'file-123',
      filePath: '',
    });

    await expect(
      service.registerUser(
        {
          name: 'Test User',
          email: 'test@example.com',
          password: 'Password@123',
        } as any,
        avatar,
      ),
    ).rejects.toThrow('Avatar upload did not return a file path.');

    expect(passwordService.hash).not.toHaveBeenCalled();
  });

  // TEST 18: Successful registerations
  it('should register a user successfully', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    const avatar = {
      buffer: Buffer.from('fake-image'),
      originalname: 'avatar.png',
    } as Express.Multer.File;

    imagekitService.uploadAvatar.mockResolvedValue({
      fileId: 'file-123',
      filePath: '/avatars/test.png',
      name: 'avatar.png',
    });

    passwordService.hash.mockResolvedValue('hashed-password');

    tokenService.generateRandomToken.mockResolvedValue('verification-token');
    tokenService.hashToken.mockResolvedValue('hashed-token');

    encryptionService.encrypt.mockResolvedValue('encrypted-token');

    const newUser = {
      id: 'user-123',
      email: 'test@example.com',
      name: 'Test User',
      status: 'PENDING',
    };

    userRepository.create.mockResolvedValue(newUser);
    authRepository.create.mockResolvedValue({});
    outboxRepository.create.mockResolvedValue({});
    verificationRepository.createVerification.mockResolvedValue(true);

    const avatarCreate = vi.fn().mockResolvedValue({});

    prismaService.$transaction.mockImplementation(async (callback) => {
      return callback({
        avatar: {
          create: avatarCreate,
        },
      });
    });

    await expect(
      service.registerUser(
        {
          name: 'Test User',
          email: ' TEST@EXAMPLE.COM ',
          password: 'Password@123',
        } as any,
        avatar,
      ),
    ).resolves.toBeUndefined();

    expect(passwordService.hash).toHaveBeenCalledWith('Password@123');

    expect(userRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'test@example.com',
        name: 'Test User',
        status: 'PENDING',
      }),
      expect.any(Object),
    );

    expect(authRepository.create).toHaveBeenCalled();
    expect(avatarCreate).toHaveBeenCalled();
    expect(outboxRepository.create).toHaveBeenCalled();
    expect(verificationRepository.createVerification).toHaveBeenCalledWith(
      'hashed-token',
      'user-123',
      expect.any(Number),
    );
  });

  //  TEST 19: Verifications token fails
  it('should throw VERIFICATION_TOKEN_CREATION_FAILED when token storage fails', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    const avatar = {
      buffer: Buffer.from('fake-image'),
      originalname: 'avatar.png',
    } as Express.Multer.File;

    imagekitService.uploadAvatar.mockResolvedValue({
      fileId: 'file-123',
      filePath: '/avatars/test.png',
    });

    passwordService.hash.mockResolvedValue('hashed-password');
    tokenService.generateRandomToken.mockResolvedValue('verification-token');
    tokenService.hashToken.mockResolvedValue('hashed-token');
    encryptionService.encrypt.mockResolvedValue('encrypted-token');

    userRepository.create.mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
      name: 'Test User',
    });

    const avatarCreate = vi.fn().mockResolvedValue({});

    prismaService.$transaction.mockImplementation(async (callback) => {
      return callback({
        avatar: { create: avatarCreate },
      });
    });

    verificationRepository.createVerification.mockResolvedValue(false);

    await expect(
      service.registerUser(
        {
          name: 'Test User',
          email: 'test@example.com',
          password: 'Password@123',
        } as any,
        avatar,
      ),
    ).rejects.toMatchObject({
      response: {
        error: {
          code: 'VERIFICATION_TOKEN_CREATION_FAILED',
        },
      },
    });

    expect(verificationRepository.createVerification).toHaveBeenCalled();
  });

  // TEST 20: Database tramsaction failer
  it('should delete uploaded avatar when database transaction fails', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    const avatar = {
      buffer: Buffer.from('fake-image'),
      originalname: 'avatar.png',
    } as Express.Multer.File;

    const dbError = new Error('Database transaction failed');

    imagekitService.uploadAvatar.mockResolvedValue({
      fileId: 'file-123',
      filePath: '/avatars/test.png',
    });

    passwordService.hash.mockResolvedValue('hashed-password');
    tokenService.generateRandomToken.mockResolvedValue('verification-token');
    tokenService.hashToken.mockResolvedValue('hashed-token');
    encryptionService.encrypt.mockResolvedValue('encrypted-token');

    prismaService.$transaction.mockRejectedValue(dbError);

    imagekitService.deleteImage.mockResolvedValue(undefined);

    await expect(
      service.registerUser(
        {
          name: 'Test User',
          email: 'test@example.com',
          password: 'Password@123',
        } as any,
        avatar,
      ),
    ).rejects.toThrow('Database transaction failed');

    expect(imagekitService.deleteImage).toHaveBeenCalledWith('file-123');
  });

  // TEST 21: Avatar upload failed
  it('should stop registration when avatar upload fails', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    const avatar = {
      buffer: Buffer.from('fake-image'),
      originalname: 'avatar.png',
    } as Express.Multer.File;

    imagekitService.uploadAvatar.mockRejectedValue(
      new Error('Image upload failed'),
    );

    await expect(
      service.registerUser(
        {
          name: 'Test User',
          email: 'test@example.com',
          password: 'Password@123',
        } as any,
        avatar,
      ),
    ).rejects.toThrow('Image upload failed');

    expect(passwordService.hash).not.toHaveBeenCalled();
    expect(prismaService.$transaction).not.toHaveBeenCalled();
    expect(imagekitService.deleteImage).not.toHaveBeenCalled();
  });

  // Refresh Token
  // TEST 22: Invalid refresh token claims
  it('should reject refresh tokens with invalid claims', async () => {
    jwtService.verifyRefreshToken.mockResolvedValue({
      sub: 'user-123',
      sessionId: '',
      tokenVersion: 0,
    });

    await expect(
      service.refreshToken({
        refreshToken: 'valid-signature-token',
      } as any),
    ).rejects.toMatchObject({
      response: {
        error: {
          code: 'Invalid_Credential',
        },
      },
      status: 401,
    });

    expect(userRepository.findByIdWithAuth).not.toHaveBeenCalled();
  });

  // TEST 23: User does not exist or is inactive
  it('should reject refresh token when user does not exist', async () => {
    jwtService.verifyRefreshToken.mockResolvedValue({
      sub: 'user-123',
      sessionId: 'session-123',
      tokenVersion: 0,
    });

    userRepository.findByIdWithAuth.mockResolvedValue(null);

    await expect(
      service.refreshToken({
        refreshToken: 'valid-refresh-token',
      } as any),
    ).rejects.toMatchObject({
      response: {
        error: {
          code: 'Invalid_Credential',
        },
      },
      status: 401,
    });

    expect(userRepository.findByIdWithAuth).toHaveBeenCalledWith('user-123');
    expect(authRepository.getTokenVersion).not.toHaveBeenCalled();
  });

  // TEST 24: No auth record
  it('should reject refresh token when user has no auth record', async () => {
    jwtService.verifyRefreshToken.mockResolvedValue({
      sub: 'user-123',
      sessionId: 'session-123',
      tokenVersion: 0,
    });

    userRepository.findByIdWithAuth.mockResolvedValue({
      id: 'user-123',
      auth: null,
      status: 'ACTIVE',
    });

    await expect(
      service.refreshToken({ refreshToken: 'valid-token' } as any),
    ).rejects.toMatchObject({ status: 401 });

    expect(authRepository.getTokenVersion).not.toHaveBeenCalled();
  });

  // TEST 25: Acoount is inactive
  it('should reject refresh token when user is inactive', async () => {
    jwtService.verifyRefreshToken.mockResolvedValue({
      sub: 'user-123',
      sessionId: 'session-123',
      tokenVersion: 0,
    });

    userRepository.findByIdWithAuth.mockResolvedValue({
      id: 'user-123',
      auth: { passwordHash: 'hashed' },
      status: 'SUSPENDED',
    });

    await expect(
      service.refreshToken({ refreshToken: 'valid-token' } as any),
    ).rejects.toMatchObject({ status: 401 });

    expect(authRepository.getTokenVersion).not.toHaveBeenCalled();
  });

  // TEST 26: Token version is miss match
  it('should reject refresh token when token version mismatches', async () => {
    jwtService.verifyRefreshToken.mockResolvedValue({
      sub: 'user-123',
      sessionId: 'session-123',
      tokenVersion: 1,
    });

    userRepository.findByIdWithAuth.mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
      auth: { passwordHash: 'hashed' },
      status: 'ACTIVE',
    });

    authRepository.getTokenVersion.mockResolvedValue(2);

    await expect(
      service.refreshToken({ refreshToken: 'valid-token' } as any),
    ).rejects.toMatchObject({ status: 401 });

    expect(sessionRepository.findByIdAndUserId).not.toHaveBeenCalled();
  });

  // TEST 27: Session does not exist
  it('should reject refresh token when session does not exist', async () => {
    jwtService.verifyRefreshToken.mockResolvedValue({
      sub: 'user-123',
      sessionId: 'session-123',
      tokenVersion: 0,
    });

    userRepository.findByIdWithAuth.mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
      auth: { passwordHash: 'hashed' },
      status: 'ACTIVE',
    });

    authRepository.getTokenVersion.mockResolvedValue(0);
    sessionRepository.findByIdAndUserId.mockResolvedValue(null);

    await expect(
      service.refreshToken({ refreshToken: 'valid-token' } as any),
    ).rejects.toMatchObject({ status: 401 });

    expect(tokenService.hashToken).not.toHaveBeenCalled();
  });

  // TEST 28: Session expired
  it('should reject an expired session', async () => {
    jwtService.verifyRefreshToken.mockResolvedValue({
      sub: 'user-123',
      sessionId: 'session-123',
      tokenVersion: 0,
    });

    userRepository.findByIdWithAuth.mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
      auth: { passwordHash: 'hashed' },
      status: 'ACTIVE',
    });

    authRepository.getTokenVersion.mockResolvedValue(0);

    sessionRepository.findByIdAndUserId.mockResolvedValue({
      id: 'session-123',
      expiresAt: new Date(Date.now() - 1000),
    });

    await expect(
      service.refreshToken({ refreshToken: 'valid-token' } as any),
    ).rejects.toMatchObject({ status: 401 });

    expect(tokenService.hashToken).not.toHaveBeenCalled();
  });

  // TEST 29: Refresh token hash mismatch
  it('should reject refresh token when stored hash does not match', async () => {
    jwtService.verifyRefreshToken.mockResolvedValue({
      sub: 'user-123',
      sessionId: 'session-123',
      tokenVersion: 0,
    });

    userRepository.findByIdWithAuth.mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
      auth: { passwordHash: 'hashed' },
      status: 'ACTIVE',
    });

    authRepository.getTokenVersion.mockResolvedValue(0);

    sessionRepository.findByIdAndUserId.mockResolvedValue({
      id: 'session-123',
      expiresAt: new Date(Date.now() + 60000),
      refreshTokenHash: 'stored-hash',
    });

    tokenService.hashToken.mockResolvedValue('different-hash');

    await expect(
      service.refreshToken({ refreshToken: 'valid-token' } as any),
    ).rejects.toMatchObject({ status: 401 });

    expect(jwtService.generateRefreshToken).not.toHaveBeenCalled();
  });

  // TEST 30: Successfull token rotation
  it('should rotate refresh token successfully', async () => {
    jwtService.verifyRefreshToken.mockResolvedValue({
      sub: 'user-123',
      sessionId: 'session-123',
      tokenVersion: 0,
    });

    userRepository.findByIdWithAuth.mockResolvedValue({
      id: 'user-123',
      name: 'Test User',
      email: 'test@example.com',
      auth: { passwordHash: 'hashed' },
      status: 'ACTIVE',
      avatar: null,
    });

    authRepository.getTokenVersion.mockResolvedValue(0);

    sessionRepository.findByIdAndUserId.mockResolvedValue({
      id: 'session-123',
      expiresAt: new Date(Date.now() + 60000),
      refreshTokenHash: 'old-hash',
    });

    tokenService.hashToken
      .mockResolvedValueOnce('old-hash')
      .mockResolvedValueOnce('new-hash');

    jwtService.generateRefreshToken.mockResolvedValue('new-refresh-token');
    jwtService.generateAccessToken.mockResolvedValue('new-access-token');

    sessionRepository.rotateRefreshToken.mockResolvedValue({ count: 1 });

    const result = await service.refreshToken({
      refreshToken: 'old-refresh-token',
    } as any);

    expect(result.accessToken).toBe('new-access-token');
    expect(result.refreshToken).toBe('new-refresh-token');
    expect(sessionRepository.rotateRefreshToken).toHaveBeenCalledWith(
      'session-123',
      'user-123',
      'old-hash',
      'new-hash',
      expect.any(Date),
    );
  });

  // TEST 31: Concurrent token rotation failer
  it('should reject when refresh token rotation loses a race', async () => {
    jwtService.verifyRefreshToken.mockResolvedValue({
      sub: 'user-123',
      sessionId: 'session-123',
      tokenVersion: 0,
    });

    userRepository.findByIdWithAuth.mockResolvedValue({
      id: 'user-123',
      name: 'Test User',
      email: 'test@example.com',
      auth: { passwordHash: 'hashed' },
      status: 'ACTIVE',
      avatar: null,
    });

    authRepository.getTokenVersion.mockResolvedValue(0);

    sessionRepository.findByIdAndUserId.mockResolvedValue({
      id: 'session-123',
      expiresAt: new Date(Date.now() + 60000),
      refreshTokenHash: 'old-hash',
    });

    tokenService.hashToken
      .mockResolvedValueOnce('old-hash')
      .mockResolvedValueOnce('new-hash');

    jwtService.generateRefreshToken.mockResolvedValue('new-refresh-token');
    jwtService.generateAccessToken.mockResolvedValue('new-access-token');

    sessionRepository.rotateRefreshToken.mockResolvedValue({ count: 0 });

    await expect(
      service.refreshToken({ refreshToken: 'old-refresh-token' } as any),
    ).rejects.toMatchObject({ status: 401 });
  });

  // Logout session
  // TEST 32: Should revoke the current session
  it('should revoke all sessions belonging to the user', async () => {
    authRepository.incrementTokenVersion.mockResolvedValue(undefined);
    sessionRepository.revokeAllUserSessions.mockResolvedValue(undefined);

    await service.logoutAllSessions('user-123');

    expect(sessionRepository.revokeAllUserSessions).toHaveBeenCalledWith(
      'user-123',
    );
  });

  // TEST 33:  Not revoke if token version failed
  it('should not revoke sessions if token version increment fails', async () => {
    authRepository.incrementTokenVersion.mockRejectedValue(
      new Error('Database error'),
    );

    await expect(service.logoutAllSessions('user-123')).rejects.toThrow(
      'Database error',
    );

    expect(sessionRepository.revokeAllUserSessions).not.toHaveBeenCalled();
  });

  // TEST 34: Is incremented before revoking
  it('should increment token version before revoking sessions', async () => {
    const executionOrder: string[] = [];

    authRepository.incrementTokenVersion.mockImplementation(async () => {
      executionOrder.push('increment');
    });

    sessionRepository.revokeAllUserSessions.mockImplementation(async () => {
      executionOrder.push('revoke');
    });

    await service.logoutAllSessions('user-123');

    expect(executionOrder).toEqual(['increment', 'revoke']);
  });

  // TEST 35: Is incremented before revoking
  it('should increment the user token version', async () => {
    authRepository.incrementTokenVersion.mockResolvedValue(undefined);
    sessionRepository.revokeAllUserSessions.mockResolvedValue(undefined);

    await service.logoutAllSessions('user-123');

    expect(authRepository.incrementTokenVersion).toHaveBeenCalledWith(
      'user-123',
    );
  });

  // Forget password
  // Test 36: User does not exist
  it('should return undefined when user does not exist', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue(null);

    const result = await service.forgetPassword({
      email: 'unknown@example.com',
    });

    expect(result).toBeUndefined();
    expect(tokenService.generateDigitOtp).not.toHaveBeenCalled();
  });

  // Test 37: User account is inactive
  it('should return undefined when user account is inactive', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      status: 'SUSPENDED',
    });

    const result = await service.forgetPassword({
      email: 'test@example.com',
    });

    expect(result).toBeUndefined();
    expect(tokenService.generateDigitOtp).not.toHaveBeenCalled();
  });

  // Test 38: Successful password reset request
  it('should generate and store password reset OTP', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      name: 'Test User',
      email: 'test@example.com',
      status: 'ACTIVE',
    });

    tokenService.generateDigitOtp.mockResolvedValue('123456');
    tokenService.hashToken.mockResolvedValue('hashed-otp');
    encryptionService.encrypt.mockResolvedValue('encrypted-otp');
    passwordResetRepository.save.mockResolvedValue(undefined);

    prismaService.$transaction.mockImplementation(async (callback: any) =>
      callback({}),
    );

    const result = await service.forgetPassword({
      email: ' TEST@EXAMPLE.COM ',
    });

    expect(result).toBeDefined();
    expect(tokenService.generateDigitOtp).toHaveBeenCalled();
    expect(tokenService.hashToken).toHaveBeenCalledWith('123456');
    expect(encryptionService.encrypt).toHaveBeenCalledWith('123456');
    expect(passwordResetRepository.save).toHaveBeenCalledWith(
      'hashed-otp',
      'user-123',
      300,
    );
    expect(prismaService.$transaction).toHaveBeenCalled();
  });

  // Test 39: Email queue failure
  it('should clean up OTP and throw an error when email queue fails', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      name: 'Test User',
      email: 'test@example.com',
      status: 'ACTIVE',
    });

    tokenService.generateDigitOtp.mockResolvedValue('123456');
    tokenService.hashToken.mockResolvedValue('hashed-otp');
    encryptionService.encrypt.mockResolvedValue('encrypted-otp');

    passwordResetRepository.save.mockResolvedValue(undefined);
    prismaService.$transaction.mockRejectedValue(
      new Error('Email queue failed'),
    );
    passwordResetRepository.consume.mockResolvedValue(undefined);

    await expect(
      service.forgetPassword({
        email: 'test@example.com',
      }),
    ).rejects.toMatchObject({
      response: {
        error: {
          code: 'EMAIL_QUEUE_ERROR',
        },
      },
    });

    expect(passwordResetRepository.consume).toHaveBeenCalledWith('hashed-otp');
  });

  // Verify reset password otp
  // Test 40: Otp is missing
  it('should reject when OTP is missing', async () => {
    await expect(
      service.verifyResetPasswordOtp({
        email: 'test@example.com',
      }),
    ).rejects.toBeDefined();

    expect(userRepository.findByEmailWithAuth).not.toHaveBeenCalled();
  });

  // Test 41: Otp is invalid
  it('should reject when OTP format is invalid', async () => {
    await expect(
      service.verifyResetPasswordOtp({
        email: 'test@example.com',
        otp: '123',
      }),
    ).rejects.toBeDefined();

    expect(userRepository.findByEmailWithAuth).not.toHaveBeenCalled();
  });

  // Test 42: User does not exist
  it('should reject when user does not exist', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue(null);

    await expect(
      service.verifyResetPasswordOtp({
        email: 'test@example.com',
        otp: '123456',
      }),
    ).rejects.toMatchObject({ status: 401 });

    expect(tokenService.hashToken).not.toHaveBeenCalled();
  });

  // Test 43: Account is inactive
  it('should reject when user account is inactive', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      status: 'SUSPENDED',
    });

    await expect(
      service.verifyResetPasswordOtp({
        email: 'test@example.com',
        otp: '123456',
      }),
    ).rejects.toMatchObject({ status: 401 });

    expect(tokenService.hashToken).not.toHaveBeenCalled();
  });

  // Test 44: when OTP hash is not associated with any user
  it('should reject when OTP hash is not associated with any user', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      status: 'ACTIVE',
    });

    tokenService.hashToken.mockResolvedValue('otp-hash');

    passwordResetRepository.findUserId.mockResolvedValue(null);
    passwordResetRepository.incrementFailedAttempts.mockResolvedValue(1);

    await expect(
      service.verifyResetPasswordOtp({
        email: 'test@example.com',
        otp: '123456',
      }),
    ).rejects.toMatchObject({ status: 401 });

    expect(
      passwordResetRepository.incrementFailedAttempts,
    ).toHaveBeenCalledWith('otp-hash');
  });

  // Test 45: when OTP belongs to a different user
  it('should reject when OTP belongs to a different user', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      status: 'ACTIVE',
    });

    tokenService.hashToken.mockResolvedValue('otp-hash');

    passwordResetRepository.findUserId.mockResolvedValue('another-user');
    passwordResetRepository.incrementFailedAttempts.mockResolvedValue(1);

    await expect(
      service.verifyResetPasswordOtp({
        email: 'test@example.com',
        otp: '123456',
      }),
    ).rejects.toMatchObject({ status: 401 });

    expect(
      passwordResetRepository.incrementFailedAttempts,
    ).toHaveBeenCalledWith('otp-hash');
  });

  // Test 46: consume OTP after five failed verification attempts
  it('should consume OTP after five failed verification attempts', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      status: 'ACTIVE',
    });

    tokenService.hashToken.mockResolvedValue('otp-hash');

    passwordResetRepository.findUserId.mockResolvedValue(null);
    passwordResetRepository.incrementFailedAttempts.mockResolvedValue(5);

    await expect(
      service.verifyResetPasswordOtp({
        email: 'test@example.com',
        otp: '123456',
      }),
    ).rejects.toMatchObject({ status: 401 });

    expect(passwordResetRepository.consume).toHaveBeenCalledWith('otp-hash');

    expect(passwordResetRepository.clearFailedAttempts).toHaveBeenCalledWith(
      'otp-hash',
    );
  });

  // Test 47: successfully verify OTP and generate a reset token
  it('should successfully verify OTP and generate a reset token', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      status: 'ACTIVE',
    });

    tokenService.hashToken
      .mockResolvedValueOnce('otp-hash')
      .mockResolvedValueOnce('reset-token-hash');

    passwordResetRepository.findUserId.mockResolvedValue('user-123');
    passwordResetRepository.consume.mockResolvedValue('user-123');

    tokenService.createRandomUUID.mockResolvedValue('reset-token');

    passwordResetRepository.saveResetToken.mockResolvedValue(undefined);

    const result = await service.verifyResetPasswordOtp({
      email: 'test@example.com',
      otp: '123456',
    });

    expect(result).toEqual({ resetToken: 'reset-token' });

    expect(passwordResetRepository.consume).toHaveBeenCalledWith('otp-hash');

    expect(passwordResetRepository.clearFailedAttempts).toHaveBeenCalledWith(
      'otp-hash',
    );

    expect(passwordResetRepository.saveResetToken).toHaveBeenCalledWith(
      'reset-token-hash',
      'user-123',
      600,
    );
  });

  // Test 48: when OTP has already been consumed
  it('should reject when OTP has already been consumed', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      status: 'ACTIVE',
    });

    tokenService.hashToken.mockResolvedValue('otp-hash');
    passwordResetRepository.findUserId.mockResolvedValue('user-123');
    passwordResetRepository.consume.mockResolvedValue(null);

    await expect(
      service.verifyResetPasswordOtp({
        email: 'test@example.com',
        otp: '123456',
      }),
    ).rejects.toMatchObject({ status: 401 });

    expect(passwordResetRepository.clearFailedAttempts).not.toHaveBeenCalled();
    expect(tokenService.createRandomUUID).not.toHaveBeenCalled();
  });

  // Test 49: when consumed OTP belongs to a different user
  it('should reject when consumed OTP belongs to a different user', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      status: 'ACTIVE',
    });

    tokenService.hashToken.mockResolvedValue('otp-hash');
    passwordResetRepository.findUserId.mockResolvedValue('user-123');
    passwordResetRepository.consume.mockResolvedValue('another-user');

    await expect(
      service.verifyResetPasswordOtp({
        email: 'test@example.com',
        otp: '123456',
      }),
    ).rejects.toMatchObject({ status: 401 });

    expect(tokenService.createRandomUUID).not.toHaveBeenCalled();
  });

  // Test 50: when reset token generation fails
  it('should propagate error when reset token generation fails', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      status: 'ACTIVE',
    });

    tokenService.hashToken.mockResolvedValue('otp-hash');
    passwordResetRepository.findUserId.mockResolvedValue('user-123');
    passwordResetRepository.consume.mockResolvedValue('user-123');

    passwordResetRepository.clearFailedAttempts.mockResolvedValue(undefined);
    tokenService.createRandomUUID.mockRejectedValue(
      new Error('Token generation failed'),
    );

    await expect(
      service.verifyResetPasswordOtp({
        email: 'test@example.com',
        otp: '123456',
      }),
    ).rejects.toThrow('Token generation failed');

    expect(passwordResetRepository.clearFailedAttempts).toHaveBeenCalledWith(
      'otp-hash',
    );
  });

  // Test 51: when reset token storage fails
  it('should propagate error when reset token storage fails', async () => {
    userRepository.findByEmailWithAuth.mockResolvedValue({
      id: 'user-123',
      status: 'ACTIVE',
    });

    tokenService.hashToken
      .mockResolvedValueOnce('otp-hash')
      .mockResolvedValueOnce('reset-token-hash');

    passwordResetRepository.findUserId.mockResolvedValue('user-123');
    passwordResetRepository.consume.mockResolvedValue('user-123');
    passwordResetRepository.clearFailedAttempts.mockResolvedValue(undefined);

    tokenService.createRandomUUID.mockResolvedValue('reset-token');

    passwordResetRepository.saveResetToken.mockRejectedValue(
      new Error('Reset token storage failed'),
    );

    await expect(
      service.verifyResetPasswordOtp({
        email: 'test@example.com',
        otp: '123456',
      }),
    ).rejects.toThrow('Reset token storage failed');
  });

  // Reset password
  // Test 52: when passwords do not match
  it('should reject when passwords do not match', async () => {
    await expect(
      service.resetPassword({
        resetToken: 'reset-token',
        newPassword: 'Password123!',
        confirmPassword: 'Different123!',
      }),
    ).rejects.toMatchObject({ status: 400 });

    expect(tokenService.hashToken).not.toHaveBeenCalled();
  });

  // Test 53: when reset token is invalid or expired
  it('should reject when reset token is invalid or expired', async () => {
    tokenService.hashToken.mockResolvedValue('token-hash');
    passwordResetRepository.findUserIdResetToken.mockResolvedValue(null);

    await expect(
      service.resetPassword({
        resetToken: 'invalid-token',
        newPassword: 'Password123!',
        confirmPassword: 'Password123!',
      }),
    ).rejects.toMatchObject({ status: 400 });

    expect(passwordService.hash).not.toHaveBeenCalled();
    expect(
      authRepository.resetPasswordAndIncrementTokenVersion,
    ).not.toHaveBeenCalled();
  });

  // Test 54: successfully reset password and revoke existing sessions
  it('should successfully reset password and revoke existing sessions', async () => {
    tokenService.hashToken.mockResolvedValue('token-hash');

    passwordResetRepository.findUserIdResetToken.mockResolvedValue('user-123');

    passwordService.hash.mockResolvedValue('new-password-hash');

    authRepository.resetPasswordAndIncrementTokenVersion.mockResolvedValue({
      userId: 'user-123',
      tokenVersion: 2,
    });

    passwordResetRepository.consumeResetToken.mockResolvedValue('user-123');

    sessionRepository.revokeAllUserSessions.mockResolvedValue(undefined);

    await expect(
      service.resetPassword({
        resetToken: 'reset-token',
        newPassword: 'Password123!',
        confirmPassword: 'Password123!',
      }),
    ).resolves.toBeUndefined();

    expect(
      authRepository.resetPasswordAndIncrementTokenVersion,
    ).toHaveBeenCalledWith('user-123', 'new-password-hash');

    expect(passwordResetRepository.consumeResetToken).toHaveBeenCalledWith(
      'token-hash',
    );

    expect(sessionRepository.revokeAllUserSessions).toHaveBeenCalledWith(
      'user-123',
    );
  });

  // Test 55: consume reset token when password update fails
  it('should not consume reset token when password update fails', async () => {
    tokenService.hashToken.mockResolvedValue('token-hash');

    passwordResetRepository.findUserIdResetToken.mockResolvedValue('user-123');

    passwordService.hash.mockResolvedValue('new-password-hash');

    authRepository.resetPasswordAndIncrementTokenVersion.mockRejectedValue(
      new Error('Database update failed'),
    );

    await expect(
      service.resetPassword({
        resetToken: 'reset-token',
        newPassword: 'Password123!',
        confirmPassword: 'Password123!',
      }),
    ).rejects.toThrow('Database update failed');

    expect(passwordResetRepository.consumeResetToken).not.toHaveBeenCalled();

    expect(sessionRepository.revokeAllUserSessions).not.toHaveBeenCalled();
  });

  // Test 56: when password hashing fails
  it('should propagate error when password hashing fails', async () => {
    tokenService.hashToken.mockResolvedValue('token-hash');
    passwordResetRepository.findUserIdResetToken.mockResolvedValue('user-123');

    passwordService.hash.mockRejectedValue(
      new Error('Password hashing failed'),
    );

    await expect(
      service.resetPassword({
        resetToken: 'reset-token',
        newPassword: 'Password123!',
        confirmPassword: 'Password123!',
      }),
    ).rejects.toThrow('Password hashing failed');

    expect(
      authRepository.resetPasswordAndIncrementTokenVersion,
    ).not.toHaveBeenCalled();
  });

  // Test 57: hash the new password before updating the database
  it('should hash the new password before updating the database', async () => {
    tokenService.hashToken.mockResolvedValue('token-hash');
    passwordResetRepository.findUserIdResetToken.mockResolvedValue('user-123');

    passwordService.hash.mockResolvedValue('hashed-password');

    authRepository.resetPasswordAndIncrementTokenVersion.mockResolvedValue({
      userId: 'user-123',
      tokenVersion: 2,
    });

    passwordResetRepository.consumeResetToken.mockResolvedValue('user-123');
    sessionRepository.revokeAllUserSessions.mockResolvedValue(undefined);

    await service.resetPassword({
      resetToken: 'reset-token',
      newPassword: 'Password123!',
      confirmPassword: 'Password123!',
    });

    expect(passwordService.hash).toHaveBeenCalledWith('Password123!');

    expect(
      authRepository.resetPasswordAndIncrementTokenVersion,
    ).toHaveBeenCalledWith('user-123', 'hashed-password');
  });

  // Test 58: when reset token consumption fails
  it('should propagate error when reset token consumption fails', async () => {
    tokenService.hashToken.mockResolvedValue('token-hash');
    passwordResetRepository.findUserIdResetToken.mockResolvedValue('user-123');

    passwordService.hash.mockResolvedValue('hashed-password');

    authRepository.resetPasswordAndIncrementTokenVersion.mockResolvedValue({
      userId: 'user-123',
      tokenVersion: 2,
    });

    passwordResetRepository.consumeResetToken.mockRejectedValue(
      new Error('Token consumption failed'),
    );

    await expect(
      service.resetPassword({
        resetToken: 'reset-token',
        newPassword: 'Password123!',
        confirmPassword: 'Password123!',
      }),
    ).rejects.toThrow('Token consumption failed');

    expect(sessionRepository.revokeAllUserSessions).not.toHaveBeenCalled();
  });

  // Test 59: when session revocation fails
  it('should propagate error when session revocation fails', async () => {
    tokenService.hashToken.mockResolvedValue('token-hash');
    passwordResetRepository.findUserIdResetToken.mockResolvedValue('user-123');

    passwordService.hash.mockResolvedValue('hashed-password');

    authRepository.resetPasswordAndIncrementTokenVersion.mockResolvedValue({
      userId: 'user-123',
      tokenVersion: 2,
    });

    passwordResetRepository.consumeResetToken.mockResolvedValue('user-123');

    sessionRepository.revokeAllUserSessions.mockRejectedValue(
      new Error('Session revocation failed'),
    );

    await expect(
      service.resetPassword({
        resetToken: 'reset-token',
        newPassword: 'Password123!',
        confirmPassword: 'Password123!',
      }),
    ).rejects.toThrow('Session revocation failed');

    expect(passwordResetRepository.consumeResetToken).toHaveBeenCalledWith(
      'token-hash',
    );
  });

  // Changes password
  // Test 60: when new password and confirmation do not match.
  it('60. should reject when new password and confirmation do not match', async () => {
    await expect(
      service.changePassword('user-123', {
        currentPassword: 'OldPassword@123',
        newPassword: 'NewPassword@123',
        confirmPassword: 'DifferentPassword@123',
      }),
    ).rejects.toMatchObject({
      response: {
        error: { code: 'PASSWORD_MISMATCH' },
      },
      status: 400,
    });

    expect(authRepository.findPasswordHash).not.toHaveBeenCalled();
  });

  // Test 61: when new password equals current password.
  it('61. should reject when new password is the same as current password', async () => {
    await expect(
      service.changePassword('user-123', {
        currentPassword: 'SamePassword@123',
        newPassword: 'SamePassword@123',
        confirmPassword: 'SamePassword@123',
      }),
    ).rejects.toMatchObject({
      response: {
        error: { code: 'SAME_PASSWORD' },
      },
      status: 400,
    });

    expect(authRepository.findPasswordHash).not.toHaveBeenCalled();
  });

  // Test 62: when user has no password configured.
  it('62. should reject when user has no password configured', async () => {
    authRepository.findPasswordHash.mockResolvedValue(null);

    await expect(
      service.changePassword('user-123', {
        currentPassword: 'OldPassword@123',
        newPassword: 'NewPassword@123',
        confirmPassword: 'NewPassword@123',
      }),
    ).rejects.toMatchObject({
      response: {
        error: { code: 'PASSWORD_NOT_CONFIGURED' },
      },
      status: 400,
    });

    expect(passwordService.verify).not.toHaveBeenCalled();
  });

  // Test 63: when current password is incorrect.
  it('63. should reject when current password is incorrect', async () => {
    authRepository.findPasswordHash.mockResolvedValue('existing-hash');
    passwordService.verify.mockResolvedValue(false);

    await expect(
      service.changePassword('user-123', {
        currentPassword: 'WrongPassword@123',
        newPassword: 'NewPassword@123',
        confirmPassword: 'NewPassword@123',
      }),
    ).rejects.toMatchObject({
      response: {
        error: { code: 'INVALID_CURRENT_PASSWORD' },
      },
      status: 401,
    });

    expect(passwordService.hash).not.toHaveBeenCalled();
    expect(
      authRepository.resetPasswordAndIncrementTokenVersion,
    ).not.toHaveBeenCalled();
  });

  // Test 64: Successfully change password.
  it('64. should change password successfully', async () => {
    authRepository.findPasswordHash.mockResolvedValue('old-hash');
    passwordService.verify.mockResolvedValue(true);
    passwordService.hash.mockResolvedValue('new-hash');

    authRepository.resetPasswordAndIncrementTokenVersion.mockResolvedValueOnce(
      undefined,
    );

    sessionRepository.revokeAllUserSessions.mockResolvedValueOnce(undefined);

    await expect(
      service.changePassword('user-123', {
        currentPassword: 'OldPassword@123',
        newPassword: 'NewPassword@123',
        confirmPassword: 'NewPassword@123',
      }),
    ).resolves.toBeUndefined();

    expect(
      authRepository.resetPasswordAndIncrementTokenVersion,
    ).toHaveBeenCalledWith('user-123', 'new-hash');

    expect(sessionRepository.revokeAllUserSessions).toHaveBeenCalledWith(
      'user-123',
    );
  });

  // Test 65: Verify the current password before hashing the new password.
  it('65. should verify current password before hashing the new password', async () => {
    authRepository.findPasswordHash.mockResolvedValue('old-hash');
    passwordService.verify.mockResolvedValue(true);
    passwordService.hash.mockResolvedValue('new-hash');

    await service.changePassword('user-123', {
      currentPassword: 'OldPassword@123',
      newPassword: 'NewPassword@123',
      confirmPassword: 'NewPassword@123',
    });

    expect(passwordService.verify).toHaveBeenCalledWith(
      'old-hash',
      'OldPassword@123',
    );

    expect(passwordService.hash).toHaveBeenCalledWith('NewPassword@123');
  });

  // Test 66: Do not revoke sessions if password update fails.
  it('66. should not revoke sessions when password update fails', async () => {
    authRepository.findPasswordHash.mockResolvedValue('old-hash');
    passwordService.verify.mockResolvedValue(true);
    passwordService.hash.mockResolvedValue('new-hash');

    sessionRepository.revokeAllUserSessions.mockResolvedValueOnce(undefined);

    authRepository.resetPasswordAndIncrementTokenVersion.mockRejectedValue(
      new Error('Database error'),
    );

    await expect(
      service.changePassword('user-123', {
        currentPassword: 'OldPassword@123',
        newPassword: 'NewPassword@123',
        confirmPassword: 'NewPassword@123',
      }),
    ).rejects.toThrow('Database error');

    expect(sessionRepository.revokeAllUserSessions).not.toHaveBeenCalled();
  });

  // Test 67: Propagate session revocation errors.
  it('67. should propagate error when session revocation fails', async () => {
    authRepository.findPasswordHash.mockResolvedValue('old-hash');
    passwordService.verify.mockResolvedValue(true);
    passwordService.hash.mockResolvedValue('new-hash');

    sessionRepository.revokeAllUserSessions.mockRejectedValue(
      new Error('Session revocation failed'),
    );

    authRepository.resetPasswordAndIncrementTokenVersion.mockResolvedValueOnce(
      undefined,
    );

    await expect(
      service.changePassword('user-123', {
        currentPassword: 'OldPassword@123',
        newPassword: 'NewPassword@123',
        confirmPassword: 'NewPassword@123',
      }),
    ).rejects.toThrow('Session revocation failed');

    expect(
      authRepository.resetPasswordAndIncrementTokenVersion,
    ).toHaveBeenCalled();
  });

  // Login with Google
  // TEST 68: Invalid Google profile
  it('68. should reject an invalid Google profile', async () => {
    await expect(
      service.loginWithGoogle(
        {
          googleId: 'google-123',
          email: 'test@example.com',
          emailVerified: false,
        } as any,
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toMatchObject({
      response: {
        error: { code: 'INVALID_GOOGLE_PROFILE' },
      },
      status: 401,
    });

    expect(prismaService.googleAccount.findUnique).not.toHaveBeenCalled();
    expect(sessionRepository.create).not.toHaveBeenCalled();
  });

  // TEST 69: Existing linked Google account
  it('69. should login successfully with an existing linked Google account', async () => {
    prismaService.googleAccount.findUnique.mockResolvedValue({
      user: mockUser,
    });

    tokenService.createRandomUUID.mockResolvedValue('session-123');
    authRepository.getTokenVersion.mockResolvedValue(1);
    jwtService.generateAccessToken.mockResolvedValue('access-token');
    jwtService.generateRefreshToken.mockResolvedValue('refresh-token');
    tokenService.hashToken.mockResolvedValue('hashed-refresh-token');
    sessionRepository.create.mockResolvedValue(undefined);

    const result = await service.loginWithGoogle(
      {
        googleId: 'google-123',
        email: 'test@example.com',
        emailVerified: true,
      } as any,
      '127.0.0.1',
      'Mozilla/5.0',
      'Chrome',
    );

    expect(result.accessToken).toBe('access-token');
    expect(result.refreshToken).toBe('refresh-token');
    expect(result.user.id).toBe('user-123');

    expect(prismaService.googleAccount.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { googleId: 'google-123' },
      }),
    );

    expect(sessionRepository.create).toHaveBeenCalled();
  });

  // TEST 70: Linked Google account is inactive
  it('70. should reject login when linked Google account is inactive', async () => {
    prismaService.googleAccount.findUnique.mockResolvedValue({
      user: {
        ...mockUser,
        status: 'SUSPENDED',
      },
    });

    await expect(
      service.loginWithGoogle(
        {
          googleId: 'google-123',
          email: 'test@example.com',
          emailVerified: true,
        } as any,
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toMatchObject({
      response: {
        error: { code: 'ACCOUNT_INACTIVE' },
      },
      status: 403,
    });

    expect(sessionRepository.create).not.toHaveBeenCalled();
  });

  // TEST 71: Existing email is not linked to Google
  it('71. should reject when an existing email is not linked to Google', async () => {
    prismaService.googleAccount.findUnique.mockResolvedValue(null);
    prismaService.user.findUnique.mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
    });

    await expect(
      service.loginWithGoogle(
        {
          googleId: 'google-123',
          email: 'test@example.com',
          emailVerified: true,
        } as any,
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toMatchObject({
      response: {
        error: { code: 'GOOGLE_ACCOUNT_LINK_REQUIRED' },
      },
      status: 409,
    });

    expect(prismaService.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'test@example.com' },
    });

    expect(sessionRepository.create).not.toHaveBeenCalled();
  });

  // TEST 72: Create a new user successfully
  it('72. should create a new user successfully', async () => {
    const createdGoogleUser = {
      ...mockUser,
      email: 'newuser@example.com',
      name: 'New User',
      status: 'ACTIVE',
      auth: {
        ...mockUser.auth,
        emailVerified: true,
        passwordHash: null,
      },
      avatar: null,
      googleAccount: {
        googleId: 'google-123',
        email: 'newuser@example.com',
        emailVerified: true,
      },
    };

    const createUser = vi.fn().mockResolvedValue(createdGoogleUser);

    prismaService.googleAccount.findUnique.mockResolvedValue(null);
    prismaService.user.findUnique.mockResolvedValue(null);

    prismaService.$transaction.mockImplementation(async (callback: any) =>
      callback({
        user: { create: createUser },
      }),
    );

    // Reuse token, JWT, and session mock setup from Test 69.

    const result = await service.loginWithGoogle(
      {
        googleId: 'google-123',
        email: 'newuser@example.com',
        name: 'New User',
        emailVerified: true,
      } as any,
      'ip',
      'os',
      'device',
    );

    expect(createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'newuser@example.com',
          name: 'New User',
          status: 'ACTIVE',
        }),
      }),
    );

    expect(result.user.email).toBe('newuser@example.com');
  });

  // TEST 73: Normalize google email
  it('73. should normalize the Google email', async () => {
    const createdGoogleUser = {
      ...mockUser,
      email: 'test@example.com',
      auth: { ...mockUser.auth, emailVerified: true },
      avatar: null,
      googleAccount: {
        googleId: 'google-123',
        email: 'test@example.com',
        emailVerified: true,
      },
    };

    const createUser = vi.fn().mockResolvedValue(createdGoogleUser);

    prismaService.googleAccount.findUnique.mockResolvedValue(null);
    prismaService.user.findUnique.mockResolvedValue(null);

    prismaService.$transaction.mockImplementation(async (callback: any) =>
      callback({
        user: { create: createUser },
      }),
    );

    // Configure the same token, JWT, and session mocks used in Test 72.

    await service.loginWithGoogle(
      {
        googleId: 'google-123',
        email: '  TEST@EXAMPLE.COM  ',
        emailVerified: true,
      } as any,
      'ip',
      'os',
      'device',
    );

    expect(createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'test@example.com',
        }),
      }),
    );
  });

  // TEST 74: Google email prefix if name is missong
  it('74. should use the email prefix when Google name is missing', async () => {
    const createdGoogleUser = {
      ...mockUser,
      email: 'newuser@example.com',
      name: 'newuser',
      auth: {
        ...mockUser.auth,
        emailVerified: true,
        passwordHash: null,
      },
      avatar: null,
      googleAccount: {
        googleId: 'google-123',
        email: 'newuser@example.com',
        emailVerified: true,
      },
    };

    const createUser = vi.fn().mockResolvedValue(createdGoogleUser);

    prismaService.googleAccount.findUnique.mockResolvedValue(null);
    prismaService.user.findUnique.mockResolvedValue(null);

    prismaService.$transaction.mockImplementation(async (callback: any) =>
      callback({
        user: { create: createUser },
      }),
    );

    // Reuse token, JWT, and session mock setup from Test 69.

    await service.loginWithGoogle(
      {
        googleId: 'google-123',
        email: 'newuser@example.com',
        emailVerified: true,
      } as any,
      'ip',
      'os',
      'device',
    );

    expect(createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: 'newuser',
        }),
      }),
    );
  });

  // TEST 75: Create a new user successfully with out avatar
  it('75. should create the user without an avatar when no avatar URL is provided', async () => {
    const createdGoogleUser = {
      ...mockUser,
      email: 'newuser@example.com',
      auth: {
        ...mockUser.auth,
        emailVerified: true,
        passwordHash: null,
      },
      avatar: null,
      googleAccount: {
        googleId: 'google-123',
        email: 'newuser@example.com',
        emailVerified: true,
      },
    };

    const createUser = vi.fn().mockResolvedValue(createdGoogleUser);

    prismaService.googleAccount.findUnique.mockResolvedValue(null);
    prismaService.user.findUnique.mockResolvedValue(null);

    prismaService.$transaction.mockImplementation(async (callback: any) =>
      callback({
        user: { create: createUser },
      }),
    );

    // Reuse token, JWT, and session mock setup from Test 69.

    await service.loginWithGoogle(
      {
        googleId: 'google-123',
        email: 'newuser@example.com',
        name: 'New User',
        emailVerified: true,
      } as any,
      'ip',
      'os',
      'device',
    );

    const createUserData = createUser.mock.calls[0][0].data;

    expect(createUserData).not.toHaveProperty('avatar');
  });

  // TEST 76: Unverified google email
  it('76. should reject when Google email is not verified', async () => {
    await expect(
      service.loginWithGoogle(
        {
          googleId: 'google-123',
          email: 'test@example.com',
          emailVerified: false,
        } as any,
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toMatchObject({
      response: {
        error: { code: 'INVALID_GOOGLE_PROFILE' },
      },
      status: 401,
    });

    expect(prismaService.googleAccount.findUnique).not.toHaveBeenCalled();
  });

  // TEST 77: Google id is missing
  it('77. should reject when Google ID is missing', async () => {
    await expect(
      service.loginWithGoogle(
        {
          email: 'test@example.com',
          emailVerified: true,
        } as any,
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toMatchObject({
      response: {
        error: { code: 'INVALID_GOOGLE_PROFILE' },
      },
      status: 401,
    });

    expect(prismaService.googleAccount.findUnique).not.toHaveBeenCalled();
  });

  // TEST 78: Google email is missing
  it('78. should reject when Google email is missing', async () => {
    await expect(
      service.loginWithGoogle(
        {
          googleId: 'google-123',
          emailVerified: true,
        } as any,
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toMatchObject({
      response: {
        error: { code: 'INVALID_GOOGLE_PROFILE' },
      },
      status: 401,
    });

    expect(prismaService.googleAccount.findUnique).not.toHaveBeenCalled();
  });

  // TEST 79: Account with google email already exist
  it('79. should reject when an account with the Google email already exists', async () => {
    prismaService.googleAccount.findUnique.mockResolvedValue(null);

    prismaService.user.findUnique.mockResolvedValue({
      id: 'existing-user-123',
      email: 'test@example.com',
      status: 'ACTIVE',
    });

    await expect(
      service.loginWithGoogle(
        {
          googleId: 'google-123',
          email: 'test@example.com',
          emailVerified: true,
        } as any,
        '127.0.0.1',
        'Mozilla/5.0',
        'Chrome',
      ),
    ).rejects.toMatchObject({
      response: {
        error: { code: 'GOOGLE_ACCOUNT_LINK_REQUIRED' },
      },
      status: 409,
    });

    expect(prismaService.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'test@example.com' },
    });

    expect(sessionRepository.create).not.toHaveBeenCalled();
  });
});
