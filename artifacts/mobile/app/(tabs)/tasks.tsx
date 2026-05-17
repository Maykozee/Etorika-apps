import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TaskCard } from "@/components/TaskCard";
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { TASKS, TaskType } from "@/data/taskData";
import { useColors } from "@/hooks/useColors";

type FilterType = "all" | TaskType;

const REWARD_META = [
  { type: "follow" as TaskType, reward: 8, icon: "user-plus", color: "#C9A84C", label: "Follow" },
  { type: "like" as TaskType, reward: 2, icon: "heart", color: "#EF4444", label: "Like" },
  { type: "repost" as TaskType, reward: 3, icon: "repeat", color: "#4A90E2", label: "Repost" },
];

export default function TasksScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { coins } = useApp();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterType>("all");

  const filtered = filter === "all" ? TASKS : TASKS.filter((task) => task.type === filter);

  const filters: { key: FilterType; label: string; icon: string }[] = [
    { key: "all", label: "All Tasks", icon: "grid" },
    { key: "follow", label: "Follow +8", icon: "user-plus" },
    { key: "like", label: "Like +2", icon: "heart" },
    { key: "repost", label: "Repost +3", icon: "repeat" },
  ];

  const isWeb = Platform.OS === "web";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + (isWeb ? 67 : 16),
            paddingBottom: 100 + insets.bottom,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.pageTitle, { color: colors.text }]}>Tasks</Text>
            <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>
              Complete tasks to earn coins
            </Text>
          </View>
          <LinearGradient
            colors={["rgba(201,168,76,0.18)", "rgba(201,168,76,0.08)"]}
            style={[styles.coinBadge, { borderColor: colors.gold + "44" }]}
          >
            <Feather name="dollar-sign" size={13} color={colors.gold} />
            <Text style={[styles.coinCount, { color: colors.gold }]}>{coins}</Text>
          </LinearGradient>
        </View>

        {/* ── Reward Summary Cards ── */}
        <View style={styles.rewardRow}>
          {REWARD_META.map((item) => (
            <TouchableOpacity
              key={item.type}
              onPress={() => setFilter(filter === item.type ? "all" : item.type)}
              activeOpacity={0.75}
              style={[
                styles.rewardCard,
                {
                  backgroundColor:
                    filter === item.type ? item.color + "18" : colors.card,
                  borderColor:
                    filter === item.type ? item.color + "55" : colors.border,
                  borderRadius: colors.radius,
                },
              ]}
            >
              <View style={[styles.rewardIconWrap, { backgroundColor: item.color + "18" }]}>
                <Feather name={item.icon as any} size={14} color={item.color} />
              </View>
              <Text style={[styles.rewardCardLabel, { color: colors.mutedForeground }]}>
                {item.label}
              </Text>
              <Text style={[styles.rewardCardCoins, { color: item.color }]}>
                +{item.reward}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Filter Pills ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filters}
        >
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
                    borderRadius: 20,
                  },
                ]}
                onPress={() => setFilter(f.key)}
                activeOpacity={0.75}
              >
                <Feather
                  name={f.icon as any}
                  size={12}
                  color={active ? "#090909" : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? "#090909" : colors.text },
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ── Task Cards ── */}
        <View style={styles.tasksList}>
          {filtered.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </View>

        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="check-circle" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              All tasks completed for today!
            </Text>
          </View>
        )}
      </ScrollView>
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
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  pageSub: {
    fontSize: 13,
    marginTop: 3,
  },
  coinBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  coinCount: {
    fontSize: 15,
    fontWeight: "800",
  },
  rewardRow: {
    flexDirection: "row",
    gap: 8,
  },
  rewardCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderWidth: 1,
    gap: 5,
  },
  rewardIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  rewardCardLabel: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  rewardCardCoins: {
    fontSize: 14,
    fontWeight: "900",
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
    fontSize: 12,
    fontWeight: "600",
  },
  tasksList: {
    gap: 0,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
