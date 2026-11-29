import { Icon } from "@getpaseo/plugin/client/ui";
import { useRef, useState, type ReactNode } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import type { Json } from "../shared/pointer";
import { useSurface } from "./context";
import { clampDragOffset, dropIndex, type RowBounds } from "./list-order";

interface Props {
  items: Json[];
  onReorder(items: Json[]): void;
  renderItem(index: number): ReactNode;
}

export function ReorderableList({ items, onReorder, renderItem }: Props) {
  const { theme } = useSurface();
  const bounds = useRef<(RowBounds | undefined)[]>([]);
  const gesture = useRef<{ index: number; pageY: number; items: Json[] } | null>(null);
  const [preview, setPreview] = useState<{ index: number; offset: number; target: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const color = theme.colors.foreground;

  function move(from: number, to: number) {
    if (from === to || to < 0 || to >= items.length) return;
    const result = items.slice();
    const [item] = result.splice(from, 1);
    result.splice(to, 0, item);
    onReorder(result);
    setAnnouncement(`Item moved to position ${to + 1} of ${items.length}`);
  }

  function cancel() {
    gesture.current = null;
    setPreview(null);
  }

  return (
    <View style={{ gap: 8 }}>
      {items.map((_, index) => (
        <View
          key={index}
          onLayout={({ nativeEvent: { layout } }) => {
            bounds.current[index] = { top: layout.y, bottom: layout.y + layout.height };
          }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            borderWidth: 1,
            borderRadius: 8,
            borderColor: preview?.target === index ? color : theme.colors.border,
            backgroundColor: theme.colors.surface1,
            ...(preview?.index === index && {
              zIndex: 1,
              opacity: 0.85,
              transform: [{ translateY: preview.offset }],
            }),
          }}
        >
          <View
            accessible={false}
            onStartShouldSetResponder={() => items.length > 1}
            onResponderGrant={({ nativeEvent }) => {
              gesture.current = { index, pageY: nativeEvent.pageY, items };
              setPreview({ index, offset: 0, target: index });
              // Keep the parent native scroll view from intercepting the drag on Android.
              return true;
            }}
            onResponderTerminationRequest={() => gesture.current?.index !== index}
            onResponderMove={({ nativeEvent }) => {
              const active = gesture.current;
              if (active?.items !== items) return cancel();
              const offset = nativeEvent.pageY - active.pageY;
              const rows = bounds.current.slice(0, items.length);
              setPreview({
                index,
                offset: clampDragOffset(rows, index, offset),
                target: dropIndex(rows, index, offset),
              });
            }}
            onResponderRelease={({ nativeEvent }) => {
              const active = gesture.current;
              cancel();
              if (active?.items === items) {
                const rows = bounds.current.slice(0, items.length);
                move(index, dropIndex(rows, index, nativeEvent.pageY - active.pageY));
              }
            }}
            onResponderTerminate={cancel}
            style={{
              width: 44,
              height: 44,
              alignItems: "center",
              justifyContent: "center",
              ...(Platform.OS === "web" && items.length > 1 && { touchAction: "none", userSelect: "none" as const }),
            }}
          >
            <View pointerEvents="none">
              <Icon name="GripVertical" size={18} color={theme.colors.foregroundMuted} />
            </View>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>{renderItem(index)}</View>
          <View style={{ flexDirection: "row" }}>
            {[-1, 1].map((step) => {
              const to = index + step;
              const disabled = to < 0 || to >= items.length;
              return (
                <Pressable
                  key={step}
                  accessibilityRole="button"
                  accessibilityLabel={`Move item ${index + 1} ${step < 0 ? "up" : "down"}`}
                  accessibilityState={{ disabled }}
                  disabled={disabled}
                  onPress={() => move(index, to)}
                  style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center", opacity: disabled ? 0.35 : 1 }}
                >
                  <Icon name={step < 0 ? "ChevronUp" : "ChevronDown"} size={16} color={color} />
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      <Text accessibilityLiveRegion="polite" role="status" style={{ position: "absolute", opacity: 0 }}>
        {announcement}
      </Text>
    </View>
  );
}
