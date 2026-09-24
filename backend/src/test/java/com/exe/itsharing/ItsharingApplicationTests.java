package com.exe.itsharing;

import org.junit.jupiter.api.Test;
import org.modelmapper.ModelMapper;
import org.modelmapper.convention.MatchingStrategies;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.exe.itsharing.dto.user.UserDto;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.service.user.UserService;

import lombok.extern.slf4j.Slf4j;

@SpringBootTest
@Configuration
@Slf4j
class ItsharingApplicationTests {

	@Autowired
	private UserService userService;

	@Test
	void contextLoads() {
	}

	@Bean
	public ModelMapper modelMapper() {
		return new ModelMapper();
	}

	@Test
	void testModelMapper() {
		User admin = userService.findByUsername("admin");

		ModelMapper modelMapper = new ModelMapper();
		modelMapper.getConfiguration().setMatchingStrategy(MatchingStrategies.STRICT);
		UserDto user = modelMapper.map(admin, UserDto.class);
		log.error("UserDto: {}", user);
		System.out.println("\n\n\n\n\n\n\n\n\n\n\n\ntest ran");
		assert user.getUsername().equals("admin");
	}

}
