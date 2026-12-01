import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSana } from '../context/SanaContext';
import { actualizar } from '../data/almacen';

export default function MisCitas() {
  const { citas, sesion, servicios, profesionales } = useSana();
  const [cancelandoId, setCancelandoId] = useState(null);
  const [error, setError] = useState('');

  const mis = citas
    .filter(c => (sesion ? String(c.usuarioId) === String(sesion.id) : false))
    .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));

  const cancelarCita = async (citaId) => {
    if (!window.confirm('¿Cancelar esta reserva?')) return;
    setError('');
    setCancelandoId(citaId);
    try {
      await actualizar('citas', citaId, { estado: 'Cancelada' });
    } catch (err) {
      setError(err.message || 'No se pudo cancelar la reserva.');
    } finally {
      setCancelandoId(null);
    }
  };

  return (
    <main>
      <section className="page-hero">
        <div className="contenedor">
          <span className="eyebrow">TU HISTORIAL</span>
          <h1>Mis citas</h1>
          <p>Consulta y gestiona tus reservas.</p>
        </div>
      </section>
      <section className="section">
        <div className="contenedor">
          {!sesion ? (
            <div className="form-card">
              <p>
                Para ver tus citas, inicia sesión. Las reservas de invitado solo se muestran en el comprobante.
              </p>
              <Link className="btn" to="/ingresar">
                Iniciar sesión
              </Link>
            </div>
          ) : (
            <>
              <Link className="btn" to="/agenda">
                Nueva reserva
              </Link>
              {error && (
                <p role="alert" className="alerta-error">
                  {error}
                </p>
              )}
              <div className="catalog-grid spaced">
                {mis.map(c => (
                  <article className="catalog-card" key={c.id}>
                    <span className="eyebrow">{c.estado}</span>
                    <h2>
                      {servicios.find(s => String(s.id) === String(c.servicioId))?.nombre ||
                        'Servicio eliminado'}
                    </h2>
                    <p>
                      {profesionales.find(p => String(p.id) === String(c.profesionalId))?.nombre ||
                        'Profesional no disponible'}
                    </p>
                    <p>
                      {c.fecha} · {c.hora} · {c.modalidad}
                    </p>
                    <p>{c.pago}</p>
                    <div className="action-row">
                      <Link to={`/resultado/${c.id}`} className="btn btn-secundario">
                        Comprobante
                      </Link>
                      {c.estado !== 'Cancelada' && (
                        <button
                          className="btn btn-danger"
                          disabled={cancelandoId === c.id}
                          onClick={() => cancelarCita(c.id)}
                        >
                          {cancelandoId === c.id ? 'Cancelando...' : 'Cancelar'}
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
              {!mis.length && <p className="empty-state">No tienes reservas todavía.</p>}
            </>
          )}
        </div>
      </section>
    </main>
  );
}