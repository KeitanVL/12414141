// 📧 Email Service - Unified Email Sending
// PRIORITY: Database Config → Environment Variables → Replit OAuth (disabled due to connection issues)
// All environments use outlook-email-vm.ts which checks database first

import {
  sendEmailVM as sendEmail,
  sendWelcomeEmailVM as sendWelcomeEmail,
  sendOrderConfirmationEmailVM as sendOrderConfirmationEmail,
  sendAnvisaUpdateEmailVM as sendAnvisaUpdateEmail,
  sendVerificationEmailVM as sendVerificationEmail
} from './outlook-email-vm.js';

console.log('📧 Email Service: Usando configuração do banco de dados (/admin/email-config)');

// Export unified functions that use database config
export { 
  sendEmail, 
  sendWelcomeEmail, 
  sendOrderConfirmationEmail, 
  sendAnvisaUpdateEmail, 
  sendVerificationEmail 
};
