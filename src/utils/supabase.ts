const env = (import.meta as ImportMeta & {
  env: Record<string, string | undefined>;
}).env;

const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseKey = env.VITE_SUPABASE_PUBLISHABLE_KEY;

export interface GuestbookWish {
  id: string;
  guest_name: string;
  message: string;
  created_at: string;
}

async function guestbookRequest(
  query = '',
  options: RequestInit = {}
) {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Guestbook configuration missing.');
  }

  const response = await fetch(
    `${supabaseUrl.replace(/\/+$/, '')}/rest/v1/wedding_guestbook${query}`,
    {
      ...options,
      headers: {
        apikey: supabaseKey,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
    }
  );

  if (!response.ok) {
    throw new Error('Guestbook request failed.');
  }

  return response;
}

export async function submitWish(
  name: string,
  message: string,
  isPrivate: boolean
) {
  await guestbookRequest('', {
    method: 'POST',
    body: JSON.stringify({
      guest_name: name.trim(),
      message: message.trim(),
      is_private: isPrivate,
    }),
  });
}

export async function getWishes(): Promise<GuestbookWish[]> {
  const response = await guestbookRequest(
    '?select=id,guest_name,message,created_at&is_approved=eq.true&is_private=eq.false&order=created_at.desc'
  );

  return response.json();
}
