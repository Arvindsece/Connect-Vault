import crypto from 'crypto';
import bcrypt from 'bcryptjs';

export const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

export const hashOTP = async (otp) => {
  return bcrypt.hash(otp, 10);
};

export const verifyOTP = async (otp, hash) => {
  return bcrypt.compare(otp, hash);
};

