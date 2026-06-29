const { Resend } = require('resend');

class EmailService {
  constructor() {
    this.client = null;
    this.from = process.env.RESEND_FROM || 'noreply@example.com';
    this.frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  }

  _getClient() {
    if (!this.client) {
      const apiKey = process.env.RESEND_API_KEY;
      if (!apiKey) {
        console.warn('RESEND_API_KEY not set — emails will not be sent');
        return null;
      }
      this.client = new Resend(apiKey);
    }
    return this.client;
  }

  async sendPasswordResetEmail(email, token) {
    const client = this._getClient();
    if (!client) {
      console.log(`[EmailService] Would send password reset to ${email} with token ${token}`);
      return { id: 'mock' };
    }

    const resetLink = `${this.frontendUrl}/reset-password?token=${token}`;

    const { data, error } = await client.emails.send({
      from: this.from,
      to: email,
      subject: 'Reset your password',
      html: `
        <p>You requested a password reset.</p>
        <p>Click the link below to reset your password. This link expires in 30 minutes.</p>
        <p><a href="${resetLink}">${resetLink}</a></p>
        <p>If you did not request this, please ignore this email.</p>
      `,
    });

    if (error) {
      console.error('[EmailService] Failed to send email:', error);
      throw new Error('Failed to send reset email');
    }

    return data;
  }
}

module.exports = new EmailService();
