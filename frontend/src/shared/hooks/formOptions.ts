import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";

export function formOptions<S extends z.ZodObject>(schema: S) {
  return {
    resolver: zodResolver(schema),
    mode: "onBlur" as const,
    reValidateMode: "onChange" as const,
  };
}

export function useValidatedForm<S extends z.ZodObject>(schema: S) {
  return useForm(formOptions(schema));
}
