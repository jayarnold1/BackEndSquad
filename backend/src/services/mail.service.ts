import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendOTPEmail = async (email: string, otp: string) => {
  const mailOptions = {
    from: `"Medicare Team" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Kode OTP Medicare Anda',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 10px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #7CB7C5;">Verifikasi Keamanan Medicare</h2>
        </div>
        <p>Halo,</p>
        <p>Anda menerima email ini karena ada permintaan verifikasi untuk akun Medicare Anda.</p>
        <div style="background-color: #f9f9f9; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <p style="margin-bottom: 10px; font-size: 14px; color: #666;">Kode OTP Anda adalah:</p>
          <h1 style="color: #7CB7C5; letter-spacing: 8px; font-size: 36px; margin: 0;">${otp}</h1>
        </div>
        <p>Kode ini berlaku selama <strong>10 menit</strong>. Mohon jangan berikan kode ini kepada siapapun demi keamanan akun Anda.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #999; text-align: center;">Ini adalah email otomatis, mohon tidak membalas email ini.</p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};
