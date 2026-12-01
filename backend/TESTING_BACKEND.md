# Resultados de pruebas

Desde la raiz del backend, en PowerShell:

```powershell
cd usuarios-service/usuarios-service
.\mvnw.cmd clean test
cd ../../agenda-service/agenda-service
.\mvnw.cmd clean test
```

Los tests de contexto requieren MySQL configurado; usar bases de pruebas separadas. Para ejecutar solo unitarios, usar ` .\mvnw.cmd "-Dtest=AuthServiceTest,UsuarioServiceTest" clean test` en usuarios y `.\mvnw.cmd "-Dtest=CitaServiceTest" clean test` en agenda.

IntelliJ muestra nombres en español y la consola imprime OK, FALLO, ABORTADO u OMITIDO mediante TestWatcher. Maven muestra totales y tiempos; informes en target/surefire-reports/ y cobertura HTML en target/site/jacoco/index.html de cada modulo. La cobertura es independiente por modulo. Abrir el HTML en navegador. No se establece un umbral de cobertura.

Se conservan las 18 pruebas (16 unitarias y 2 de contexto). No se modifica codigo de produccion.
