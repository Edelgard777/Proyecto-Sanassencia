package com.sanaesencia.agenda_service.config;

import com.sanaesencia.agenda_service.entity.Especialidad;
import com.sanaesencia.agenda_service.entity.Profesional;
import com.sanaesencia.agenda_service.repository.EspecialidadRepository;
import com.sanaesencia.agenda_service.repository.ProfesionalRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final EspecialidadRepository especialidadRepo;
    private final ProfesionalRepository profesionalRepo;

    public DataInitializer(EspecialidadRepository especialidadRepo, ProfesionalRepository profesionalRepo) {
        this.especialidadRepo = especialidadRepo;
        this.profesionalRepo = profesionalRepo;
    }

    @Override
    public void run(String... args) {
        if (especialidadRepo.count() > 0) return;

        Especialidad e1 = crearEsp("Psicología Infanto-Juvenil", "Acompañamiento psicológico integral para niños y jóvenes.", "🌱", "5 Especialistas", "Ambas");
        Especialidad e2 = crearEsp("Psicología Adulto", "Atención psicoterapéutica especializada para adultos.", "🧠", "5 Especialistas", "Ambas");
        Especialidad e3 = crearEsp("Terapia Ocupacional", "Estimulación sensorial y desarrollo de autonomía.", "🧩", "4 Especialistas", "Ambas");
        Especialidad e4 = crearEsp("Nutrición Integrativa", "Planes nutricionales enfocados en el bienestar holístico.", "🥗", "4 Especialistas", "Ambas");
        Especialidad e5 = crearEsp("Terapia Integrativa", "Tratamientos holísticos para el equilibrio cuerpo-mente.", "🌿", "4 Especialistas", "Ambas");
        Especialidad e6 = crearEsp("Acupuntura", "Medicina tradicional china para alivio de dolores y estrés.", "🪡", "4 Especialistas", "Presencial");
        Especialidad e7 = crearEsp("Quiropraxia", "Alineación vertebral y salud del sistema neuromusculoesquelético.", "🦴", "4 Especialistas", "Presencial");

        List<Profesional> profesionales = List.of(
                // Especialidad 1: Psicología Infanto-Juvenil
                crearProf("Psic. Andrea Soto", e1.getId(), "Ambas"),
                crearProf("Psic. Felipe Morales", e1.getId(), "Online"),
                crearProf("Psic. Francisca Araya", e1.getId(), "Ambas"),
                crearProf("Psic. Esteban Paredes", e1.getId(), "Presencial"),
                crearProf("Psic. Lucía Fernández", e1.getId(), "Ambas"),
                // Especialidad 2: Psicología Adulto
                crearProf("Psic. Roberto Gómez", e2.getId(), "Ambas"),
                crearProf("Psic. María José Silva", e2.getId(), "Online"),
                crearProf("Psic. Andrés Fuentes", e2.getId(), "Ambas"),
                crearProf("Psic. Carla Morales", e2.getId(), "Presencial"),
                crearProf("Psic. Diego Castro", e2.getId(), "Ambas"),
                // Especialidad 3: Terapia Ocupacional
                crearProf("TO. Javiera Paz", e3.getId(), "Ambas"),
                crearProf("TO. Camila Rojas", e3.getId(), "Presencial"),
                crearProf("TO. Gonzalo Vera", e3.getId(), "Ambas"),
                crearProf("TO. Valentina Soto", e3.getId(), "Presencial"),
                // Especialidad 4: Nutrición Integrativa
                crearProf("Nut. Felipe Morales", e4.getId(), "Ambas"),
                crearProf("Nut. Paula Valenzuela", e4.getId(), "Online"),
                crearProf("Nut. Hernán Saavedra", e4.getId(), "Ambas"),
                crearProf("Nut. Constanza Pizarro", e4.getId(), "Ambas"),
                // Especialidad 5: Terapia Integrativa
                crearProf("Esp. Claudia Parra", e5.getId(), "Ambas"),
                crearProf("Esp. Gabriel Espinoza", e5.getId(), "Presencial"),
                crearProf("Esp. Sofía Loyola", e5.getId(), "Ambas"),
                crearProf("Esp. Tomás Reyes", e5.getId(), "Online"),
                // Especialidad 6: Acupuntura
                crearProf("Dr. Chen Wei", e6.getId(), "Presencial"),
                crearProf("Acup. Beatriz Mendoza", e6.getId(), "Presencial"),
                crearProf("Acup. Matías Navarrete", e6.getId(), "Presencial"),
                crearProf("Acup. Daniela Godoy", e6.getId(), "Presencial"),
                // Especialidad 7: Quiropraxia
                crearProf("Quiro. Rodrigo Tapia", e7.getId(), "Presencial"),
                crearProf("Quiro. Nicolás Sepúlveda", e7.getId(), "Presencial"),
                crearProf("Quiro. María Ignacia Bravo", e7.getId(), "Presencial"),
                crearProf("Quiro. Sebastián Salinas", e7.getId(), "Presencial")
        );

        profesionalRepo.saveAll(profesionales);
    }

    private Especialidad crearEsp(String nombre, String desc, String emoji, String prof, String mod) {
        Especialidad e = new Especialidad();
        e.setNombre(nombre);
        e.setDescripcion(desc);
        e.setEmoji(emoji);
        e.setProfesional(prof);
        e.setModalidad(mod);
        e.setPrecio(0.0);
        e.setActivo(true);
        e.setOferta(false);
        return especialidadRepo.save(e);
    }

    private Profesional crearProf(String nombre, Long especialidadId, String mod) {
        Profesional p = new Profesional();
        p.setNombre(nombre);
        p.setEspecialidadId(especialidadId);
        p.setModalidad(mod);
        p.setActivo(true);
        return p;
    }
}
