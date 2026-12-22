package dev.firida.visuals;

import net.fabricmc.loader.api.FabricLoader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;

public final class VisualConfig {
    public static boolean targetHud = true, customHotbar = true, smoothAnimations = true, welcome = true;
    public static int accent = 0xFFBFC5D1, sky = 0xFF7C8FB5;
    private static final Path FILE = FabricLoader.getInstance().getConfigDir().resolve("firida-visuals.properties");
    private VisualConfig() {}
    public static void load() {
        if (!Files.exists(FILE)) { save(); return; }
        Properties p = new Properties();
        try (var in = Files.newInputStream(FILE)) { p.load(in); targetHud = Boolean.parseBoolean(p.getProperty("targetHud", "true")); customHotbar = Boolean.parseBoolean(p.getProperty("customHotbar", "true")); smoothAnimations = Boolean.parseBoolean(p.getProperty("smoothAnimations", "true")); welcome = Boolean.parseBoolean(p.getProperty("welcome", "true")); accent = (int) Long.parseLong(p.getProperty("accent", "FFBFC5D1"), 16); sky = (int) Long.parseLong(p.getProperty("sky", "FF7C8FB5"), 16); }
        catch (IOException | NumberFormatException ignored) { save(); }
    }
    public static void save() {
        Properties p = new Properties(); p.setProperty("targetHud", Boolean.toString(targetHud)); p.setProperty("customHotbar", Boolean.toString(customHotbar)); p.setProperty("smoothAnimations", Boolean.toString(smoothAnimations)); p.setProperty("welcome", Boolean.toString(welcome)); p.setProperty("accent", String.format("%08X", accent)); p.setProperty("sky", String.format("%08X", sky));
        try { Files.createDirectories(FILE.getParent()); try (var out = Files.newOutputStream(FILE)) { p.store(out, "Firida Visuals settings"); } } catch (IOException ignored) {}
    }
}

