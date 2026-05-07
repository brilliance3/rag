async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || res.statusText || "Request failed");
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export function postDocument(body) {
  return request("/api/documents", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function postChunks(body) {
  return request("/api/chunks", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function postEmbeddings(body) {
  return request("/api/embeddings", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function postSearch(body) {
  return request("/api/search", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function postAnswer(body) {
  return request("/api/answer", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function getHealth() {
  return request("/api/health");
}
