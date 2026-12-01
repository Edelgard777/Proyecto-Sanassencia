import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useSana } from '../context/SanaContext';
import { crear, actualizar, eliminar } from '../data/almacen';

export default function Administracion() {
  const { sesion, servicios, profesionales, citas, usuarios } = useSana();
  const [tab, setTab] = useState('resumen');
  const [edit, setEdit] = useState(null);
  const [nombre, setNombre] = useState('');
  const [desc, setDesc] = useState('');
  const [mod, setMod] = useState('Ambas');
  const [precio, setPrecio] = useState('');
  const [filtro, setFiltro] = useState('');
  const [error, setError] = useState('');

  if (sesion?.rol !== 'ADMIN') return <Navigate to="/ingresar" replace />;

  const abrir = (item = null) => {
    setError('');
    setEdit(item);
    setNombre(item?.nombre || '');
    setDesc(item?.descripcion || '');
    setMod(item?.modalidad || 'Ambas');
    setPrecio(String(item?.precio || ''));
  };

  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (tab === 'servicios') {
        const datos = {
          nombre: nombre.trim(),
          descripcion: desc.trim(),
          modalidad: mod,
          precio: Math.max(0, Number(precio) || 0),
          activo: true,
          oferta: edit?.oferta || false,
          emoji: edit?.emoji || '🌿',
          profesional: edit?.profesional || 'Especialistas disponibles',
        };
        if (edit && !edit.nuevo) {
          await actualizar('servicios', edit.id, datos);
        } else {
          await crear('servicios', datos);
        }
      } else if (tab === 'profesionales') {
        const datos = {
          nombre: nombre.trim(),
          especialidadId: Number(desc),
          modalidad: mod,
          activo: true,
        };
        if (edit && !edit.nuevo) {
          await actualizar('profesionales', edit.id, datos);
        } else {
          await crear('profesionales', datos);
        }
      } else if (tab === 'usuarios') {
        if (edit) {
          await actualizar('usuarios', edit.id, { nombre: nombre.trim(), rol: mod });
        }
      }
      abrir(null);
    } catch (err) {
      setError(err.message || 'Error al guardar los cambios.');
    }
  };

  const ejecutarAccion = async (fn) => {
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message || 'No se pudo completar la acción.');
    }
  };

  const items =
    tab === 'servicios'
      ? servicios
      : tab === 'profesionales'
      ? profesionales
      : tab === 'usuarios'
      ? usuarios
      : citas;

  const vistos = items.filter(x => JSON.stringify(x).toLowerCase().includes(filtro.toLowerCase()));

  return (
    <main>
      <section className="page-hero">
        <div className="contenedor">
          <span className="eyebrow">ÁREA PRIVADA · ADMINISTRACIÓN</span>
          <h1>Administración</h1>
          <p>Gestión de especialidades, profesionales, pacientes y citas.</p>
        </div>
      </section>
      <section className="section">
        <div className="contenedor admin-layout">
          <aside className="admin-menu">
            {[
              ['resumen', 'Resumen'],
              ['servicios', 'Especialidades'],
              ['profesionales', 'Profesionales'],
              ['citas', 'Citas'],
              ['usuarios', 'Usuarios'],
              ['reportes', 'Reportes'],
            ].map(([k, v]) => (
              <button
                type="button"
                className={tab === k ? 'active' : ''}
                onClick={() => {
                  setTab(k);
                  abrir(null);
                  setFiltro('');
                }}
                key={k}
              >
                {v}
              </button>
            ))}
            <Link to="/">Volver al sitio</Link>
          </aside>
          <div className="admin-body">
            {error && (
              <p role="alert" className="alerta-error">
                {error}
              </p>
            )}
            {tab === 'resumen' || tab === 'reportes' ? (
              <>
                <h2>{tab === 'resumen' ? 'Panel general' : 'Reportes'}</h2>
                <div className="stats-grid">
                  <article>
                    <strong>{servicios.length}</strong>
                    <span>Especialidades</span>
                  </article>
                  <article>
                    <strong>{profesionales.length}</strong>
                    <span>Profesionales</span>
                  </article>
                  <article>
                    <strong>{usuarios.length}</strong>
                    <span>Usuarios</span>
                  </article>
                  <article>
                    <strong>{citas.length}</strong>
                    <span>Reservas totales</span>
                  </article>
                </div>
                <div className="form-card">
                  <h3>Estado de las reservas</h3>
                  {['Pendiente', 'Confirmada', 'Cancelada'].map(x => (
                    <p key={x}>
                      {x}: <strong>{citas.filter(c => c.estado === x).length}</strong>
                    </p>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2>
                  {
                    {
                      servicios: 'Especialidades',
                      profesionales: 'Profesionales',
                      usuarios: 'Usuarios',
                      citas: 'Citas',
                    }[tab]
                  }
                </h2>
                <div className="toolbar filters">
                  <label>
                    Filtrar registros
                    <input value={filtro} onChange={e => setFiltro(e.target.value)} placeholder="Buscar..." />
                  </label>
                  {['servicios', 'profesionales'].includes(tab) && (
                    <button className="btn" onClick={() => abrir({ nuevo: true })}>
                      Agregar nuevo
                    </button>
                  )}
                </div>
                {edit && ['servicios', 'profesionales', 'usuarios'].includes(tab) && (
                  <form className="form-card admin-edit" onSubmit={guardar}>
                    <h3>{edit.nuevo ? 'Nuevo registro' : 'Editar registro'}</h3>
                    <label>
                      Nombre
                      <input required value={nombre} onChange={e => setNombre(e.target.value)} />
                    </label>
                    {tab === 'servicios' && (
                      <label>
                        Descripción
                        <textarea required value={desc} onChange={e => setDesc(e.target.value)} />
                      </label>
                    )}
                    {tab === 'profesionales' && (
                      <label>
                        Especialidad
                        <select required value={desc} onChange={e => setDesc(e.target.value)}>
                          <option value="">Seleccionar</option>
                          {servicios.map(x => (
                            <option key={x.id} value={x.id}>
                              {x.nombre}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {tab === 'servicios' && (
                      <label>
                        Precio referencial ($CLP, 0 = consultar)
                        <input type="number" min="0" value={precio} onChange={e => setPrecio(e.target.value)} />
                      </label>
                    )}
                    <label>
                      {tab === 'usuarios' ? 'Rol' : 'Modalidad'}
                      <select value={mod} onChange={e => setMod(e.target.value)}>
                        {(tab === 'usuarios' ? ['PACIENTE', 'TERAPEUTA', 'ADMIN'] : ['Ambas', 'Online', 'Presencial']).map(
                          x => (
                            <option key={x}>{x}</option>
                          )
                        )}
                      </select>
                    </label>
                    <div className="action-row">
                      <button className="btn">Guardar</button>
                      <button className="btn btn-secundario" type="button" onClick={() => abrir(null)}>
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Registro</th>
                        <th>Detalle</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vistos.map(item => (
                        <tr key={item.id}>
                          <td>{item.nombre || item.paciente}</td>
                          <td>
                            {tab === 'citas'
                              ? `${item.fecha} ${item.hora}`
                              : tab === 'profesionales'
                              ? servicios.find(x => x.id === item.especialidadId)?.nombre
                              : tab === 'usuarios'
                              ? item.correo
                              : item.descripcion}
                          </td>
                          <td>{item.estado || item.rol || item.modalidad}</td>
                          <td>
                            <div className="action-row">
                              {tab !== 'citas' && (
                                <button
                                  className="tiny-btn"
                                  onClick={() => {
                                    abrir(item);
                                    if (tab === 'profesionales') setDesc(String(item.especialidadId));
                                    if (tab === 'usuarios') setMod(item.rol);
                                  }}
                                >
                                  Editar
                                </button>
                              )}
                              {tab === 'servicios' && (
                                <button
                                  className="tiny-btn"
                                  onClick={() =>
                                    ejecutarAccion(() => actualizar('servicios', item.id, { oferta: !item.oferta }))
                                  }
                                >
                                  {item.oferta ? 'Quitar oferta' : 'Marcar oferta'}
                                </button>
                              )}
                              {tab === 'citas' ? (
                                <select
                                  aria-label="Cambiar estado"
                                  value={item.estado}
                                  onChange={e =>
                                    ejecutarAccion(() => actualizar('citas', item.id, { estado: e.target.value }))
                                  }
                                >
                                  {['Pendiente', 'Confirmada', 'Cancelada'].map(x => (
                                    <option key={x}>{x}</option>
                                  ))}
                                </select>
                              ) : (
                                tab !== 'usuarios' && (
                                  <button
                                    className="tiny-btn danger"
                                    onClick={() => {
                                      if (window.confirm('¿Eliminar este registro?')) {
                                        ejecutarAccion(() => eliminar(tab, item.id));
                                      }
                                    }}
                                  >
                                    Eliminar
                                  </button>
                                )
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!vistos.length && <p>No hay registros.</p>}
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}