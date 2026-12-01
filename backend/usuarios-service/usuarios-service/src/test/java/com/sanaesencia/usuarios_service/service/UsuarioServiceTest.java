package com.sanaesencia.usuarios_service.service;

import com.sanaesencia.usuarios_service.dto.*;
import com.sanaesencia.usuarios_service.entity.*;
import com.sanaesencia.usuarios_service.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.extension.ExtendWith;
import com.sanaesencia.usuarios_service.testing.ResultadoTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;
@ExtendWith(ResultadoTest.class)
class UsuarioServiceTest {
    final UsuarioRepository repo = mock(UsuarioRepository.class);
    final PasswordEncoder encoder = mock(PasswordEncoder.class);
    final UsuarioService service = new UsuarioService(repo, encoder);
    @Test
    @DisplayName("Usuario inexistente (404)")
    void usuarioInexistenteDevuelve404() {
        when(repo.findById(1L)).thenReturn(Optional.empty());
        assertEquals(404, assertThrows(ResponseStatusException.class, () -> service.obtenerUsuario(1L)).getStatusCode().value());
    }
    @Test
    @DisplayName("Correo duplicado rechazado (409)")
    void correoDuplicadoDevuelve409() {
        when(repo.existsByCorreoIgnoreCase("a@example.com")).thenReturn(true);
        assertEquals(409, assertThrows(ResponseStatusException.class, () -> service.crearUsuario(new CrearUsuarioRequest("A", "a@example.com", "Prueba123", Rol.PACIENTE))).getStatusCode().value());
        verify(repo, never()).save(any());
    }
    @Test
    @DisplayName("Eliminación de usuario existente")
    void eliminarUsuarioExistente() {
        Usuario u = new Usuario(); when(repo.findById(1L)).thenReturn(Optional.of(u));
        service.eliminarUsuario(1L); verify(repo).delete(u);
    }
    @Test
    @DisplayName("Actualización con correo ocupado rechazada (409)")
    void actualizarCorreoOcupadoDevuelve409() {
        Usuario u = new Usuario(); u.setId(1L); Usuario otro = new Usuario(); otro.setId(2L);
        when(repo.findById(1L)).thenReturn(Optional.of(u)); when(repo.findByCorreoIgnoreCase("a@example.com")).thenReturn(Optional.of(otro));
        assertEquals(409, assertThrows(ResponseStatusException.class, () -> service.actualizarUsuario(1L, new ActualizarUsuarioRequest(null,"a@example.com",null,null,null))).getStatusCode().value()); verify(repo, never()).save(any());
    }
}
