import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSana } from '../context/SanaContext';
import { actualizar } from '../data/almacen';

export default function Checkout() {
  const { id } = useParams();
  const nav = useNavigate();
  const { citas, servicios, profesionales } = useSana();

  const [resultado, setResultado] = useState('exito');
  const [acepta, setAcepta] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const cita = citas.find(x => String(x.id) === String(id));

  if (!cita) {
    return (
      <main className="section contenedor">
        <h1>Reserva no encontrada</h1>
        <Link to="/agenda">Crear reserva</Link>
      </main>
    );
  }

  const servicio = servicios.find(s => String(s.id) === String(cita.servicioId));
  const pro = profesionales.find(p => String(p.id) === String(cita.profesionalId));

  const finalizar = async () => {
    setError('');
    setEnviando(true);
    try {
      await actualizar('citas', id, {
        estado: resultado === 'exito' ? 'Confirmada' : 'Pendiente',
        pago: resultado === 'exito' ? 'Simulado exitoso' : 'Simulado rechazado',
      });
      nav(`/resultado/${id}`);
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el estado de la reserva.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main>
      <section className="page-hero">
        <div className="contenedor">
          <span className="eyebrow">CONFIRMACIÓN</span>
          <h1>Revisa tu reserva</h1>
          <p>Verifica los datos antes de finalizar.</p>
        </div>
      </section>
      <section className="section">
        <div className="contenedor checkout-layout">
          <div className="form-card">
            <h2>Detalle de la atención</h2>
            <p><strong>Servicio:</strong> {servicio?.nombre}</p>
            <p><strong>Profesional:</strong> {pro?.nombre}</p>
            <p><strong>Paciente:</strong> {cita.paciente}</p>
            <p><strong>Correo:</strong> {cita.correo}</p>
            <p><strong>Fecha:</strong> {cita.fecha} a las {cita.hora}</p>
            <p><strong>Modalidad:</strong> {cita.modalidad}</p>
            <p>
              <strong>Valor:</strong>{' '}
              {servicio?.precio > 0
                ? `$${Number(servicio.precio).toLocaleString('es-CL')} (referencial)`
                : 'Por confirmar con el centro'}
            </p>
          </div>
          <form
            className="form-card"
            onSubmit={e => {
              e.preventDefault();
              if (acepta && !enviando) finalizar();
            }}
          >
            <h2>Pago de demostración</h2>
            <p>
              Selecciona un resultado para probar los flujos de éxito y rechazo.{' '}
              <strong>No se realiza ningún cargo.</strong>
            </p>
            <label>
              Simular resultado
              <select value={resultado} onChange={e => setResultado(e.target.value)}>
                <option value="exito">Pago de demostración aprobado</option>
                <option value="error">Pago de demostración rechazado</option>
              </select>
            </label>
            <label className="check-line">
              <input
                type="checkbox"
                checked={acepta}
                onChange={e => setAcepta(e.target.checked)}
                required
              />{' '}
              <span>Entiendo que es una simulación académica</span>
            </label>
            {error && (
              <p role="alert" className="alerta-error">
                {error}
              </p>
            )}
            <div className="form-actions">
              <button className="btn" type="submit" disabled={!acepta || enviando}>
                {enviando ? 'Guardando...' : 'Finalizar simulación'}
              </button>
              <Link className="text-link" to="/mis-citas">
                Ver estado de mis reservas
              </Link>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}