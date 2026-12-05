// Supabase Edge Function: admin-api
// Verifies KoriFilmsControl superadmin JWT against bkubdcfhgivgmckblsyt.supabase.co
// before allowing full CRUD on public.pens, reading public.orders, or uploading to pen-media.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const KFC_AUTH_URL = 'https://bkubdcfhgivgmckblsyt.supabase.co/auth/v1/user';
const KFC_API_KEY = 'sb_publishable_5SF5J8y_r1KWJTU1aT_43w_VEKhdiqS';
const SUPERADMIN_EMAIL = 'admin@korifilms.cl';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

function jsonRes(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function verifySuperadmin(authHeader: string | null): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  try {
    const res = await fetch(KFC_AUTH_URL, {
      headers: {
        Authorization: authHeader,
        apikey: KFC_API_KEY,
      },
    });
    if (!res.ok) return false;
    const user = await res.json();
    return String(user?.email || '').trim().toLowerCase() === SUPERADMIN_EMAIL;
  } catch {
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const authorized = await verifySuperadmin(req.headers.get('authorization'));
  if (!authorized) {
    return jsonRes({ error: 'Acceso denegado. Se requiere sesión superadmin de Kori Films Control.' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabase = createClient(supabaseUrl, serviceRoleKey);

  try {
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const resource = url.searchParams.get('resource') || 'pens';

      if (resource === 'orders') {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100);
        if (error) return jsonRes({ error: error.message }, 500);
        return jsonRes({ orders: data || [] });
      }

      const { data, error } = await supabase
        .from('pens')
        .select('*')
        .order('featured', { ascending: false })
        .order('created_at', { ascending: true });
      if (error) return jsonRes({ error: error.message }, 500);
      return jsonRes({ pens: data || [] });
    }

    if (req.method === 'POST') {
      const body = await req.json();
      const { action } = body;

      if (action === 'upsert_pen') {
        const p = body.pen || {};
        if (!p.id || !p.brand || !p.model) {
          return jsonRes({ error: 'ID, marca y modelo son obligatorios.' }, 400);
        }

        const payload = {
          id: String(p.id).trim(),
          slug: String(p.slug || p.id).trim(),
          category: p.category === 'vintage' ? 'vintage' : 'collection',
          condition: ['new', 'preowned', 'vintage'].includes(p.condition) ? p.condition : 'new',
          condition_label: String(p.condition_label || 'Nueva · Colección Atelier').trim(),
          brand: String(p.brand).trim(),
          model: String(p.model).trim(),
          edition: String(p.edition || '').trim(),
          color: String(p.color || 'Negro').trim(),
          price_clp: Math.max(0, Number(p.price_clp) || 0),
          stock: Math.max(0, Number(p.stock) || 0),
          nib_sizes: Array.isArray(p.nib_sizes) && p.nib_sizes.length > 0 ? p.nib_sizes : ['F'],
          default_nib: String(p.default_nib || 'F').trim(),
          filling_system: String(p.filling_system || 'Convertidor incluido / Cartucho estándar').trim(),
          material: p.material ? String(p.material).trim() : null,
          weight_grams: p.weight_grams ? Number(p.weight_grams) : null,
          year: p.year ? String(p.year).trim() : null,
          image_url: String(p.image_url || '/images/pens/jinhao-82-ivory.jpg').trim(),
          video_url: p.video_url ? String(p.video_url).trim() : null,
          featured: Boolean(p.featured),
          active: p.active !== false,
          tagline: p.tagline ? String(p.tagline).trim() : '',
          description: p.description ? String(p.description).trim() : '',
          updated_at: new Date().toISOString(),
        };

        const { data, error } = await supabase
          .from('pens')
          .upsert(payload, { onConflict: 'id' })
          .select()
          .single();

        if (error) return jsonRes({ error: error.message }, 500);
        return jsonRes({ pen: data });
      }

      if (action === 'delete_pen') {
        const id = String(body.id || '').trim();
        if (!id) return jsonRes({ error: 'ID requerido.' }, 400);
        const { error } = await supabase.from('pens').delete().eq('id', id);
        if (error) return jsonRes({ error: error.message }, 500);
        return jsonRes({ deleted: id });
      }

      if (action === 'upload_media') {
        const { fileName, base64, contentType } = body;
        if (!fileName || !base64) {
          return jsonRes({ error: 'Archivo inválido.' }, 400);
        }
        await supabase.storage.createBucket('pen-media', { public: true }).catch(() => {});
        const safeName = `${Date.now()}-${String(fileName).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

        const { error: uploadErr } = await supabase.storage
          .from('pen-media')
          .upload(safeName, bytes, {
            contentType: contentType || 'image/jpeg',
            upsert: true,
          });
        if (uploadErr) return jsonRes({ error: uploadErr.message }, 500);

        const { data: pub } = supabase.storage.from('pen-media').getPublicUrl(safeName);
        return jsonRes({ publicUrl: pub.publicUrl });
      }

      return jsonRes({ error: 'Acción no reconocida.' }, 400);
    }

    return jsonRes({ error: 'Método no permitido.' }, 405);
  } catch (err) {
    return jsonRes({ error: String(err) }, 500);
  }
});
