import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { Role } from '../generated/prisma';
import { getFirebaseAuth } from '../lib/firebase';
import { supabase } from '../lib/supabase';
import { sendOTPEmail } from './mail.service';

export class AuthService {
  static async register(data: any) {
    const { email, password, fullName, phone, bloodType, role } = data;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    });

    if (existingUser) {
      throw new Error('Email sudah terdaftar');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userRole = (role === 'ADMIN' || role === 'admin') ? Role.ADMIN : Role.USER;

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        password: hashedPassword,
        fullName,
        phone,
        bloodType,
        role: userRole,
        isVerified: false
      }
    });

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await prisma.user.update({
      where: { id: user.id },
      data: { otp, otpExpires }
    });

    // Send OTP Email
    try {
      await sendOTPEmail(normalizedEmail, otp);
    } catch (error) {
      console.error('Failed to send registration OTP email', error);
    }

    return {
      message: 'Registrasi berhasil. Silakan cek email Anda untuk kode verifikasi.',
      email: user.email,
      requiresVerification: true
    };
  }

  static async login(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();

    console.log(`[AuthService] Login attempt for: "${normalizedEmail}"`);

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    });

    if (!user) {
      console.log(`[AuthService] User NOT FOUND: "${normalizedEmail}"`);
      throw new Error('Email atau password salah');
    }

    if (!user.password) {
      console.log(`[AuthService] User has NO password: "${normalizedEmail}"`);
      throw new Error('Email atau password salah');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    console.log(`[AuthService] Password check for "${normalizedEmail}": ${isValidPassword}`);
    
    if (!isValidPassword) {
      throw new Error('Email atau password salah');
    }

    // Generate OTP for Login (2FA)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await prisma.user.update({
      where: { id: user.id },
      data: { otp, otpExpires }
    });

    // Send OTP Email
    try {
      await sendOTPEmail(user.email, otp);
    } catch (error) {
      console.error('Failed to send login OTP email', error);
    }

    return {
      message: 'Kode OTP telah dikirim ke email Anda.',
      email: user.email,
      requiresOTP: true
    };
  }

  static async verifyOTP(email: string, otp: string, type: 'VERIFY' | 'LOGIN' | 'RESET') {
    const user = await prisma.user.findFirst({
      where: {
        email: email.toLowerCase(),
        otp,
        otpExpires: { gt: new Date() }
      }
    });

    if (!user) {
      throw new Error('Kode OTP tidak valid atau sudah kadaluarsa');
    }

    // Clear OTP after success
    const updateData: any = {
      otp: null,
      otpExpires: null
    };

    if (type === 'VERIFY') {
      updateData.isVerified = true;
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData
    });

    const token = this.generateToken(updatedUser);

    return {
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        fullName: updatedUser.fullName,
        role: updatedUser.role
      },
      token
    };
  }

  static async googleLogin(idToken: string) {
    try {
      let email: string | undefined;
      let uid: string | undefined;
      let name: string | undefined;
      let picture: string | undefined;

      // 1. Try Supabase verification first (since user requested Supabase setup)
      if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
        const { data, error } = await supabase.auth.getUser(idToken);
        if (!error && data.user) {
          uid = data.user.id;
          email = data.user.email;
          name = data.user.user_metadata?.full_name || data.user.user_metadata?.name;
          picture = data.user.user_metadata?.avatar_url || data.user.user_metadata?.picture;
          console.log('✅ Token verified via Supabase');
        }
      }

      // 2. Fallback to Firebase if Supabase fails or not configured
      if (!email) {
        const firebaseAuth = getFirebaseAuth();
        if (firebaseAuth) {
          try {
            const decodedToken = await firebaseAuth.verifyIdToken(idToken);
            console.log('Decoded Firebase Token:', decodedToken);
            uid = decodedToken.uid;
            email = decodedToken.email || `google-${uid}@medicare.local`; // Fallback email
            name = decodedToken.name || 'Google User';
            picture = decodedToken.picture;
            console.log('✅ Token verified via Firebase. Email:', email);
          } catch (e: any) {
            console.log('❌ Firebase verification also failed:', e.message);
          }
        }
      }

      if (!email) {
        throw new Error('Gagal memverifikasi token Google. Pastikan SUPABASE_URL dan SUPABASE_ANON_KEY sudah benar di .env');
      }

      const normalizedEmail = email.toLowerCase();

      // 2. Find or Create User
      let user = await prisma.user.findUnique({
        where: { email: normalizedEmail }
      });

      if (!user) {
        user = await prisma.user.create({
          data: {
            email: normalizedEmail,
            fullName: name || 'Google User',
            profileImage: picture,
            googleId: uid,
            isGoogleAccount: true,
            role: Role.USER
          }
        });
        
        // Record registration activity
        try {
          const { LogService } = require('./log.service');
          await LogService.recordLog(user.id, 'REGISTER', 'New user account created via Google');
        } catch (e) {}
      } else {
        // Update existing user with google info if not already set
        if (!user.googleId) {
          user = await prisma.user.update({
            where: { id: user.id },
            data: {
              googleId: uid,
              isGoogleAccount: true,
              profileImage: user.profileImage || picture
            }
          });
        }
      }

      // 3. Generate Backend JWT
      const token = this.generateToken(user);

      // Record login activity
      try {
        const { LogService } = require('./log.service');
        await LogService.recordLog(user.id, 'LOGIN', 'User logged in via Google');
      } catch (e) {}

      return {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          profileImage: user.profileImage
        },
        token
      };
    } catch (error: any) {
      console.error('Google Login Error:', error);
      throw new Error(error.message || 'Gagal login dengan Google');
    }
  }

  private static generateToken(user: any) {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '7d' }
    );
  }

  static async forgotPassword(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    });

    if (!user) {
      throw new Error('Email tidak ditemukan');
    }

    // Generate OTP for Password Reset
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await prisma.user.update({
      where: { id: user.id },
      data: { 
        otp, 
        otpExpires 
      }
    });

    // Send OTP Email
    try {
      await sendOTPEmail(user.email, otp);
    } catch (error) {
      console.error('Failed to send reset OTP email', error);
    }

    return {
      message: 'Kode OTP reset password telah dikirim ke email Anda',
      email: user.email
    };
  }

  static async resetPassword(otp: string, newPassword: string) {
    console.log(`[AuthService] Attempting password reset with OTP: "${otp}"`);
    console.log(`[AuthService] Current time: ${new Date().toISOString()}`);

    const user = await prisma.user.findFirst({
      where: {
        otp,
        otpExpires: { gt: new Date() }
      }
    });

    if (!user) {
      console.log(`[AuthService] Reset FAILED: OTP "${otp}" is invalid or expired.`);
      throw new Error('Kode OTP tidak valid atau sudah kadaluarsa');
    }

    console.log(`[AuthService] Reset SUCCESS for user: ${user.email}`);

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        otp: null,
        otpExpires: null
      }
    });

    return { message: 'Password berhasil diperbarui' };
  }

  static async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        phone: true,
        bloodType: true,
        profileImage: true,
        points: true,
        createdAt: true
      }
    });

    if (!user) {
      throw new Error('User tidak ditemukan');
    }

    return user;
  }

  static async updateProfile(userId: string, data: any) {
    const { email, password, fullName, phone, bloodType, profileImage } = data;
    
    const updateData: any = {
      fullName,
      phone,
      bloodType,
      profileImage
    };

    if (email) {
      updateData.email = email.trim().toLowerCase();
    }

    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    return await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        phone: true,
        bloodType: true,
        profileImage: true,
        points: true,
        createdAt: true
      }
    });
  }

  static async deleteAccount(userId: string) {
    return await prisma.user.delete({
      where: { id: userId }
    });
  }
}
