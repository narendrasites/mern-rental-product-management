"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ZodType } from "zod";
import { schemaRegistry } from "@/lib/validation/schemaRegistry";
import type { SchemaKey } from "@/lib/validation/schemaRegistry";

export interface SmartFormConfig<T extends ZodType<any>> {
  schema: T;
  defaultValues?: any;
}

// Supports both object config & string key safely
export function useSmartForm<T extends ZodType<any>>(
  config: SmartFormConfig<T> | SchemaKey
) {
  let schema: any;
  let defaultValues: any;

  if (typeof config === "string") {
    const schemaConfig = schemaRegistry[config];

    if (!schemaConfig) {
      throw new Error(`Invalid schema key: ${config}`);
    }

    schema = (schemaConfig as any).schema;

    // ✅ SAFE FIX: support both old & new keys
    defaultValues =
      (schemaConfig as any).defaultValues ??
      (schemaConfig as any).defaults ??
      {};
  } else {
    schema = config.schema;
    defaultValues = config.defaultValues ?? {};
  }

  return useForm({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onChange",
  });
}
