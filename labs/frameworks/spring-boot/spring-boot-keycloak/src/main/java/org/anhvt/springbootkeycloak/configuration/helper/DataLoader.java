package org.anhvt.springbootkeycloak.configuration.helper;

import org.anhvt.springbootkeycloak.entity.User;
import org.anhvt.springbootkeycloak.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder encoder;

    public DataLoader(UserRepository userRepository, PasswordEncoder encoder) {
        this.userRepository = userRepository;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            User user = new User();
            user.setUsername("demo");
            user.setPassword(encoder.encode("123456"));
            user.setRole("USER");
            userRepository.save(user);
        }
    }
}
