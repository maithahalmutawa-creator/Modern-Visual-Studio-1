import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase, supabaseConfigurationError } from "@/lib/supabase";

const productSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  category: z.string(),
  price: z.number().nonnegative(),
  image: z.string(),
  description: z.string(),
  note: z.string(),
});
export type Product = z.infer<typeof productSchema>;

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    let controller: AbortController | undefined;
    async function load() {
      controller?.abort();
      const requestController = new AbortController();
      controller = requestController;
      const signal = requestController.signal;
      const timeout = window.setTimeout(() => requestController.abort(), 15000);
      try {
        if (!supabase) throw new Error(supabaseConfigurationError || "Supabase is unavailable.");
        const { data, error: failure } = await supabase.from("products")
          .select("id,name,category,price,image,description,note").order("id").abortSignal(signal);
        if (failure) throw failure;
        const parsed = productSchema.array().parse(data);
        if (active && !signal.aborted) {
          setProducts(parsed);
          setError("");
        }
      } catch {
        if (active && (!signal.aborted || !controller || signal === controller.signal)) {
          setError(supabaseConfigurationError || "We couldn’t load the collection. Please try again.");
        }
      } finally {
        window.clearTimeout(timeout);
        if (active && signal === controller?.signal) setLoading(false);
      }
    }
    void load();
    const refresh = () => { if (document.visibilityState === "visible") void load(); };
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      controller?.abort();
      window.removeEventListener("focus", refresh);
    };
  }, [revision]);

  return { products, loading, error, retry: () => { setLoading(true); setError(""); setRevision((value) => value + 1); } };
}
