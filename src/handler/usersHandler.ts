import { z } from "zod";

export const USER_ROLES = ["ADMIN", "CATEGORY MANAGER", "FOOT WORKER", "MAINTAINER"] as const;
export type UserRole = (typeof USER_ROLES)[number];

// Champs communs à la création et à la modification
const baseUserSchema = z.object({
  username: z
    .string({ required_error: "Le nom d'utilisateur est requis" })
    .trim()
    .min(3, "Au moins 3 caractères"),
  first_name: z
    .string({ required_error: "Le prénom est requis" })
    .trim()
    .min(1, "Le prénom est requis"),
  last_name: z
    .string({ required_error: "Le nom est requis" })
    .trim()
    .min(1, "Le nom est requis"),
  email: z
    .string({ required_error: "L'email est requis" })
    .trim()
    .email("Email invalide"),
  phone: z
    .string({ required_error: "Le téléphone est requis" })
    .trim()
    .regex(/^\+?[0-9\s]{8,15}$/, "Numéro de téléphone invalide"),
  role: z.enum(USER_ROLES, {
    errorMap: () => ({ message: "Choisis un rôle" }),
  }),
});

/* ============================
   CRÉATION : mot de passe obligatoire
============================ */

export const createUserSchema = baseUserSchema
  .extend({
    password: z
      .string({ required_error: "Le mot de passe est requis" })
      .min(8, "Au moins 8 caractères"),
    confirmPassword: z.string({ required_error: "Confirme le mot de passe" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas",
  });

/* ============================
   MODIFICATION : mot de passe facultatif
   (vide = on ne le change pas)
============================ */

export const updateUserSchema = baseUserSchema
  .extend({
    password: z.string().optional(),
    confirmPassword: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const password = data.password ?? "";
    const confirm = data.confirmPassword ?? "";

    // Aucun changement de mot de passe : tout est valide
    if (!password && !confirm) return;

    if (password.length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: "Au moins 8 caractères",
      });
    }

    if (password !== confirm) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Les mots de passe ne correspondent pas",
      });
    }
  });

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;