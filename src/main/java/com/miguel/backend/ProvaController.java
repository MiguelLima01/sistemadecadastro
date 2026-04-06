package com.miguel.backend;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/provas")
public class ProvaController {

    private final ProvaRepository repo;

    public ProvaController(ProvaRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Prova> listar(@AuthenticationPrincipal Usuario usuario) {
        return repo.findByUsuarioId(usuario.getId());
    }

    @PostMapping
    public Prova salvar(@RequestBody Prova prova, @AuthenticationPrincipal Usuario usuario) {
        prova.setUsuario(usuario);
        return repo.save(prova);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id, @AuthenticationPrincipal Usuario usuario) {
        return repo.findByIdAndUsuarioId(id, usuario.getId())
                .map(p -> {
                    repo.deleteById(id);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}