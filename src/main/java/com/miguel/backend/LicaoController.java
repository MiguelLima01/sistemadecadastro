package com.miguel.backend;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/licoes")
public class LicaoController {

    private final LicaoRepository repo;

    public LicaoController(LicaoRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Licao> listar(@AuthenticationPrincipal Usuario usuario) {
        return repo.findByUsuarioId(usuario.getId());
    }

    @PostMapping
    public Licao salvar(@RequestBody Licao licao, @AuthenticationPrincipal Usuario usuario) {
        licao.setUsuario(usuario);
        return repo.save(licao);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id, @AuthenticationPrincipal Usuario usuario) {
        return repo.findByIdAndUsuarioId(id, usuario.getId())
                .map(l -> {
                    repo.deleteById(id);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}