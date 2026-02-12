const API = '';

export async function createStory(data: any) {
  const res = await fetch(`${API}/api/stories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getStory(slug: string) {
  const res = await fetch(`${API}/api/stories/${slug}`);
  return res.json();
}

export async function updateStory(slug: string, data: any) {
  const res = await fetch(`${API}/api/stories/${slug}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getStoryStats(slug: string) {
  const res = await fetch(`${API}/api/stories/${slug}/stats`);
  return res.json();
}

export async function listStories() {
  const res = await fetch(`${API}/api/stories/list`);
  return res.json();
}

export async function generateContent(data: any) {
  const res = await fetch(`${API}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function uploadFile(file: File) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${API}/api/upload`, { method: 'POST', body: form });
  return res.json();
}
