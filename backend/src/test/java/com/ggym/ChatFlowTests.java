package com.ggym;

import static org.assertj.core.api.Assertions.assertThat;

import java.lang.reflect.Type;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.MessageHeaders;
import org.springframework.messaging.converter.ByteArrayMessageConverter;
import org.springframework.messaging.simp.stomp.StompFrameHandler;
import org.springframework.messaging.simp.stomp.StompHeaders;
import org.springframework.messaging.simp.stomp.StompSession;
import org.springframework.messaging.simp.stomp.StompSessionHandlerAdapter;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.socket.WebSocketHttpHeaders;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;

/** Real server, real WebSockets: a member and an admin chat, with delivered and read ticks. */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class ChatFlowTests {

	@Value("${local.server.port}")
	int port;

	private final HttpClient http = HttpClient.newHttpClient();

	private HttpResponse<String> call(String method, String path, String token, String body) throws Exception {
		HttpRequest.Builder b = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
				.header("Content-Type", "application/json")
				.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));
		if (token != null) {
			b.header("Authorization", "Bearer " + token);
		}
		return http.send(b.build(), HttpResponse.BodyHandlers.ofString());
	}

	private static String find(String json, String key) {
		Matcher m = Pattern.compile("\"" + key + "\":\"?([^\",}]+)").matcher(json);
		return m.find() ? m.group(1) : null;
	}

	private String register(String name, String email) throws Exception {
		String body = call("POST", "/api/auth/register", null,
				"{\"name\":\"" + name + "\",\"age\":30,\"email\":\"" + email + "\",\"password\":\"password1\"}").body();
		return find(body, "token");
	}

	private void subscribe(String token) throws Exception {
		String planId = find(call("GET", "/api/plans", null, null).body(), "id");
		assertThat(call("POST", "/api/subscriptions", token, "{\"planId\":" + planId + "}").statusCode()).isEqualTo(201);
	}

	private StompSession connect(String token) throws Exception {
		WebSocketStompClient client = new WebSocketStompClient(new StandardWebSocketClient());
		// Raw JSON bytes both ways, whatever the content type says.
		client.setMessageConverter(new ByteArrayMessageConverter() {
			@Override
			protected boolean supportsMimeType(MessageHeaders headers) {
				return true;
			}
		});
		StompHeaders headers = new StompHeaders();
		if (token != null) {
			headers.add("Authorization", "Bearer " + token);
		}
		return client.connectAsync("ws://localhost:" + port + "/ws", new WebSocketHttpHeaders(), headers,
				new StompSessionHandlerAdapter() {}).get(5, TimeUnit.SECONDS);
	}

	private BlockingQueue<String> listen(StompSession session, String destination) {
		BlockingQueue<String> events = new LinkedBlockingQueue<>();
		session.subscribe(destination, new StompFrameHandler() {
			@Override
			public Type getPayloadType(StompHeaders headers) {
				return byte[].class;
			}

			@Override
			public void handleFrame(StompHeaders headers, Object payload) {
				events.add(new String((byte[]) payload, StandardCharsets.UTF_8));
			}
		});
		return events;
	}

	private static void send(StompSession session, String destination, String json) {
		StompHeaders h = new StompHeaders();
		h.setDestination(destination);
		h.add("content-type", "application/json");
		session.send(h, json.getBytes(StandardCharsets.UTF_8));
	}

	private static String next(BlockingQueue<String> q, String type) throws InterruptedException {
		for (int i = 0; i < 10; i++) {
			String e = q.poll(5, TimeUnit.SECONDS);
			if (e == null) {
				break;
			}
			if (e.contains("\"type\":\"" + type + "\"")) {
				return e;
			}
		}
		throw new AssertionError("No " + type + " event arrived");
	}

	@Test
	void memberAndAdminChatWithReceipts() throws Exception {
		String member = register("Hambirrao Mohite", "hambirrao@example.com");
		subscribe(member);

		StompSession memberSocket = connect(member);
		BlockingQueue<String> memberInbox = listen(memberSocket, "/user/queue/chat");
		Thread.sleep(300);

		// No admin online: saved, but not delivered yet (one grey tick).
		send(memberSocket, "/app/chat.send", "{\"content\":\"What time is the akhada session?\",\"clientRef\":\"c1\"}");
		String sent = next(memberInbox, "MESSAGE");
		assertThat(sent).contains("akhada session").contains("\"clientRef\":\"c1\"").contains("\"deliveredAt\":null");
		String memberId = find(sent, "memberId");

		// The admin comes online: the member sees it delivered (two grey ticks).
		String admin = find(call("POST", "/api/auth/admin/login", null,
				"{\"email\":\"admin@admin.com\",\"password\":\"admin!@#123\"}").body(), "token");
		StompSession adminSocket = connect(admin);
		BlockingQueue<String> adminInbox = listen(adminSocket, "/topic/admin/chat");
		assertThat(next(memberInbox, "DELIVERED")).contains("\"recipientRole\":\"ADMIN\"");

		// The admin list shows who's writing, with their plan.
		String list = call("GET", "/api/admin/chat/conversations", admin, null).body();
		assertThat(list).contains("Hambirrao Mohite").contains("\"membershipStatus\":\"ACTIVE\"").contains("\"unread\":1");

		// The admin opens the chat: the member's ticks turn blue.
		send(adminSocket, "/app/chat.read", "{\"memberId\":" + memberId + "}");
		assertThat(next(memberInbox, "READ")).contains("\"recipientRole\":\"ADMIN\"");

		// The reply reaches the member, delivered straight away because they're online.
		send(adminSocket, "/app/chat.send", "{\"memberId\":" + memberId + ",\"content\":\"Saturday, 7 am.\"}");
		assertThat(next(memberInbox, "MESSAGE")).contains("Saturday, 7 am.").doesNotContain("\"deliveredAt\":null");
		assertThat(next(adminInbox, "MESSAGE")).contains("Saturday");

		// History survives in the database; deleting the member cleans it up.
		assertThat(call("GET", "/api/chat/messages", member, null).body()).contains("akhada").contains("Saturday");
		assertThat(call("DELETE", "/api/admin/members/" + memberId, admin, null).statusCode()).isEqualTo(204);
		adminSocket.disconnect();
	}

	@Test
	void membersWithoutAPlanCannotSend() throws Exception {
		String member = register("No Plan", "noplan@example.com");
		StompSession socket = connect(member);
		BlockingQueue<String> errors = listen(socket, "/user/queue/chat-errors");
		Thread.sleep(300);
		send(socket, "/app/chat.send", "{\"content\":\"hello\"}");
		assertThat(errors.poll(5, TimeUnit.SECONDS)).contains("active membership");
	}

	@Test
	void socketNeedsALoginAndMembersCannotListenToTheTeam() throws Exception {
		org.assertj.core.api.Assertions.assertThatThrownBy(() -> connect(null)).isInstanceOf(Exception.class);

		StompSession member = connect(register("Curious", "curious@example.com"));
		listen(member, "/topic/admin/chat");
		Thread.sleep(800);
		assertThat(member.isConnected()).isFalse();
	}
}
