package com.miguel.backend;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UsuarioRepository repo;
    private final PasswordEncoder   encoder;
    private final JwtUtil           jwtUtil;

    public AuthController(UsuarioRepository repo, PasswordEncoder encoder, JwtUtil jwtUtil) {
        this.repo    = repo;
        this.encoder = encoder;
        this.jwtUtil = jwtUtil;
    }

    // POST /auth/cadastro
    @PostMapping("/cadastro")
    public ResponseEntity<?> cadastro(@RequestBody Map<String, String> body) {
        String nome  = body.get("nome");
        String email = body.get("email");
        String senha = body.get("senha");

        if (nome == null || nome.isBlank())   return ResponseEntity.badRequest().body("Nome obrigatório.");
        if (email == null || email.isBlank())  return ResponseEntity.badRequest().body("Email obrigatório.");
        if (senha == null || senha.length() < 6) return ResponseEntity.badRequest().body("Senha precisa ter pelo menos 6 caracteres.");
        if (repo.existsByEmail(email))         return ResponseEntity.badRequest().body("Email já cadastrado.");

        Usuario novo = new Usuario();
        novo.setNome(nome);
        novo.setEmail(email);
        novo.setSenha(encoder.encode(senha));
        repo.save(novo);

        String token = jwtUtil.gerarToken(email);
        return ResponseEntity.ok(Map.of("token", token, "nome", nome));
    }

    // POST /auth/login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String senha = body.get("senha");

        Usuario usuario = repo.findByEmail(email).orElse(null);

        if (usuario == null || !encoder.matches(senha, usuario.getSenha())) {
            return ResponseEntity.status(401).body("Email ou senha incorretos.");
        }

        String token = jwtUtil.gerarToken(email);
        return ResponseEntity.ok(Map.of("token", token, "nome", usuario.getNome()));
    }
}