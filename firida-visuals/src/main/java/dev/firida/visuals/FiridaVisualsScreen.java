package dev.firida.visuals;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.Click;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.text.Text;
import java.util.List;

public final class FiridaVisualsScreen extends Screen {
    private final List<String> tabs = List.of("Интерфейс (HUD)", "Анимации", "Мир и небо", "Цвета и стиль");
    private int selectedTab;
    private static final int[] COLORS = {0xFFBFC5D1, 0xFF8DB8FF, 0xFFB99AFF, 0xFF8EE0B1, 0xFFFFA987, 0xFFFFD26E};
    protected FiridaVisualsScreen() { super(Text.literal("Firida Visuals")); }
    @Override public boolean shouldPause() { return false; }
    @Override public void render(DrawContext c, int mouseX, int mouseY, float delta) {
        renderBackground(c, mouseX, mouseY, delta);
        int left = (width - 520) / 2, top = (height - 330) / 2;
        c.fill(left, top, left + 520, top + 330, 0xE915171D);
        c.fill(left, top, left + 520, top + 1, VisualConfig.accent);
        c.drawTextWithShadow(textRenderer, Text.literal("FIRIDA VISUALS"), left + 24, top + 18, 0xFFFFFFFF);
        c.drawTextWithShadow(textRenderer, Text.literal("Right Shift · настройки оформления"), left + 24, top + 35, 0xFF9B9EA8);
        c.fill(left + 24, top + 62, left + 496, top + 63, 0x28FFFFFF);
        for (int i = 0; i < tabs.size(); i++) {
            int y = top + 78 + i * 36;
            boolean active = selectedTab == i;
            c.fill(left + 24, y - 5, left + 190, y + 24, active ? 0xFF343740 : 0x30292B31);
            c.drawTextWithShadow(textRenderer, Text.literal(tabs.get(i)), left + 34, y + 3, active ? VisualConfig.accent : 0xFFD3D4D8);
        }
        String[] rows = selectedTab == 0 ? new String[]{"Плавный хотбар", "Target HUD"} : selectedTab == 1 ? new String[]{"Плавность интерфейса", "Приветствие при входе"} : selectedTab == 2 ? new String[]{"Небо · цвет можно менять"} : new String[]{"Акцентный цвет · нажми для смены", "Цвет неба · нажми для смены"};
        for (int i = 0; i < rows.length; i++) {
            int y = top + 88 + i * 54;
            c.fill(left + 212, y - 8, left + 494, y + 34, 0x302E3037);
            c.drawTextWithShadow(textRenderer, Text.literal(rows[i]), left + 224, y + 6, 0xFFE3E4E8);
            if (selectedTab == 0 || selectedTab == 1) {
                boolean on = selectedTab == 0 ? (i == 0 ? VisualConfig.customHotbar : VisualConfig.targetHud) : (i == 0 ? VisualConfig.smoothAnimations : VisualConfig.welcome);
                c.fill(left + 458, y + 4, left + 482, y + 18, on ? VisualConfig.accent : 0xFF55565D);
                c.fill(on ? left + 470 : left + 460, y + 6, on ? left + 480 : left + 470, y + 16, 0xFFFFFFFF);
            } else if (selectedTab == 3) {
                int color = i == 0 ? VisualConfig.accent : VisualConfig.sky;
                c.fill(left + 462, y + 1, left + 484, y + 23, color);
            }
        }
        c.drawTextWithShadow(textRenderer, Text.literal("Нажми Escape, чтобы закрыть меню"), left + 24, top + 305, 0xFF858891);
        super.render(c, mouseX, mouseY, delta);
    }
    @Override public boolean mouseClicked(Click click, boolean doubled) {
        int left = (width - 520) / 2, top = (height - 330) / 2;
        double mouseX = click.x(), mouseY = click.y();
        if (mouseX >= left + 24 && mouseX <= left + 190 && mouseY >= top + 73 && mouseY <= top + 218) { selectedTab = Math.max(0, Math.min(3, (int) ((mouseY - (top + 73)) / 36))); return true; }
        if (mouseX >= left + 205 && mouseX <= left + 500 && mouseY >= top + 78 && mouseY <= top + 210) {
            int row = Math.max(0, (int) ((mouseY - (top + 80)) / 54));
            if (selectedTab == 0) { if (row == 0) VisualConfig.customHotbar = !VisualConfig.customHotbar; else VisualConfig.targetHud = !VisualConfig.targetHud; }
            if (selectedTab == 1) { if (row == 0) VisualConfig.smoothAnimations = !VisualConfig.smoothAnimations; else VisualConfig.welcome = !VisualConfig.welcome; }
            if (selectedTab == 2) VisualConfig.sky = nextColor(VisualConfig.sky);
            if (selectedTab == 3) { if (row == 0) VisualConfig.accent = nextColor(VisualConfig.accent); else VisualConfig.sky = nextColor(VisualConfig.sky); }
            VisualConfig.save(); return true;
        }
        return super.mouseClicked(click, doubled);
    }
    private int nextColor(int color) { for (int i = 0; i < COLORS.length; i++) if (COLORS[i] == color) return COLORS[(i + 1) % COLORS.length]; return COLORS[0]; }
}

