package com.sanaesencia.agenda_service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.extension.ExtendWith;
import com.sanaesencia.agenda_service.testing.ResultadoTest;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@ExtendWith(ResultadoTest.class)
class AgendaServiceApplicationTests {

	@Test
    @DisplayName("Inicio del contexto Spring Boot")
    void contextLoads() {
	}

}
