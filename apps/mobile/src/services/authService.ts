// Mobile Authentication Facade — Phone + OTP Only (email auth removed from Android app)
export {
  formatIndianE164,
  getCurrentSession,
  isValidIndianMobile,
  logoutUser,
  maskIndianPhone,
  sanitizeIndianPhoneDigits,
  sendPhoneOtp,
  subscribeAuthStateChange,
  verifyPhoneOtp,
  type AuthResult,
} from './phoneAuthService';
