import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { sendEmail } from '../config/mailer.js';

const generateCode = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const CODE_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

// POST /auth/register  (multipart with optional 'image')
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: 'Name, email and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      // If they never verified, resend a fresh code so they can complete verification
      if (!existing.isVerified) {
        const code = generateCode();
        existing.verificationCode = code;
        existing.verificationCodeExpires = new Date(Date.now() + CODE_EXPIRY_MS);
        await existing.save();

        await sendEmail(
          existing.email,
          'SoleKart - Verify your email',
          `Welcome back! Your new SoleKart verification code is: ${code}\nThis code expires in 10 minutes.`
        );
        console.log(`[DEV] Verification code for ${existing.email}: ${code}`);

        return res.status(200).json({
          success: true,
          message: 'Account already exists but is not verified. A new verification code has been sent to your email.',
          email: existing.email,
        });
      }

      return res
        .status(400)
        .json({ success: false, message: 'Account already exists with this email. Please login.' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const code = generateCode();

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashed,
      image: req.file ? req.file.path : req.body.image || '',
      isVerified: false,
      verificationCode: code,
      verificationCodeExpires: new Date(Date.now() + CODE_EXPIRY_MS),
    });

    await sendEmail(
      user.email,
      'SoleKart - Verify your email',
      `Welcome to SoleKart!\n\nYour email verification code is: ${code}\nThis code expires in 10 minutes.\n\nEnter this code in the app to activate your account.`
    );
    // Dev fallback so the code is visible even if email fails
    console.log(`[DEV] Verification code for ${user.email}: ${code}`);

    res.status(201).json({
      success: true,
      message: 'Account created! A verification code has been sent to your email.',
      email: user.email,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /auth/verify
export const verify = async (req, res) => {
  try {
    const { email, code } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }
    if (user.isVerified) {
      return res
        .status(200)
        .json({ success: true, message: 'Account already verified' });
    }
    if (!user.verificationCode || user.verificationCode !== String(code || '').trim()) {
      return res
        .status(400)
        .json({ success: false, message: 'Invalid verification code' });
    }
    if (
      user.verificationCodeExpires &&
      user.verificationCodeExpires < new Date()
    ) {
      return res
        .status(400)
        .json({ success: false, message: 'Verification code has expired. Please register again.' });
    }

    user.isVerified = true;
    user.verificationCode = null;
    user.verificationCodeExpires = null;
    await user.save();

    res
      .status(200)
      .json({ success: true, message: 'Email verified! You can now login.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: 'Invalid email or password' });
    }

    const match = await bcrypt.compare(password || '', user.password);
    if (!match) {
      return res
        .status(400)
        .json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email first',
        email: user.email,
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.jwtkey || 'solekart-secret',
      { expiresIn: process.env.jwtexpiry || '1d' }
    );

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role || 'user',
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: 'No account found with this email' });
    }

    const code = generateCode();
    user.resetCode = code;
    user.resetCodeExpires = new Date(Date.now() + CODE_EXPIRY_MS);
    await user.save();

    await sendEmail(
      user.email,
      'SoleKart - Reset your password',
      `You requested to reset your password.\n\nYour password reset code is: ${code}\nThis code expires in 10 minutes.\n\nIf you did not request this, please ignore this email.`
    );
    console.log(`[DEV] Reset code for ${user.email}: ${code}`);

    res.status(200).json({
      success: true,
      message: 'Reset code sent to your email',
      email: user.email,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /auth/reset-password
export const resetPassword = async (req, res) => {
  try {
    const { email, code, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }
    if (!user.resetCode || user.resetCode !== String(code || '').trim()) {
      return res
        .status(400)
        .json({ success: false, message: 'Invalid reset code' });
    }
    if (user.resetCodeExpires && user.resetCodeExpires < new Date()) {
      return res
        .status(400)
        .json({ success: false, message: 'Reset code has expired. Please request a new one.' });
    }
    if (!password || password.length < 6) {
      return res
        .status(400)
        .json({ success: false, message: 'Password must be at least 6 characters' });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetCode = null;
    user.resetCodeExpires = null;
    await user.save();

    res
      .status(200)
      .json({ success: true, message: 'Password reset successfully. You can now login.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
