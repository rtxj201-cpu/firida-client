package dev.firida.visuals.mixin;

import dev.firida.visuals.FiridaVisuals;
import dev.firida.visuals.VisualConfig;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.hud.InGameHud;
import net.minecraft.client.render.RenderTickCounter;
import net.minecraft.entity.LivingEntity;
import net.minecraft.text.Text;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(InGameHud.class)
public abstract class InGameHudMixin {
    private float firidaSlot = -1;
    @Inject(method = "render", at = @At("TAIL"))
    private void firida$render(DrawContext context, RenderTickCounter tickCounter, CallbackInfo ci) {
        MinecraftClient client = MinecraftClient.getInstance();
        if (client.player == null || client.options.hudHidden) return;
        int sw = context.getScaledWindowWidth(), sh = context.getScaledWindowHeight();
        if (VisualConfig.welcome && System.currentTimeMillis() - FiridaVisuals.joinedAt < 7000) {
            context.drawCenteredTextWithShadow(client.textRenderer, Text.literal("Firida coming soon..."), sw / 2, 22, VisualConfig.accent);
        }
        int slot = client.player.getInventory().getSelectedSlot();
        if (firidaSlot < 0) firidaSlot = slot;
        firidaSlot += (slot - firidaSlot) * (VisualConfig.smoothAnimations ? .24f : 1f);
        if (VisualConfig.customHotbar) {
            int x = sw / 2 - 91 + Math.round(firidaSlot * 20);
            context.fill(x, sh - 24, x + 22, sh - 2, VisualConfig.accent & 0x66FFFFFF);
            context.fill(x, sh - 3, x + 22, sh - 1, VisualConfig.accent);
        }
        if (VisualConfig.targetHud && client.targetedEntity instanceof LivingEntity target && target.isAlive()) {
            int x = sw - 150, y = sh / 2 + 18;
            context.fill(x, y, x + 132, y + 42, 0xC916171D);
            context.fill(x, y, x + 2, y + 42, VisualConfig.accent);
            context.drawTextWithShadow(client.textRenderer, target.getDisplayName(), x + 10, y + 7, 0xFFFFFFFF);
            float health = target.getHealth() / Math.max(1f, target.getMaxHealth());
            context.fill(x + 10, y + 23, x + 118, y + 27, 0xFF393A40);
            context.fill(x + 10, y + 23, x + 10 + (int)(108 * Math.max(0, Math.min(1, health))), y + 27, VisualConfig.accent);
            double distance = client.player.distanceTo(target);
            context.drawTextWithShadow(client.textRenderer, Text.literal(String.format("%.1f HP   %.1f m", target.getHealth(), distance)), x + 10, y + 31, 0xFFB6B7BE);
        }
    }
}

