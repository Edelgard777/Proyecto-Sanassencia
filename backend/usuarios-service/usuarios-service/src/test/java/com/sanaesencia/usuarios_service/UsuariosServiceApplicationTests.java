package com.sanaesencia.usuarios_service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.extension.ExtendWith;
import com.sanaesencia.usuarios_service.testing.ResultadoTest;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@ExtendWith(ResultadoTest.class)
class UsuariosServiceApplicationTests {

	@Test
    @DisplayName("Inicio del contexto Spring Boot")
    void contextLoads() {
	}

}
