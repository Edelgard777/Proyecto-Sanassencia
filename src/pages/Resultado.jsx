import { Link, useParams } from 'react-router-dom';
import { useSana } from '../context/SanaContext';

export default function Resultado() {
  const { id } = useParams();
  const { citas, servicios } = useSana();

  const c = citas.find(x => String(x.id) === String(id));

  if (!c) {
    return (
      <main className="section contenedor">
        <h1>No se encontró el resultado</h1>
        <Link className="btn" to="/mis-citas">
          Ir a mis citas
        </Link>
      </main>
    );
  }

  const ok = c.pago === 'Simulado exitoso';
  const servicio = servicios.find(s => String(s.id) === String(c.servicioId));

  return (
    <main className="section">
      <div className="contenedor">
        <div className="form-card resultado">
          <span className="eyebrow">COMPROBANTE DE RESERVA</span>
          <h1>{ok ? 'Reserva confirmada' : 'No se pudo completar el pago simulado'}</h1>
          <p role="status">
            {ok
              ? 'Tu reserva quedó registrada en el sistema.'
              : 'La reserva sigue pendiente. Puedes intentarlo de nuevo.'}
          </p>
          <p>
            <strong>Código:</strong> #{String(c.id).padStart(6, '0')}
          </p>
          <p>
            <strong>Servicio:</strong> {servicio?.nombre}
          </p>
          <p>
            <strong>Paciente:</strong> {c.paciente}
          </p>
          <p>
            <strong>Fecha:</strong> {c.fecha} · {c.hora}
          </p>
          <p>
            <strong>Estado:</strong> {c.estado}
          </p>
          <div className="action-row">
            <Link className="btn" to="/mis-citas">
              Mis citas
            </Link>
            {!ok && (
              <Link className="btn btn-secundario" to={`/checkout/${c.id}`}>
                Reintentar simulación
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}