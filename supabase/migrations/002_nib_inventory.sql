-- Shared nib inventory pool (e.g. 5 F and 5 M nibs shared across Jinhao 82 models)
ALTER TABLE public.pens ADD COLUMN IF NOT EXISTS nib_pool text;

CREATE TABLE IF NOT EXISTS public.nib_inventory (
  id text PRIMARY KEY,
  group_key text NOT NULL,
  nib_size text NOT NULL,
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.nib_inventory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read nib_inventory" ON public.nib_inventory;
CREATE POLICY "Public can read nib_inventory"
  ON public.nib_inventory
  FOR SELECT
  USING (true);
