package org.anhvt.springbootkeycloak.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/user")
public class UserController {
    @GetMapping("/profile")
    public String profile(Authentication auth) {
        return "User profile of: " + auth.getName();
    }

    // TODO: API đăng ký tài khoản mới
    // @PostMapping("/register")
    // public ResponseEntity<?> register(@RequestBody UserDto userDto) {
    //     // validate, encode password, save to DB
    //     return ResponseEntity.ok("Đăng ký thành công");
    // }
}
