import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSana } from '../context/SanaContext';
import { crear, fechaLocal, horas, disponible } from '../data/almacen';

export default function Reservas() {
  const { servicios, profesionales, citas, sesion } = useSana();
  const [query] = useSearchParams();
  const nav = useNavigate();

  const [servicio, setServicio] = useState(query.get('especialidad') || '');
  const [profesional, setProfesional] = useState('');
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [modalidad, setModalidad] = useState('Presencial');
  const [paciente, setPaciente] = useState(sesion?.nombre || '');
  const [correo, setCorreo] = useState(sesion?.correo || '');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const svc = servicios.find(s => String(s.id) === String(servicio));
  const pros = profesionales.filter(
    p =>
      String(p.especialidadId) === String(servicio) &&
      p.activo !== false &&
      (p.modalidad === 'Ambas' || p.modalidad === modalidad)
  );
  const libres = horas.filter(h => disponible(citas, profesional, fecha, h));

  const enviar = async (e) => {
    e.preventDefault();
    setError('');

    if (!svc || !profesional || !fecha || !hora || !paciente.trim() || !correo.trim()) {
      setError('Completa todos los campos obligatorios.');
      return;
    }
    if (fecha < fechaLocal() || !disponible(citas, profesional, fecha, hora)) {
      setError('La fecha o la hora ya no están disponibles.');
      return;
    }

    setEnviando(true);
    try {
      const nueva = await crear('citas', {
        usuarioId: sesion?.id || null,
        paciente: paciente.trim(),
        correo: correo.trim(),
        servicioId: Number(servicio),
        profesionalId: Number(profesional),
        fecha,
        hora,
        modalidad,
        mensaje,
        estado: 'Pendiente',
        pago: 'No realizado',
      });
      nav(`/checkout/${nueva.id}`);
    } catch (err) {
      setError(err.message || 'No se pudo registrar la reserva. Intenta nuevamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main>
      <section className="page-hero">
        <div className="contenedor">
          <span className="eyebrow">RESERVA ONLINE</span>
          <h1>Un espacio para ti</h1>
          <p>Elige una especialidad, profesional, fecha y horario disponible.</p>
        </div>
      </section>
      <section className="section">
        <div className="contenedor agenda-grid">
          <form className="form-card" onSubmit={enviar}>
            <h2>Agendar atención</h2>
            <div className="field-row">
              <label>
                Nombre completo
                <input required value={paciente} onChange={e => setPaciente(e.target.value)} />
              </label>
              <label>
                Correo electrónico
                <input required type="email" value={correo} onChange={e => setCorreo(e.target.value)} />
              </label>
            </div>
            <div className="field-row">
              <label>
                Especialidad
                <select
                  value={servicio}
                  required
                  onChange={e => {
                    setServicio(e.target.value);
                    setProfesional('');
                    setHora('');
                  }}
                >
                  <option value="">Seleccionar</option>
                  {servicios
                    .filter(s => s.activo !== false)
                    .map(s => (
                      <option key={s.id} value={s.id}>
                        {s.nombre}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Modalidad
                <select
                  value={modalidad}
                  onChange={e => {
                    setModalidad(e.target.value);
                    setProfesional('');
                    setHora('');
                  }}
                >
                  {(svc?.modalidad === 'Presencial' ? ['Presencial'] : ['Presencial', 'Online']).map(x => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="field-row">
              <label>
                Profesional
                <select
                  required
                  value={profesional}
                  onChange={e => {
                    setProfesional(e.target.value);
                    setHora('');
                  }}
                >
                  <option value="">Seleccionar profesional</option>
                  {pros.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Fecha
                <input
                  type="date"
                  required
                  min={fechaLocal()}
                  value={fecha}
                  onChange={e => {
                    setFecha(e.target.value);
                    setHora('');
                  }}
                />
              </label>
            </div>
            <label>
              Hora disponible
              <select
                required
                value={hora}
                onChange={e => setHora(e.target.value)}
                disabled={!fecha || !profesional}
              >
                <option value="">Seleccionar horario</option>
                {libres.map(h => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </label>
            {fecha && profesional && !libres.length && (
              <p role="status">Sin horarios disponibles para esta fecha.</p>
            )}
            <label>
              Observaciones (opcional)
              <textarea rows="3" value={mensaje} onChange={e => setMensaje(e.target.value)} />
            </label>
            {error && (
              <p role="alert" className="alerta-error">
                {error}
              </p>
            )}
            <button type="submit" className="btn" disabled={enviando}>
              {enviando ? 'Registrando...' : 'Continuar a confirmación'}
            </button>
          </form>
          <aside className="agenda-info">
            <span className="eyebrow">PASO A PASO</span>
            <h2>Tu atención, a tu ritmo</h2>
            <p>1. Selecciona el servicio y el profesional.</p>
            <p>2. Elige un horario libre.</p>
            <p>3. Confirma tus datos y finaliza tu reserva.</p>
            <Link to="/mis-citas" className="btn btn-secundario">
              Ver mis citas
            </Link>
          </aside>
        </div>
      </section>
    </main>
  );
}