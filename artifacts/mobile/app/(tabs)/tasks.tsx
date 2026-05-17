import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SuspiciousModal } from "@/components/SuspiciousModal";
import { TaskCard } from "@/components/TaskCard";
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { TASKS, TaskType } from "@/data/taskData";
import { useColors } from "@/hooks/useColors";

type FilterType = "all" | TaskType;

export default function TasksScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { coins } = useApp();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterType>("all");
  const [showSuspicious, setShowSuspicious] = useState(false);

  const filters: { key: FilterType; label: string; icon: string; reward?: string }[] = [
    { key: "all", label: t("all"), icon: "grid" },
    { key: "follow", label: t("follow"), icon: "user-plus", reward: "+8" },
    { key: "like", label: t("like"), icon: "heart", reward: "+2" },
    { key: "repost", label: t("repost"), icon: "repeat", reward: "+3" },
  ];

  const filtered = filter === "all" ? TASKS : TASKS.filter((t) => t.type === filter);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 16, paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.pageTitle, { color: colors.text }]}>{t("tasks")}</Text>
            <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>
              {t("earnCoins")} by completing tasks
            </Text>
          </View>
          <View style={[styles.coinBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="dollar-sign" size={14} color={colors.gold} />
            <Text style={[styles.coinCount, { color: colors.gold }]}>{coins}</Text>
          </View>
        </View>

        {/* Reward Info Row */}
        <View style={styles.rewardRow}>
          {[
            { type: "Follow", reward: 8, icon: "user-plus", color: "#C9A84C" },
            { type: "Like", reward: 2, icon: "heart", color: "#EF4444" },
            { type: "Repost", reward: 3, icon: "repeat", color: "#4A90E2" },
          ].map((item) => (
            <View key={item.type} style={[styles.rewardChip, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name={item.icon as any} size={12} color={item.color} />
              <Text style={[styles.rewardChipText, { color: colors.text }]}>+{item.reward}</Text>
            </View>
          ))}
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll} contentContainerStyle={styles.filters}>
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                style={[
                  styles.filterBtn,
                  {
                    backgroundColor: active ? colors.gold : colors.card,
                    borderColor: active ? colors.gold : colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
                onPress={() => setFilter(f.key)}
                activeOpacity={0.75}
              >
                <Feather name={f.icon as any} size={13} color={active ? "#090909" : colors.mutedForeground} />
                <Text style={[styles.filterText, { color: active ? "#090909" : colors.text }]}>{f.label}</Text>
                {f.reward && (
                  <Text style={[styles.filterReward, { color: active ? "#090909" : colors.gold }]}>{f.reward}</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Tasks */}
        <View>
          {filtered.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onSuspicious={() => setShowSuspicious(true)}
            />
          ))}
        </View>
      </ScrollView>

      <SuspiciousModal visible={showSuspicious} onDismiss={() => setShowSuspicious(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    gap: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "800",
  },
  pageSub: {
    fontSize: 13,
    marginTop: 2,
  },
  coinBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  coinCount: {
    fontSize: 15,
    fontWeight: "700",
  },
  rewardRow: {
    flexDirection: "row",
    gap: 8,
  },
  rewardChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  rewardChipText: {
    fontSize: 12,
    fontWeight: "700",
  },
  filtersScroll: {
    marginHorizontal: -18,
  },
  filters: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 18,
  },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
  },
  filterReward: {
    fontSize: 12,
    fontWeight: "700",
  },
});
