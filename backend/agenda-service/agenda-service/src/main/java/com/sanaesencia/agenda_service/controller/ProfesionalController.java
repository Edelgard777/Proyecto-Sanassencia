package com.sanaesencia.agenda_service.controller;

import com.sanaesencia.agenda_service.entity.Profesional;
import com.sanaesencia.agenda_service.repository.ProfesionalRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/profesionales")
public class ProfesionalController {

    private final ProfesionalRepository repo;

    public ProfesionalController(ProfesionalRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Profesional> listar() {
        return repo.findAll();
    }

    @PostMapping
    public Profesional crear(@RequestBody Profesional p) {
        if (p.getActivo() == null) p.setActivo(true);
        return repo.save(p);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Profesional> actualizar(@PathVariable Long id, @RequestBody Profesional datos) {
        return repo.findById(id).map(p -> {
            if (datos.getNombre() != null) p.setNombre(datos.getNombre());
            if (datos.getEspecialidadId() != null) p.setEspecialidadId(datos.getEspecialidadId());
            if (datos.getModalidad() != null) p.setModalidad(datos.getModalidad());
            if (datos.getActivo() != null) p.setActivo(datos.getActivo());
            return ResponseEntity.ok(repo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}