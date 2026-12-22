package dev.firida.visuals;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import org.lwjgl.glfw.GLFW;

public final class FiridaVisuals implements ClientModInitializer {
    private boolean rightShiftWasDown;
    public static long joinedAt;
    @Override public void onInitializeClient() {
        VisualConfig.load();
        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            if (client.player == null) { joinedAt = 0; rightShiftWasDown = false; return; }
            if (joinedAt == 0) joinedAt = System.currentTimeMillis();
            boolean down = GLFW.glfwGetKey(client.getWindow().getHandle(), GLFW.GLFW_KEY_RIGHT_SHIFT) == GLFW.GLFW_PRESS;
            if (down && !rightShiftWasDown && client.currentScreen == null) client.setScreen(new FiridaVisualsScreen());
            rightShiftWasDown = down;
        });
    }
}

