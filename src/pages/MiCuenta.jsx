import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSana } from '../context/SanaContext';
import { actualizar } from '../data/almacen';

export default function MiCuenta() {
  const { sesion, ingresar, salir } = useSana();
  const nav = useNavigate();

  const [nombre, setNombre] = useState(sesion?.nombre || '');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  if (!sesion) {
    return (
      <main className="section contenedor">
        <h1>Mi cuenta</h1>
        <Link className="btn" to="/ingresar">
          Iniciar sesión
        </Link>
      </main>
    );
  }

  const guardarCambios = async (e) => {
    e.preventDefault();
    if (!nombre.trim() || guardando) return;

    setMensaje('');
    setError('');
    setGuardando(true);

    try {
      const actualizado = await actualizar('usuarios', sesion.id, {
        nombre: nombre.trim(),
      });

      ingresar({
        ...sesion,
        ...actualizado,
        nombre: actualizado?.nombre || nombre.trim(),
        token: actualizado?.token || sesion.token,
      });

      setMensaje('Perfil actualizado correctamente.');
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el perfil.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <main>
      <section className="page-hero">
        <div className="contenedor">
          <span className="eyebrow">PERFIL</span>
          <h1>Hola, {sesion.nombre}</h1>
        </div>
      </section>
      <section className="section">
        <div className="contenedor">
          <form className="form-card auth-card" onSubmit={guardarCambios}>
            <h2>Información personal</h2>
            <label>
              Nombre
              <input
                value={nombre}
                required
                onChange={e => setNombre(e.target.value)}
              />
            </label>
            <label>
              Correo
              <input value={sesion.correo} disabled />
            </label>

            {error && (
              <p role="alert" className="alerta-error">
                {error}
              </p>
            )}

            <div className="form-actions">
              <button className="btn" type="submit" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Guardar cambios'}
              </button>
              <Link className="text-link" to="/mis-citas">
                Consultar mis citas
              </Link>
              {sesion.rol === 'ADMIN' && (
                <Link className="text-link" to="/administracion">
                  Abrir administración
                </Link>
              )}
              <button
                type="button"
                className="btn btn-secundario"
                onClick={() => {
                  salir();
                  nav('/');
                }}
              >
                Cerrar sesión
              </button>
            </div>

            {mensaje && (
              <p role="status" className="form-status">
                {mensaje}
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}