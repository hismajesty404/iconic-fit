'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export type Jersey = {
  id: string;
  name: string;
  team: string;
  price: number;
  size: string;
  image_url: string;
  images: string[];        // ← NEW: array of all photo URLs
  sport: string;
  condition: string;
  status: string;
  created_at: string;
};

export type JerseyStats = {
  total: number;
  available: number;
  sold: number;
  avgPrice: number;
  bySport: Record<string, number>;
};

// ─── READ ────────────────────────────────────────────────────────────────────

export async function getAllJerseys(): Promise<Jersey[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('jerseys')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getJerseyStats(): Promise<JerseyStats> {
  const jerseys = await getAllJerseys();

  const total = jerseys.length;
  const available = jerseys.filter((j) => j.status === 'available').length;
  const sold = jerseys.filter((j) => j.status === 'sold').length;
  const avgPrice =
    total > 0
      ? Math.round(jerseys.reduce((sum, j) => sum + Number(j.price), 0) / total)
      : 0;

  const bySport: Record<string, number> = {};
  jerseys.forEach((j) => {
    const sport = j.sport ?? 'Unknown';
    bySport[sport] = (bySport[sport] ?? 0) + 1;
  });

  return { total, available, sold, avgPrice, bySport };
}

// ─── UPDATE ──────────────────────────────────────────────────────────────────

export async function updateJersey(
  id: string,
  updates: Partial<Omit<Jersey, 'id' | 'created_at'>>
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('jerseys')
    .update(updates)
    .eq('id', id);

  if (error) throw new Error(error.message);
  revalidatePath('/admin');
  revalidatePath('/');
}

// ─── DELETE ──────────────────────────────────────────────────────────────────

export async function deleteJersey(id: string) {
  const supabase = await createClient();

  // Fetch jersey to get image URLs for storage cleanup
  const { data: jersey } = await supabase
    .from('jerseys')
    .select('image_url, images')
    .eq('id', id)
    .single();

  if (jersey) {
    // Collect all storage paths to delete
    const allUrls: string[] = [
      jersey.image_url,
      ...(jersey.images ?? []),
    ].filter(Boolean);

    const paths = allUrls
      .filter((url) => url?.includes('supabase'))
      .map((url) => url.split('/jersey-photos/')[1])
      .filter(Boolean);

    if (paths.length > 0) {
      await supabase.storage.from('jersey-photos').remove(paths);
    }
  }

  const { error } = await supabase.from('jerseys').delete().eq('id', id);
  if (error) throw new Error(error.message);

  revalidatePath('/admin');
  revalidatePath('/');
}

// ─── UPDATE JERSEY STATUS ─────────────────────────────────────────────────────

export async function updateJerseyStatus(id: string, status: 'available' | 'sold') {
  const supabase = await createClient();

  const { error } = await supabase
    .from('jerseys')
    .update({ status })
    .eq('id', id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/');
  revalidatePath('/admin');

  return { success: true };
}