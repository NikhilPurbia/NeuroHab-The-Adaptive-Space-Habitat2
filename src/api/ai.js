export async function generateLayoutAPI(environment, modules) {
  try {
    const res = await fetch('http://127.0.0.1:5001/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ environment, modules }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return data
  } catch (e) {
    console.warn('AI API call failed, falling back to local heuristic:', e)
    return null
  }
}
