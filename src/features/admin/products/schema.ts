import { z } from "zod";

export const productFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "商品名称至少 2 个字符").max(80, "商品名称最多 80 个字符"),
  slug: z
    .string()
    .trim()
    .min(2, "链接至少 2 个字符")
    .max(100, "链接最多 100 个字符")
    .regex(/^[a-z0-9-]+$/, "链接仅支持小写字母、数字和连字符"),
  description: z.string().trim().min(10, "描述至少 10 个字符").max(2000, "描述最多 2000 个字符"),
  price: z
    .number({ message: "请输入价格" })
    .min(0.01, "价格必须大于 0")
    .max(1000000, "价格超出范围"),
  stock: z
    .number({ message: "请输入库存" })
    .int("库存必须为整数")
    .min(0, "库存不能为负数")
    .max(100000, "库存超出范围"),
  imageUrl: z.string().trim().url("请输入有效的图片地址"),
  categoryId: z.string().min(1, "请选择分类"),
  published: z.boolean(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
