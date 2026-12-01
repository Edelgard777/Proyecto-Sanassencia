package com.sanaesencia.agenda_service.service;

import com.sanaesencia.agenda_service.entity.Cita;
import com.sanaesencia.agenda_service.repository.CitaRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.extension.ExtendWith;
import com.sanaesencia.agenda_service.testing.ResultadoTest;
import org.springframework.web.server.ResponseStatusException;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;
@ExtendWith(ResultadoTest.class)
class CitaServiceTest {
    final CitaRepository repo = mock(CitaRepository.class);
    final CitaService service = new CitaService(repo);
    Cita cita() { Cita c = new Cita(); c.setProfesionalId(2L); c.setFecha("2027-01-10"); c.setHora("10:00"); return c; }
    @Test
    @DisplayName("Reserva en horario disponible")
    void agendarHorarioDisponible() {
        Cita c = cita(); when(repo.save(c)).thenReturn(c);
        assertSame(c, service.agendar(c)); verify(repo).existsByProfesionalIdAndFechaAndHoraAndEstadoNot(2L,"2027-01-10","10:00","Cancelada"); verify(repo).save(c);
    }
    @Test
    @DisplayName("Horario ocupado rechazado (409)")
    void horarioOcupadoDevuelve409() {
        when(repo.existsByProfesionalIdAndFechaAndHoraAndEstadoNot(2L,"2027-01-10","10:00","Cancelada")).thenReturn(true);
        assertEquals(409, assertThrows(ResponseStatusException.class, () -> service.agendar(cita())).getStatusCode().value()); verify(repo, never()).save(any());
    }
    @Test
    @DisplayName("Cita inexistente (404)")
    void citaInexistenteDevuelve404() {
        when(repo.findById(1L)).thenReturn(Optional.empty());
        assertEquals(404, assertThrows(ResponseStatusException.class, () -> service.obtenerPorId(1L)).getStatusCode().value());
    }
    @Test
    @DisplayName("Cancelación actualiza estado")
    void cancelarCitaActualizaEstado() {
        Cita actual = cita(); Cita datos = new Cita(); datos.setEstado("Cancelada"); datos.setPago(null);
        when(repo.findById(1L)).thenReturn(Optional.of(actual)); when(repo.save(actual)).thenReturn(actual);
        assertEquals("Cancelada", service.actualizar(1L,datos).getEstado()); assertEquals("10:00",actual.getHora()); verify(repo).save(actual);
    }
    @Test
    @DisplayName("Eliminación de cita existente")
    void eliminarCitaExistente() { when(repo.existsById(1L)).thenReturn(true); service.eliminar(1L); verify(repo).deleteById(1L); }
    @Test
    @DisplayName("Eliminar cita inexistente (404)")
    void eliminarCitaInexistenteDevuelve404() { assertEquals(404, assertThrows(ResponseStatusException.class, () -> service.eliminar(1L)).getStatusCode().value()); verify(repo, never()).deleteById(any()); }
}
