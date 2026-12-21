import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address").min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "Please enter your full name (at least 2 characters)")
      .max(80, "Name is too long"),
    email: z.string().email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[a-zA-Z]/, "Password must include a letter")
      .regex(/[0-9]/, "Password must include a number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    acceptTerms: z.boolean().refine((v) => v === true, {
      message: "Please accept the Demo Mode terms to continue",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  phone: z.string().max(32).optional().default(""),
  location: z.string().max(120).optional().default(""),
  bio: z.string().max(400, "Bio must be under 400 characters").optional().default(""),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const investmentCheckoutSchema = z.object({
  propertyId: z.string().min(1),
  mode: z.enum(["FRACTIONAL", "FULL"]),
  shares: z.coerce.number().int().min(1).optional(),
  confirmDemo: z.literal(true, {
    errorMap: () => ({ message: "Please confirm you understand this is a simulated investment" }),
  }),
  confirmDocs: z.boolean().refine(Boolean, {
    message: "Please confirm you reviewed the property overview",
  }),
});

export const propertyFormSchema = z.object({
  title: z.string().min(4, "Title must be at least 4 characters").max(90),
  tagline: z.string().min(8, "Add a short tagline (min 8 characters)").max(140),
  city: z.string().min(2, "City is required"),
  state: z.string().min(1, "State / region is required"),
  country: z.string().min(2, "Country is required"),
  address: z.string().min(4, "Street address is required"),
  type: z.enum(["APARTMENT", "VILLA", "PENTHOUSE", "TOWNHOUSE", "COMMERCIAL"]),
  price: z.coerce.number().min(50000, "Minimum asset price is $50,000").max(50000000),
  sharePrice: z.coerce.number().min(10, "Share price must be at least $10").max(1000000),
  expectedYield: z.coerce.number().min(1, "Yield must be at least 1%").max(25),
  appreciationRate: z.coerce.number().min(0).max(30),
  minShares: z.coerce.number().int().min(1).max(100000),
  fractionalAvailable: z.boolean(),
  featured: z.boolean(),
  bedrooms: z.coerce.number().int().min(0).max(20),
  bathrooms: z.coerce.number().int().min(0).max(30),
  areaSqft: z.coerce.number().int().min(200).max(2000000),
  occupancyRate: z.coerce.number().min(0).max(100),
  yearBuilt: z.coerce.number().int().min(1800).max(2030),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  description: z.string().min(30, "Description should be at least 30 characters"),
  highlights: z.string().min(3, "Enter highlights separated by commas"),
  imagePreset: z.string().min(1),
  customImageUrl: z.string().optional().default(""),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type PropertyFormValues = z.infer<typeof propertyFormSchema>;
