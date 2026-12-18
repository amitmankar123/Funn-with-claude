package com.ggym;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Runs the whole member and admin flow against an in-memory H2 database. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class GgymBackendApplicationTests {

	@Autowired
	MockMvc mvc;

	private String json(String s) {
		return s.replace('\'', '"');
	}

	private String token(String body) {
		Matcher m = Pattern.compile("\"token\":\"([^\"]+)\"").matcher(body);
		if (!m.find()) {
			throw new AssertionError("No token in " + body);
		}
		return m.group(1);
	}

	private Long firstPlanId() throws Exception {
		String body = mvc.perform(get("/api/plans")).andReturn().getResponse().getContentAsString();
		Matcher m = Pattern.compile("\"id\":(\\d+)").matcher(body);
		m.find();
		return Long.valueOf(m.group(1));
	}

	@Test
	void publicEndpointsAreOpen() throws Exception {
		mvc.perform(get("/api/plans")).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(3)));
		mvc.perform(get("/api/programs")).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(3)));
		mvc.perform(get("/api/programs/cardio")).andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Cardio"));
		mvc.perform(get("/api/programs/nope")).andExpect(status().isNotFound());
	}

	@Test
	void memberRegistersSubscribesAndGetsCard() throws Exception {
		String reg = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
						.content(json("{'name':'Tanaji Malusare','age':28,'email':'tanaji@example.com','password':'kondhana1670'}")))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.user.role").value("CUSTOMER"))
				.andReturn().getResponse().getContentAsString();
		String auth = "Bearer " + token(reg);

		mvc.perform(get("/api/subscriptions/me/card").header("Authorization", auth)).andExpect(status().isNotFound());

		Long planId = firstPlanId();
		mvc.perform(post("/api/subscriptions").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
						.content("{\"planId\":" + planId + "}"))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.memberCode", startsWith("CSG-")))
				.andExpect(jsonPath("$.status").value("ACTIVE"))
				.andExpect(jsonPath("$.paymentRef", startsWith("MOCK-")));

		// A second purchase while active is refused.
		mvc.perform(post("/api/subscriptions").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
						.content("{\"planId\":" + planId + "}"))
				.andExpect(status().isConflict());

		mvc.perform(get("/api/auth/me").header("Authorization", auth))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.activeMembership.memberName").value("Tanaji Malusare"));

		// Members can't reach the admin panel.
		mvc.perform(get("/api/admin/stats").header("Authorization", auth)).andExpect(status().isForbidden());
	}

	@Test
	void validationAndDuplicateEmail() throws Exception {
		mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
						.content(json("{'name':'A','age':10,'email':'bad','password':'123'}")))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.fieldErrors.email").exists());

		String body = json("{'name':'Baji Prabhu','age':40,'email':'baji@example.com','password':'pavankhind'}");
		mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isCreated());
		mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isConflict());
	}

	@Test
	void adminLoginIsSeparateFromMemberLogin() throws Exception {
		String creds = json("{'email':'admin@admin.com','password':'admin!@#123'}");
		mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(creds))
				.andExpect(status().isUnauthorized());

		String res = mvc.perform(post("/api/auth/admin/login").contentType(MediaType.APPLICATION_JSON).content(creds))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.user.role").value("ADMIN"))
				.andReturn().getResponse().getContentAsString();
		String auth = "Bearer " + token(res);

		mvc.perform(get("/api/admin/stats").header("Authorization", auth)).andExpect(status().isOk());
		mvc.perform(get("/api/admin/members").header("Authorization", auth)).andExpect(status().isOk());
		mvc.perform(get("/api/admin/plans").header("Authorization", auth)).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(3)));

		mvc.perform(post("/api/auth/admin/login").contentType(MediaType.APPLICATION_JSON)
						.content(json("{'email':'admin@admin.com','password':'wrong'}")))
				.andExpect(status().isUnauthorized());
		mvc.perform(get("/api/admin/stats")).andExpect(status().isUnauthorized());
	}
}
