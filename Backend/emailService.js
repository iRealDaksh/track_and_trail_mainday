import nodemailer from 'nodemailer';

// Email configuration (using Gmail for demo - in production, use proper SMTP)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
    }
});

// Test email configuration
transporter.verify((error, success) => {
    if (error) {
        console.log('⚠️ Email service not configured properly:', error.message);
        console.log('📧 To enable email notifications, set EMAIL_USER and EMAIL_PASS environment variables');
    } else {
        console.log('✅ Email service ready');
    }
});

// Generate OTP
export function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP email
export async function sendOTPEmail(email, touristIdHash, otp) {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER || 'your-email@gmail.com',
            to: email,
            subject: 'Your Digital Tourist ID - OTP Code',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                        <h1 style="margin: 0; font-size: 28px;">🏛️ Digital Tourist ID</h1>
                        <p style="margin: 10px 0 0 0; opacity: 0.9;">Your secure travel companion</p>
                    </div>
                    
                    <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
                        <h2 style="color: #333; margin-bottom: 20px;">Welcome to Digital Tourist ID Platform!</h2>
                        
                        <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
                            Your Digital Tourist ID has been successfully created. Use the following credentials to access your account:
                        </p>
                        
                        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
                            <h3 style="color: #333; margin-bottom: 15px;">🔐 Your Login Credentials</h3>
                            <p style="margin: 8px 0;"><strong>Tourist ID:</strong> <code style="background: #f1f3f4; padding: 4px 8px; border-radius: 4px;">${touristIdHash}</code></p>
                            <p style="margin: 8px 0;"><strong>OTP Code:</strong> <code style="background: #e8f5e8; padding: 4px 8px; border-radius: 4px; color: #2e7d32; font-weight: bold;">${otp}</code></p>
                        </div>
                        
                        <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin: 20px 0;">
                            <h4 style="color: #856404; margin-bottom: 10px;">⚠️ Important Security Notes:</h4>
                            <ul style="color: #856404; margin: 0; padding-left: 20px;">
                                <li>Your OTP is valid for 24 hours</li>
                                <li>Keep your Tourist ID and OTP secure</li>
                                <li>Do not share these credentials with anyone</li>
                                <li>Contact support if you need a new OTP</li>
                            </ul>
                        </div>
                        
                        <div style="text-align: center; margin-top: 30px;">
                            <a href="http://localhost:3000" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                                Access Your Dashboard
                            </a>
                        </div>
                        
                        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; text-align: center; color: #6c757d; font-size: 14px;">
                            <p>This is an automated message. Please do not reply to this email.</p>
                            <p>© 2024 Digital Tourist ID Platform. All rights reserved.</p>
                        </div>
                    </div>
                </div>
            `
        };

        const result = await transporter.sendMail(mailOptions);
        console.log('✅ OTP email sent successfully:', result.messageId);
        return { success: true, messageId: result.messageId };
    } catch (error) {
        console.error('❌ Error sending OTP email:', error);
        return { success: false, error: error.message };
    }
}

// Send verification email
export async function sendVerificationEmail(email, touristIdHash, qrCodeData) {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER || 'your-email@gmail.com',
            to: email,
            subject: 'Digital Tourist ID - Verification QR Code',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                        <h1 style="margin: 0; font-size: 28px;">🏛️ Digital Tourist ID</h1>
                        <p style="margin: 10px 0 0 0; opacity: 0.9;">Verification QR Code</p>
                    </div>
                    
                    <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
                        <h2 style="color: #333; margin-bottom: 20px;">Your Verification QR Code</h2>
                        
                        <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
                            Your Digital Tourist ID has been verified and is ready for use. Present this QR code at checkpoints for verification.
                        </p>
                        
                        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; border: 2px solid #667eea;">
                            <h3 style="color: #333; margin-bottom: 15px;">📱 Your QR Code</h3>
                            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 15px 0;">
                                <p style="font-family: monospace; font-size: 12px; word-break: break-all; color: #666;">
                                    ${qrCodeData}
                                </p>
                            </div>
                            <p style="color: #666; font-size: 14px; margin-top: 15px;">
                                Show this QR code to authorities for verification
                            </p>
                        </div>
                        
                        <div style="background: #d1ecf1; border: 1px solid #bee5eb; padding: 15px; border-radius: 8px; margin: 20px 0;">
                            <h4 style="color: #0c5460; margin-bottom: 10px;">ℹ️ How to Use:</h4>
                            <ul style="color: #0c5460; margin: 0; padding-left: 20px;">
                                <li>Present this QR code at airport checkpoints</li>
                                <li>Show to hotel staff for check-in verification</li>
                                <li>Use at tourist attractions for entry</li>
                                <li>Keep this email accessible during your travel</li>
                            </ul>
                        </div>
                        
                        <div style="text-align: center; margin-top: 30px;">
                            <a href="http://localhost:3000" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                                Access Your Dashboard
                            </a>
                        </div>
                    </div>
                </div>
            `
        };

        const result = await transporter.sendMail(mailOptions);
        console.log('✅ Verification email sent successfully:', result.messageId);
        return { success: true, messageId: result.messageId };
    } catch (error) {
        console.error('❌ Error sending verification email:', error);
        return { success: false, error: error.message };
    }
}

// Test email configuration
export async function testEmailConfiguration() {
    try {
        await transporter.verify();
        console.log('✅ Email configuration is valid');
        return { success: true };
    } catch (error) {
        console.error('❌ Email configuration error:', error);
        return { success: false, error: error.message };
    }
}
