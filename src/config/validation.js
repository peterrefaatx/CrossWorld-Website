import { z } from 'zod';

// Email validation
export const emailSchema = z
  .string()
  .email('صيغة البريد الإلكتروني غير صحيحة')
  .min(5, 'البريد الإلكتروني قصير جداً');

// Phone validation (international format)
export const phoneSchema = z
  .string()
  .optional()
  .refine(
    (val) => !val || /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im.test(val),
    'رقم الهاتف غير صحيح'
  );

// Name validation
export const nameSchema = z
  .string()
  .min(3, 'الاسم قصير جداً')
  .max(100, 'الاسم طويل جداً');

// Message validation
export const messageSchema = z
  .string()
  .min(10, 'الرسالة قصيرة جداً، يرجى التوضيح أكثر')
  .max(5000, 'الرسالة طويلة جداً');

// Contact form schema
export const contactFormSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  service: z.string().optional(),
  message: messageSchema,
});

// Login form schema
export const loginFormSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(6, 'كلمة المرور قصيرة جداً')
    .max(100, 'كلمة المرور طويلة جداً'),
});

// Article form schema
export const articleFormSchema = z.object({
  title: z
    .string()
    .min(5, 'العنوان قصير جداً')
    .max(200, 'العنوان طويل جداً'),
  content: z
    .string()
    .min(50, 'المحتوى قصير جداً')
    .max(50000, 'المحتوى طويل جداً'),
  image: z.string().url('رابط الصورة غير صحيح').optional(),
});

// Testimonial form schema
export const testimonialFormSchema = z.object({
  name: nameSchema,
  country: z.string().optional(),
  text: z
    .string()
    .min(10, 'التقييم قصير جداً')
    .max(1000, 'التقييم طويل جداً'),
  rating: z.number().min(1).max(5).optional(),
});

// Validation error messages
export const VALIDATION_MESSAGES = {
  required: 'هذا الحقل مطلوب',
  email: 'صيغة البريد الإلكتروني غير صحيحة',
  phone: 'رقم الهاتف غير صحيح',
  minLength: (min) => `يجب أن يكون الحد الأدنى ${min} أحرف`,
  maxLength: (max) => `يجب ألا يتجاوز ${max} أحرف`,
  pattern: 'الصيغة غير صحيحة',
  server: 'حدث خطأ في الخادم، يرجى المحاولة لاحقاً',
  network: 'خطأ في الاتصال، يرجى التحقق من الإنترنت',
};

export default {
  contactFormSchema,
  loginFormSchema,
  articleFormSchema,
  testimonialFormSchema,
  VALIDATION_MESSAGES,
};
