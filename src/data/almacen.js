const API_USUARIOS = '/api';
const API_AGENDA = '/api';
const prefijo = 'sanaesencia_web_v2_';

const ENDPOINTS = {
  servicios: `${API_AGENDA}/especialidades`,
  profesionales: `${API_AGENDA}/profesionales`,
  citas: `${API_AGENDA}/citas`,
  usuarios: `${API_USUARIOS}/usuarios`,
};

function getToken() {
  try {
    const sesion = JSON.parse(sessionStorage.getItem('sana_sesion') || 'null');
    return sesion?.token || null;
  } catch {
    return null;
  }
}

function authHeaders(conJson = true) {
  const headers = {};
  if (conJson) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function manejarRespuesta(res) {
  if (res.status === 204) return null;
  const texto = await res.text();
  let data = null;
  try {
    data = texto ? JSON.parse(texto) : null;
  } catch {
    data = texto;
  }
  if (!res.ok) {
    const msg =
      data?.message ||
      data?.error ||
      (typeof data === 'string' && data) ||
      `Error HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

export async function loginApi(correo, password) {
  const res = await fetch(`${API_USUARIOS}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo, password }),
  });
  return manejarRespuesta(res);
}

export async function registroApi(nombre, correo, password) {
  const res = await fetch(`${API_USUARIOS}/auth/registro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, correo, password }),
  });
  return manejarRespuesta(res);
}

export function leer(coleccion) {
  if (coleccion === 'mensajes') {
    try {
      return JSON.parse(localStorage.getItem(prefijo + 'mensajes') || '[]');
    } catch {
      return [];
    }
  }
  return [];
}

export function guardar(coleccion, items) {
  if (coleccion === 'mensajes') {
    localStorage.setItem(prefijo + 'mensajes', JSON.stringify(items));
    window.dispatchEvent(new Event('sana:datos'));
  }
  return items;
}

export async function crear(coleccion, item) {
  if (coleccion === 'mensajes') {
    const items = leer('mensajes');
    const nuevo = { ...item, id: crypto.randomUUID(), fecha: new Date().toISOString() };
    guardar('mensajes', [...items, nuevo]);
    return nuevo;
  }

  const url = ENDPOINTS[coleccion];
  if (!url) throw new Error('Colección inválida');

  const res = await fetch(url, {
    method: 'POST',
    headers: authHeaders(true),
    body: JSON.stringify(item),
  });
  const creado = await manejarRespuesta(res);
  window.dispatchEvent(new Event('sana:datos'));
  return creado;
}

export async function actualizar(coleccion, id, cambios) {
  if (coleccion === 'mensajes') {
    const items = leer('mensajes').map(x =>
      String(x.id) === String(id) ? { ...x, ...cambios, id: x.id } : x
    );
    guardar('mensajes', items);
    return items.find(x => String(x.id) === String(id));
  }

  const url = ENDPOINTS[coleccion];
  if (!url) throw new Error('Colección inválida');

  const res = await fetch(`${url}/${id}`, {
    method: 'PUT',
    headers: authHeaders(true),
    body: JSON.stringify(cambios),
  });
  const actualizado = await manejarRespuesta(res);
  window.dispatchEvent(new Event('sana:datos'));
  return actualizado;
}

export async function eliminar(coleccion, id) {
  if (coleccion === 'mensajes') {
    guardar('mensajes', leer('mensajes').filter(x => String(x.id) !== String(id)));
    return;
  }

  const url = ENDPOINTS[coleccion];
  if (!url) throw new Error('Colección inválida');

  const res = await fetch(`${url}/${id}`, {
    method: 'DELETE',
    headers: authHeaders(false),
  });
  await manejarRespuesta(res);
  window.dispatchEvent(new Event('sana:datos'));
}

export function validarClave(c) {
  return c.length >= 8 && /[A-Z]/.test(c) && /[^a-zA-Z0-9]/.test(c);
}

export function validarNombre(n) {
  return n.trim().length > 0;
}

export function fechaLocal(d = new Date()) {
  const yy = d.getFullYear(),
    mm = String(d.getMonth() + 1).padStart(2, '0'),
    dd = String(d.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function disponible(citas, profesionalId, fecha, hora, excluida = null) {
  return !citas.some(
    c =>
      c.id !== excluida &&
      Number(c.profesionalId) === Number(profesionalId) &&
      c.fecha === fecha &&
      c.hora === hora &&
      c.estado !== 'Cancelada'
  );
}

export const horas = ['09:00', '10:00', '11:00', '12:00', '15:00', '16:00', '17:00', '18:00'];

export function useDatos(nombre) {
  return leer(nombre);
}