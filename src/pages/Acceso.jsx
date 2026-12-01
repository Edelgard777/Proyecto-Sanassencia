import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSana } from '../context/SanaContext';
import { loginApi, registroApi, validarClave, validarNombre } from '../data/almacen';

export default function Acceso({ registro = false }) {
  const { ingresar } = useSana();
  const navegar = useNavigate();

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [tocados, setTocados] = useState({});

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    const mail = correo.trim().toLowerCase();

    if (registro) {
      if (!validarNombre(nombre) || !validarClave(clave)) {
        setError('Revisa el nombre y los requisitos de contraseña.');
        return;
      }
    }

    setCargando(true);
    try {
      const authData = registro
        ? await registroApi(nombre.trim(), mail, clave)
        : await loginApi(mail, clave);

      ingresar(authData);
      navegar(authData.rol === 'ADMIN' ? '/administracion' : '/mi-cuenta');
    } catch (err) {
      setError(err.message || (registro ? 'No se pudo completar el registro.' : 'Correo o contraseña incorrectos.'));
    } finally {
      setCargando(false);
    }
  };

  return (
    <main>
      <section className="page-hero">
        <div className="contenedor">
          <span className="eyebrow">TU ESPACIO SANAESENCIA</span>
          <h1>{registro ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
          <p>Gestiona tus próximas atenciones con tranquilidad.</p>
        </div>
      </section>
      <section className="section">
        <div className="contenedor">
          <form className="form-card auth-card" onSubmit={enviar}>
            {registro && (
              <label>
                Nombre completo
                <input
                  value={nombre}
                  onBlur={() => setTocados(x => ({ ...x, nombre: true }))}
                  onChange={e => {
                    setNombre(e.target.value);
                    setTocados(x => ({ ...x, nombre: true }));
                  }}
                  className={tocados.nombre ? (validarNombre(nombre) ? 'valid' : 'invalid') : ''}
                  required
                  placeholder="Tu nombre"
                />
              </label>
            )}
            <label>
              Correo electrónico
              <input
                type="email"
                required
                value={correo}
                onChange={e => setCorreo(e.target.value)}
                placeholder="correo@ejemplo.cl"
              />
            </label>
            <label>
              Contraseña
              <input
                type="password"
                required
                value={clave}
                onFocus={() => setTocados(x => ({ ...x, clave: true }))}
                onChange={e => {
                  setClave(e.target.value);
                  setTocados(x => ({ ...x, clave: true }));
                }}
                className={registro && tocados.clave ? (validarClave(clave) ? 'valid' : 'invalid') : ''}
              />
            </label>
            {registro && (
              <small>
                Al menos 8 caracteres, una mayúscula y un carácter especial. El borde se vuelve verde cuando cumple.
              </small>
            )}
            {error && (
              <p role="alert" className="alerta-error">
                {error}
              </p>
            )}
            <div className="form-actions">
              <button className="btn" type="submit" disabled={cargando}>
                {cargando ? 'Procesando...' : registro ? 'Crear mi cuenta' : 'Ingresar'}
              </button>
            </div>
            <p className="auth-switch">
              {registro ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
              <Link className="text-link" to={registro ? '/ingresar' : '/registro'}>
                {registro ? 'Iniciar sesión' : 'Regístrate'}
              </Link>
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}