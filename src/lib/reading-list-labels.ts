import type { Priority } from "@/generated/prisma/enums";

export const priorityLabels: Record<Priority, string> = {
  high: "высокий",
  normal: "обычный",
  low: "низкий",
};
