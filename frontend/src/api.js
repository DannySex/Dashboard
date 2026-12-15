export async function parseApiResponse(response) {
  const body = await response.text();

  if (!body.trim()) {
    throw new Error(`El servidor respondió sin contenido (HTTP ${response.status}).`);
  }

  try {
    return JSON.parse(body);
  } catch {
    throw new Error(`El servidor devolvió una respuesta no válida (HTTP ${response.status}).`);
  }
}
