import { Icon } from "@getpaseo/plugin/client/ui";
import { Text, View } from "react-native";
import { tryResolve, type EvalScope } from "../shared/expr";
import type { A2uiComponent } from "../shared/protocol";
import { timelineItems } from "../shared/timeline-items";
import { useSurface } from "./context";
import { ICONS } from "./icons";

export function Timeline({ component, scope }: { component: A2uiComponent; scope: EvalScope }) {
  const { theme } = useSurface();
  const { foreground, foregroundMuted, border, accent, surface1, surface2 } = theme.colors;
  const items = timelineItems.safeParse(tryResolve(component.items, scope));
  if (!items.success || items.data.length === 0) {
    return (
      <Text style={{ color: foregroundMuted }}>
        {items.success ? "No events" : "Timeline requires a list of events with titles."}
      </Text>
    );
  }

  return (
    <View role="list">
      {items.data.map(({ title, time, description, status, icon }, index) => {
        const last = index === items.data.length - 1;
        const iconName = icon && (Object.hasOwn(ICONS, icon) ? ICONS[icon] : icon);
        return (
          <View key={index} role="listitem" style={{ flexDirection: "row", gap: 10, paddingBottom: last ? 0 : 14 }}>
            <View aria-hidden style={{ width: 24, alignItems: "center" }}>
              {!last && (
                <View style={{ position: "absolute", width: 1, top: 12, bottom: -26, backgroundColor: border }} />
              )}
              {iconName ? (
                <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: surface2 }}>
                  <Icon name={iconName} size={14} color={accent} />
                </View>
              ) : (
                <View style={{ width: 10, height: 10, marginTop: 7, borderRadius: 5, borderWidth: 2, borderColor: accent, backgroundColor: surface1 }} />
              )}
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 3, paddingTop: 2 }}>
              {!!time && <Text style={{ color: foregroundMuted, fontSize: 12 }}>{time}</Text>}
              <Text style={{ color: foreground, fontSize: 14, fontWeight: "600" }}>{title}</Text>
              {!!description && <Text style={{ color: foregroundMuted, fontSize: 13 }}>{description}</Text>}
              {!!status && (
                <Text style={{ alignSelf: "flex-start", color: foreground, backgroundColor: surface2, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2, fontSize: 12 }}>
                  {status}
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
