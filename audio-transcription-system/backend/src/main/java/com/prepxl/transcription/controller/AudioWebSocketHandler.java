package com.prepxl.transcription.controller;

import com.prepxl.transcription.service.GeminiStreamingService;
import org.springframework.web.socket.BinaryMessage;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.BinaryWebSocketHandler;

import java.nio.ByteBuffer;

public class AudioWebSocketHandler extends BinaryWebSocketHandler {

    private final GeminiStreamingService geminiService = new GeminiStreamingService();

    @Override
    protected void handleBinaryMessage(
            WebSocketSession session,
            BinaryMessage message
    ) throws Exception {

        ByteBuffer audioBuffer = message.getPayload();

        // Send chunk immediately to Gemini
        String partialText = geminiService.streamAudio(audioBuffer);

        // Send transcription back to frontend
        if (session.isOpen()) {
            session.sendMessage(new TextMessage(partialText));
        }
    }

    @Override
    public void handleTransportError(
            WebSocketSession session,
            Throwable exception
    ) throws Exception {

        System.err.println("WebSocket error: " + exception.getMessage());

        if (session != null && session.isOpen()) {
            session.close();
        }
    }
}
