// src/types/member.ts
import { z } from "zod";

const imageUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/uploads/") && val.endsWith(".webp")) return true;
      if (val.startsWith("data:image/webp;base64,")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "กรุณากรอก URL รูปภาพที่ถูกต้อง (http/https) หรืออัปโหลดไฟล์รูปภาพ" }
  )
  .optional()
  .or(z.literal(""));

export const memberSchema = z.object({
  id: z.number().optional(),
  title: z.string().min(1, "กรุณาเลือกคำนำหน้า"),
  firstName: z.string().min(1, "กรุณากรอกชื่อ"),
  lastName: z.string().min(1, "กรุณากรอกนามสกุล"),
  photo1: imageUrlSchema,
  photo2: imageUrlSchema,
  mpId: z.string().optional(),
  politicalParty: z.string().min(1, "กรุณากรอกสังกัดพรรคการเมือง"),
  province: z.string().optional(),
  ministerPosition: z.string().optional(),
  ministry: z.string().optional(),
  workHistory: z.string().min(1, "กรุณากรอกประวัติการทำงาน"),
  achievements: z.string().min(1, "กรุณากรอกผลงานที่ผ่านมา"),
  profileUrl: z.string().url().optional().or(z.literal("")),
});

export type Member = z.infer<typeof memberSchema>;
