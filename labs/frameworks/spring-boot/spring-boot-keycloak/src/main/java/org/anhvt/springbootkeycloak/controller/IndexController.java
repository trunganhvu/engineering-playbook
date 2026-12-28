package org.anhvt.springbootkeycloak.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/index")
public class IndexController {
    @GetMapping("/")
    public String index() {
        return "Welcome to public index";
    }

    @GetMapping("/hello")
    public String hello() {
        return "Hello, public!";
    }
}

