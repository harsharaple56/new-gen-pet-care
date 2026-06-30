/** Generates a numeric OTP of the given length (default 4 digits). */
export function generateOtp(length = 4): string {
  const min = 10 ** (length - 1);
  const max = 10 ** length - 1;
  return String(Math.floor(min + Math.random() * (max - min + 1)));
}
