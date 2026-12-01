package com.sanaesencia.usuarios_service.service;

import com.sanaesencia.usuarios_service.dto.*;
import com.sanaesencia.usuarios_service.entity.*;
import com.sanaesencia.usuarios_service.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.extension.ExtendWith;
import com.sanaesencia.usuarios_service.testing.ResultadoTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

@ExtendWith(ResultadoTest.class)
class AuthServiceTest {
    final UsuarioRepository repo = mock(UsuarioRepository.class);
    final PasswordEncoder encoder = mock(PasswordEncoder.class);
    final JwtEncoder jwt = mock(JwtEncoder.class);
    final AuthService service = new AuthService(repo, encoder, jwt);
    final String correo = "paciente@example.com";
    final String password = "Prueba123";
    Usuario usuario(boolean activo) {
        Usuario u = new Usuario(); u.setId(1L); u.setNombre("Paciente");
        u.setCorreo(correo); u.setPasswordHash("hash"); u.setActivo(activo); return u;
    }
    void token() {
        Jwt t = mock(Jwt.class); when(t.getTokenValue()).thenReturn("token-prueba");
        when(jwt.encode(any(JwtEncoderParameters.class))).thenReturn(t);
    }
    @Test
    @DisplayName("Registro normaliza correo y guarda hash con rol paciente")
    void registroNormalizaCorreoYGuardaHashConRolPaciente() {
        when(encoder.encode(password)).thenReturn("hash"); token();
        when(repo.save(any(Usuario.class))).thenAnswer(i -> { Usuario u = i.getArgument(0); u.setId(1L); return u; });
        AuthResponse r = service.registrar(new RegistroRequest(" Paciente ", " PACIENTE@example.com ", password));
        assertEquals(correo, r.correo()); assertEquals(Rol.PACIENTE, r.rol()); assertEquals("token-prueba", r.token());
        verify(repo).save(argThat(u -> "hash".equals(u.getPasswordHash()) && u.isActivo() && "Paciente".equals(u.getNombre()) && u.getRol() == Rol.PACIENTE));
    }
    @Test
    @DisplayName("Registro duplicado rechazado (409)")
    void registroDuplicadoDevuelve409() {
        when(repo.existsByCorreoIgnoreCase(correo)).thenReturn(true);
        assertEquals(409, assertThrows(ResponseStatusException.class, () -> service.registrar(new RegistroRequest("Paciente", correo, password))).getStatusCode().value());
        verify(repo, never()).save(any()); verifyNoInteractions(jwt, encoder);
    }
    @Test
    @DisplayName("Inicio de sesión correcto: emite token")
    void loginCorrectoEmiteToken() {
        when(repo.findByCorreoIgnoreCase(correo)).thenReturn(Optional.of(usuario(true)));
        when(encoder.matches(password, "hash")).thenReturn(true); token();
        assertEquals("token-prueba", service.login(new LoginRequest(correo, password)).token());
        verify(jwt).encode(any(JwtEncoderParameters.class));
    }
    @Test
    @DisplayName("Contraseña incorrecta rechazada (401)")
    void passwordIncorrectaDevuelve401() {
        when(repo.findByCorreoIgnoreCase(correo)).thenReturn(Optional.of(usuario(true)));
        assertEquals(401, assertThrows(ResponseStatusException.class, () -> service.login(new LoginRequest(correo, password))).getStatusCode().value()); verifyNoInteractions(jwt);
    }
    @Test
    @DisplayName("Usuario inactivo rechazado (401)")
    void usuarioInactivoDevuelve401() {
        when(repo.findByCorreoIgnoreCase(correo)).thenReturn(Optional.of(usuario(false)));
        assertEquals(401, assertThrows(ResponseStatusException.class, () -> service.login(new LoginRequest(correo, password))).getStatusCode().value()); verifyNoInteractions(jwt, encoder);
    }
    @Test
    @DisplayName("Usuario inexistente rechazado (401)")
    void usuarioInexistenteDevuelve401() {
        when(repo.findByCorreoIgnoreCase(correo)).thenReturn(Optional.empty());
        assertEquals(401, assertThrows(ResponseStatusException.class, () -> service.login(new LoginRequest(correo, password))).getStatusCode().value()); verifyNoInteractions(jwt);
    }
}
