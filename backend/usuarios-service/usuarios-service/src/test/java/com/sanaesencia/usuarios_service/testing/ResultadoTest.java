package com.sanaesencia.usuarios_service.testing;

import org.junit.jupiter.api.extension.ExtensionContext;
import org.junit.jupiter.api.extension.TestWatcher;
import java.util.Optional;

public class ResultadoTest implements TestWatcher {
    private void mostrar(String estado, ExtensionContext contexto) {
        System.out.println("[" + estado + "] " + contexto.getRequiredTestClass().getSimpleName() + " - " + contexto.getDisplayName());
    }
    @Override public void testSuccessful(ExtensionContext contexto) { mostrar("OK", contexto); }
    @Override public void testFailed(ExtensionContext contexto, Throwable causa) { mostrar("FALLO", contexto); }
    @Override public void testAborted(ExtensionContext contexto, Throwable causa) { mostrar("ABORTADO", contexto); }
    @Override public void testDisabled(ExtensionContext contexto, Optional<String> motivo) { mostrar("OMITIDO", contexto); }
}
