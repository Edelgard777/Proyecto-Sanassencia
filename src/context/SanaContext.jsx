import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const API_USUARIOS = '/api';
const API_AGENDA = '/api';

const Contexto = createContext(null);

export function SanaProvider({ children }) {
  const [version, setVersion] = useState(0);
  const [servicios, setServicios] = useState([]);
  const [profesionales, setProfesionales] = useState([]);
  const [citas, setCitas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  const [sesion, setSesion] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('sana_sesion') || 'null');
    } catch {
      return null;
    }
  });

  const cargarTodo = useCallback(async () => {
    try {
      const [resServ, resProf, resCitas] = await Promise.all([
        fetch(`${API_AGENDA}/especialidades`),
        fetch(`${API_AGENDA}/profesionales`),
        fetch(`${API_AGENDA}/citas`),
      ]);

      if (resServ.ok) setServicios(await resServ.json());
      if (resProf.ok) setProfesionales(await resProf.json());
      if (resCitas.ok) setCitas(await resCitas.json());

      if (sesion?.token && sesion?.rol === 'ADMIN') {
        const resUsu = await fetch(`${API_USUARIOS}/usuarios`, {
          headers: { Authorization: `Bearer ${sesion.token}` },
        });
        if (resUsu.ok) {
          setUsuarios(await resUsu.json());
        } else {
          setUsuarios([]);
        }
      } else {
        setUsuarios([]);
      }
    } catch (err) {
      console.error('Error sincronizando con los microservicios:', err);
    }
  }, [sesion]);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo, version]);

  useEffect(() => {
    const handler = () => setVersion(v => v + 1);
    window.addEventListener('sana:datos', handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('sana:datos', handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const ingresar = (authData) => {
    const ses = {
      token: authData.token,
      id: authData.id,
      nombre: authData.nombre,
      correo: authData.correo,
      rol: authData.rol,
    };
    sessionStorage.setItem('sana_sesion', JSON.stringify(ses));
    setSesion(ses);
    setVersion(v => v + 1);
  };

  const salir = () => {
    sessionStorage.removeItem('sana_sesion');
    setSesion(null);
    setUsuarios([]);
    setVersion(v => v + 1);
  };

  return (
    <Contexto.Provider
      value={{
        sesion,
        ingresar,
        salir,
        servicios,
        profesionales,
        citas,
        usuarios,
        recargar: () => setVersion(v => v + 1),
        version,
      }}
    >
      {children}
    </Contexto.Provider>
  );
}

export const useSana = () => useContext(Contexto);
