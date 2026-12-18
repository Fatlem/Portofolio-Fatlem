import { useEffect, useRef, useState, type FormEvent } from "react";
import type { z } from "zod";
import { fieldErrors } from "../../shared/schema";
import { ApiError } from "./api";
import { useUi } from "./ui";

/** State form + validasi zod yang sama dengan server + peringatan bila ada perubahan yang belum disimpan. */
export function useForm(schema: z.ZodTypeAny, initial: Record<string, unknown>, save: (data: unknown) => Promise<void>) {
  const { toast } = useUi();
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (k: string, v: unknown) => {
    setValues((o) => ({ ...o, [k]: v }));
    setDirty(true);
    setErrors((o) => Object.fromEntries(Object.entries(o).filter(([x]) => x !== k && !x.startsWith(`${k}.`))));
  };
  const show = (e: Record<string, string>) => {
    setErrors(e);
    const first = Object.keys(e)[0]?.split(".")[0];
    requestAnimationFrame(() => {
      const el = form.current?.querySelector(`[data-field="${first}"]`);
      el?.scrollIntoView({ block: "center" });
      el?.querySelector<HTMLElement>("input,textarea,select")?.focus({ preventScroll: true });
    });
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(values);
    if (!r.success) {
      show(fieldErrors(r.error));
      return toast("Periksa lagi isian yang ditandai.", true);
    }
    setErrors({});
    setBusy(true);
    try {
      await save(r.data);
      setDirty(false);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) show(err.fields);
      toast((err as Error).message, true);
    } finally {
      setBusy(false);
    }
  };
  return { form, values, set, setValues, errors, busy, dirty, submit };
}
