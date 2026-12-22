package dev.firida.visuals.mixin;

import dev.firida.visuals.VisualConfig;
import net.minecraft.client.render.WorldRenderer;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.ModifyArg;

@Mixin(WorldRenderer.class)
public abstract class WorldRendererMixin {
    @ModifyArg(method = "renderSky", at = @At(value = "INVOKE", target = "Lnet/minecraft/client/render/SkyRendering;renderTopSky(I)V"), index = 0, require = 0)
    private int firida$customSky(int originalColor) { return VisualConfig.sky & 0x00FFFFFF; }
}

